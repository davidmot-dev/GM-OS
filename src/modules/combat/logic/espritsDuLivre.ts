import type { EspritDuLivre, ValeurDEsprit, VarianteDEsprit } from '../../../types/drivers';
import { lireLesDegats } from '../../dice/systemes/degatsDeRuneQuest';
import { lancerLEffet } from '../../dice/systemes/combatSpirituelDeRuneQuest';
import { competenceSuggeree, type SaisieDEsprit } from './espritDeRuneQuest';

/**
 * **Les esprits du livre** — RuneQuest, pilote 2.7.0, 06/12/2026, registre § 325, à la demande
 * de David (« Esprits seulement », puis « Les désincarnés », « Moyenne, puis tirer », « Texte
 * seulement », « Dans le pilote »). Spécification :
 * `documentation/Planning/2026-12-06-runequest-bestiaire-des-esprits.md`.
 *
 * Le *Bestiaire de Glorantha* (p. 164-187) donne pour chaque esprit désincarné des formules et
 * leur moyenne. Choisir un esprit remplit le formulaire de « Faire paraître un esprit » avec les
 * moyennes ; « Tirer les dés » lance les formules. Rien ici n'écrit : `fabriquerUnEsprit` fait
 * toujours le combattant, sans changer. Tout est pur, le dé est injecté.
 */

/** Le choix d'une variante par groupe ; un groupe absent est « au hasard » s'il a des plages de D100. */
export type ChoixDesVariantes = Readonly<Record<string, string>>;

/** Ce que le livre dit d'un esprit, ses variantes superposées. */
export interface ProfilDEsprit {
    nom: string;
    page: number;
    pou?: ValeurDEsprit;
    cha?: ValeurDEsprit;
    int?: ValeurDEsprit;
    competence?: number | 'pou×5';
    sorts?: string;
    aptitudes: string[];
    deduit: ('cha' | 'competence')[];
}

/** Les groupes de variantes, dans l'ordre du pilote. */
export function groupesDeVariantes(esprit: EspritDuLivre): { groupe: string; variantes: VarianteDEsprit[]; auHasard: boolean }[] {
    const groupes = new Map<string, VarianteDEsprit[]>();
    for (const v of esprit.variantes ?? []) groupes.set(v.groupe, [...(groupes.get(v.groupe) ?? []), v]);
    return [...groupes].map(([groupe, variantes]) => ({ groupe, variantes, auHasard: variantes.every(v => v.de) }));
}

/** Les variantes retenues : une par groupe choisi, dans l'ordre des groupes. */
function variantesRetenues(esprit: EspritDuLivre, choix: ChoixDesVariantes): VarianteDEsprit[] {
    return groupesDeVariantes(esprit).flatMap(g => g.variantes.filter(v => v.nom === choix[g.groupe]).slice(0, 1));
}

/** Le profil de l'esprit, ses variantes retenues superposées (la dernière l'emporte). */
export function profilDeLEsprit(esprit: EspritDuLivre, choix: ChoixDesVariantes = {}): ProfilDEsprit {
    const retenues = variantesRetenues(esprit, choix);
    const profil: ProfilDEsprit = {
        nom: esprit.nom, page: esprit.page,
        ...(esprit.pou ? { pou: esprit.pou } : {}), ...(esprit.cha ? { cha: esprit.cha } : {}),
        ...(esprit.int ? { int: esprit.int } : {}),
        ...(esprit.competence !== undefined ? { competence: esprit.competence } : {}),
        ...(esprit.sorts ? { sorts: esprit.sorts } : {}),
        aptitudes: esprit.aptitudes ? [esprit.aptitudes] : [],
        deduit: [...(esprit.deduit ?? [])],
    };
    for (const v of retenues) {
        if (v.pou) profil.pou = v.pou;
        if (v.cha) profil.cha = v.cha;
        if (v.int) profil.int = v.int;
        if (v.competence !== undefined) profil.competence = v.competence;
        if (v.sorts) profil.sorts = v.sorts;
        if (v.aptitudes) profil.aptitudes.push(v.aptitudes);
    }
    const dansLeNom = retenues.filter(v => v.dansLeNom).map(v => v.nom);
    if (dansLeNom.length) profil.nom = `${esprit.nom} (${dansLeNom.join(', ')})`;
    return profil;
}

/** La compétence : la valeur du livre, ou POU × 5 « en cas de doute » (p. 165). */
const competenceDe = (c: ProfilDEsprit['competence'], pou: number | undefined) =>
    typeof c === 'number' ? c : pou !== undefined ? competenceSuggeree(pou) : undefined;

/** La saisie du formulaire, aux moyennes du livre (décision Q2 : « Moyenne, puis tirer »). */
export function saisieALaMoyenne(profil: ProfilDEsprit): Partial<SaisieDEsprit> {
    const pou = profil.pou?.moyenne;
    const competence = competenceDe(profil.competence, pou);
    return {
        nom: profil.nom,
        ...(pou !== undefined ? { pou } : {}),
        ...(profil.cha ? { cha: profil.cha.moyenne } : {}),
        ...(competence !== undefined ? { competence } : {}),
        ...(profil.sorts ? { sorts: profil.sorts } : {}),
    };
}

export interface EspritTire {
    saisie: Partial<SaisieDEsprit>;
    /** Les variantes, celles tirées au D100 comprises. */
    choix: Record<string, string>;
    /** « D100 = 42 → 3D6 / 2D6 ; POU 3D6 = 11 ; CHA 2D6 = 7. » */
    detail: string;
}

/**
 * **« Tirer les dés »** : un groupe laissé au hasard se tire d'abord au D100 (table p. 165), puis
 * le POU et le CHA se lancent sur leurs formules ; une compétence « POU × 5 » suit le POU tiré.
 */
export function tirerLEsprit(esprit: EspritDuLivre, choix: ChoixDesVariantes, de: (faces: number) => number): EspritTire {
    const retenus: Record<string, string> = { ...choix };
    const morceaux: string[] = [];
    for (const g of groupesDeVariantes(esprit)) {
        if (retenus[g.groupe] || !g.auHasard) continue;
        const d100 = de(100);
        const v = g.variantes.find(x => x.de && d100 >= x.de[0] && d100 <= x.de[1]);
        if (v) { retenus[g.groupe] = v.nom; morceaux.push(`D100 = ${d100} → ${v.nom}`); }
    }
    const profil = profilDeLEsprit(esprit, retenus);
    const lancer = (cle: 'POU' | 'CHA', v: ValeurDEsprit | undefined) => {
        if (!v) return undefined;
        const valeur = Math.max(1, lancerLEffet(v.formule, de));
        morceaux.push(`${cle} ${v.formule} = ${valeur}`);
        return valeur;
    };
    const pou = lancer('POU', profil.pou);
    const cha = lancer('CHA', profil.cha);
    const competence = competenceDe(profil.competence, pou);
    return {
        saisie: {
            nom: profil.nom,
            ...(pou !== undefined ? { pou } : {}), ...(cha !== undefined ? { cha } : {}),
            ...(competence !== undefined ? { competence } : {}),
            ...(profil.sorts ? { sorts: profil.sorts } : {}),
        },
        choix: retenus,
        detail: morceaux.join(' ; '),
    };
}

/** Ce qu'on dit d'une valeur déduite, à côté du champ. */
export const DIT_DU_DEDUIT: Record<'cha' | 'competence', string> = {
    cha: 'CHA non donné par le profil : déduit de la table « Créer un esprit » (p. 165).',
    competence: 'Compétence non donnée par le profil : POU × 5 %, « en cas de doute » (p. 165).',
};

// ---- Le contrôle de la Forge -------------------------------------------------------------

export interface ConstatDesEsprits {
    gravite: 'erreur' | 'avertissement';
    ou: string;
    message: string;
}

/** Les bornes d'une formule : « 3D6+6 » va de 9 à 24 ; `null` si elle ne se lit pas. */
export function bornesDeLaFormule(formule: string): { min: number; max: number } | null {
    const termes = lireLesDegats(formule);
    if (!termes || termes.length === 0) return null;
    let min = 0, max = 0;
    for (const t of termes) {
        if (t.faces) {
            const a = t.n * 1, b = t.n * t.faces;
            min += Math.min(a, b); max += Math.max(a, b);
        } else { min += t.n; max += t.n; }
    }
    return { min, max };
}

/**
 * Ce qui rendrait la liste fausse à l'usage — **dit, jamais réparé** : identifiant en double, nom
 * vide, page non entière, formule illisible, moyenne hors des bornes de sa formule, compétence ni
 * nombre ni « POU × 5 », plage de D100 hors de 1-100.
 */
export function controlerLesEsprits(esprits: unknown): ConstatDesEsprits[] {
    const constats: ConstatDesEsprits[] = [];
    if (esprits === undefined) return constats;
    const racine = 'combat.combatSpirituel.esprits';
    const erreur = (ou: string, message: string) => constats.push({ gravite: 'erreur', ou, message });
    if (!Array.isArray(esprits)) {
        erreur(racine, 'Les esprits du livre sont une liste.');
        return constats;
    }
    const valeur = (ou: string, nom: string, cle: string, v: unknown) => {
        if (v === undefined) return;
        const val = v as Partial<ValeurDEsprit>;
        const bornes = typeof val.formule === 'string' ? bornesDeLaFormule(val.formule) : null;
        if (!bornes) { erreur(`${ou}.${cle}`, `${nom} : la formule de ${cle.toUpperCase()} ne se lit pas (« ${String(val.formule ?? '')} »).`); return; }
        if (typeof val.moyenne !== 'number' || !Number.isFinite(val.moyenne) || val.moyenne < bornes.min || val.moyenne > bornes.max) {
            erreur(`${ou}.${cle}.moyenne`, `${nom} : la moyenne de ${cle.toUpperCase()} (« ${String(val.moyenne)} ») sort des bornes de ${val.formule} (${bornes.min}-${bornes.max}).`);
        }
    };
    const competence = (ou: string, nom: string, c: unknown) => {
        if (c === undefined || c === 'pou×5') return;
        if (!(typeof c === 'number' && Number.isInteger(c) && c >= 0)) erreur(`${ou}.competence`, `${nom} : la compétence est un pourcentage entier ou « pou×5 » (« ${String(c)} »).`);
    };
    const ids = new Set<string>();
    esprits.forEach((e: Partial<EspritDuLivre>, i) => {
        const ou = `${racine}[${i}]`;
        const nom = e?.nom?.trim() || e?.id || `n° ${i + 1}`;
        if (!e?.id?.trim() || ids.has(e.id)) erreur(`${ou}.id`, `Chaque esprit porte un identifiant unique (« ${e?.id ?? ''} », ${nom}).`);
        if (e?.id) ids.add(e.id);
        if (!e?.nom?.trim()) erreur(`${ou}.nom`, `L'esprit « ${e?.id ?? ''} » n'a pas de nom.`);
        if (!(Number.isInteger(e?.page) && (e.page as number) > 0)) erreur(`${ou}.page`, `${nom} : la page est un entier positif.`);
        valeur(ou, nom, 'pou', e?.pou); valeur(ou, nom, 'cha', e?.cha); valeur(ou, nom, 'int', e?.int);
        competence(ou, nom, e?.competence);
        (Array.isArray(e?.variantes) ? e.variantes : []).forEach((v, j) => {
            const ouV = `${ou}.variantes[${j}]`;
            const nomV = `${nom}, ${v?.nom ?? `variante ${j + 1}`}`;
            if (!v?.groupe?.trim() || !v?.nom?.trim()) erreur(ouV, `${nom} : chaque variante a un groupe et un nom.`);
            valeur(ouV, nomV, 'pou', v?.pou); valeur(ouV, nomV, 'cha', v?.cha); valeur(ouV, nomV, 'int', v?.int);
            competence(ouV, nomV, v?.competence);
            if (v?.de !== undefined) {
                const [a, b] = (Array.isArray(v.de) ? v.de : []) as (number | undefined)[];
                const saine = typeof a === 'number' && typeof b === 'number'
                    && Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b <= 100 && a <= b;
                if (!saine) erreur(`${ouV}.de`, `${nomV} : la plage du D100 va de 1 à 100.`);
            }
        });
    });
    return constats;
}
