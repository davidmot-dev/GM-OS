import type { SheetSection } from '../../../data/defaultSheetTemplates';
import { degreAdverse, niveauDeRuneQuest, type RegleDeRuneQuest } from '../../dice/systemes/runequest';
import { jourSaint, nomDuCulte, statutDuRang } from '../../dice/systemes/magieDeRuneQuest';
import { ecrireLEtat, lireLEtat } from '../../dice/systemes/progressionDeRuneQuest';
import { cocherLeTestDePou, testDeGainDeCaracteristique, type ChoixDuGain } from '../../dice/systemes/saisonDeRuneQuest';
import {
    aDroitAuTestDePou, chancesDuRevenu, competencesDesTests, depensesDeLAnnee, dimeProposee, malusDAbsence, NIVEAUX_DE_VIE, occupation,
    evenementFamilial, mortaliteInfantile, naissances, recoitUnPointDeMagieSpirituelle, revenuDeLAnnee, sansAccents, testDeConDeLIndigent,
    testDeMariage, testDeRevenu, vieillissement,
    type CaracteristiqueQuiVieillit, type De, type NiveauDeVie, type TestDeRevenu,
} from '../../dice/systemes/tempsSacreDeRuneQuest';
import { enfantsDeMoinsDe15, fixerLesEnfantsAnterieurs, naitre, type RetenuDeLAventurier } from './tempsSacreDeLaCampagne';
import { aptitudesDeLaFiche, libelleDuChamp } from '../components/fields/runequestALaFiche';

/**
 * **Les calculs de chaque phase du Temps sacré, sur une fiche** — registre § 320, lot 2, T10
 * (05/12/2026). Purs : la vue (`TempsSacreRuneQuest.tsx`) les appelle au « Lancer » pour l'aperçu, puis
 * au « Confirmer » sur la fiche du moment, avec les **mêmes dés** rejoués (`rejouer`) : un dé corrigé à
 * la main avant « Confirmer » (D7) et un résultat repris après un redémarrage (C16) donnent le même
 * calcul. Rien n'écrit : chaque calcul rend `maj`, les champs à écrire.
 */

export const nombre = (v: unknown, defaut = 0) => {
    const n = Number(String(v ?? '').replace(',', '.'));
    return String(v ?? '').trim() !== '' && Number.isFinite(n) ? n : defaut;
};

/** Un dé qui note ce qu'il tire, et le nombre de faces de chaque dé, pour les garder avec le résultat. */
export function enregistrer(de: De): { de: De; tires: number[]; faces: number[] } {
    const tires: number[] = [];
    const faces: number[] = [];
    return { tires, faces, de: f => { const v = de(f); tires.push(v); faces.push(f); return v; } };
}

/** Rejoue des dés gardés, dans l'ordre ; au-delà, des dés neufs. */
export function rejouer(des: readonly number[], secours: De): De {
    let i = 0;
    return faces => (i < des.length ? des[i++] : secours(faces));
}

export interface CalculDePhase {
    maj: Record<string, unknown>;
    ligne: string;
}

// ── 1. Vénération ──────────────────────────────────────────────────────────

/**
 * La Vénération d'un aventurier (p. 420) : chacun de ses cultes, le test de Vénération et le jour saint
 * « Temps sacré » (tous les PR sur une réussite, 2D6 sinon, 2 PM la cérémonie — `jourSaint`, L7) ; pour un
 * initié et au-dessus, **un** test de gain de POU, qui compte pour la coche de POU de la saison (L7) ;
 * le point gratuit de magie spirituelle des maîtres, annoncé (D9).
 */
export function venerationDeLAventurier(regle: RegleDeRuneQuest, valeurs: Record<string, unknown>, de: De, choix: ChoixDuGain): CalculDePhase {
    const magie = regle.magie;
    if (!magie) return { maj: {}, ligne: 'Le pilote ne nomme pas la magie de la fiche : rien à lancer.' };
    let v = { ...valeurs };
    const maj: Record<string, unknown> = {};
    const lignes: string[] = [];
    const cultes = magie.cultes.map((c, i) => ({ c, i })).filter(({ c }) => String(v[c.nom] ?? '').trim());
    if (!cultes.length) lignes.push('Aucun culte sur la fiche.');
    for (const { c, i } of cultes) {
        const rang = String(v[c.rang ?? ''] ?? '');
        const score = nombre(c.veneration ? v[c.veneration] : 0);
        // Le D100 et les 2D6 d'un échec sont toujours tirés, dans cet ordre : un dé corrigé à la main
        // ne décale pas les suivants (D7).
        const d100 = de(100);
        const d6 = [de(6), de(6)];
        const niveau = niveauDeRuneQuest(degreAdverse(d100, score));
        const r = jourSaint(magie, v, i, 'temps-sacre', statutDuRang(rang), niveau, rejouer(d6, de));
        const nom = nomDuCulte(magie, v, i);
        if (r.refus) lignes.push(`${nom} : ${r.refus}`);
        else {
            Object.assign(maj, r.maj);
            v = { ...v, ...r.maj };
            lignes.push(`Vénération ${String(d100).padStart(2, '0')} / ${score} % — ${r.ligne}`);
        }
        if (recoitUnPointDeMagieSpirituelle(rang)) lignes.push(`${nom} : 1 point gratuit de magie spirituelle du culte, à écrire sur la fiche (p. 420).`);
    }
    if (cultes.some(({ c }) => aDroitAuTestDePou(String(v[c.rang ?? ''] ?? '')))) {
        const champ = regle.derives?.caracteristiques.pou ?? magie.pou;
        const pou = nombre(v[champ]);
        const d100 = de(100);
        const d3 = de(3);
        const g = testDeGainDeCaracteristique(champ, pou, d100, choix, d3);
        if (g.apres !== pou) maj[champ] = g.apres;
        const etat = lireLEtat(v);
        const coche = etat.testDePou ? ' ; c\'est aussi le test de la coche de POU de la saison, qui s\'efface' : '';
        if (etat.testDePou) Object.assign(maj, ecrireLEtat(cocherLeTestDePou(etat, false)));
        lignes.push(`Test de gain de POU : ${g.detail} → POU ${g.apres}${coche} (p. 418, 420).`);
    }
    return { maj, ligne: lignes.join(' ') };
}

// ── 4. Revenus ─────────────────────────────────────────────────────────────

/** Le score d'une compétence de la fiche, cherché par son libellé (« Intendance », « Artisanat (forgeron) »). */
export function scoreDeLaCompetence(regle: RegleDeRuneQuest, sections: SheetSection[], valeurs: Record<string, unknown>, nom: string): number | undefined {
    const cible = sansAccents(nom).replace(/\s*\(.*\)$/, '');
    const correspond = (libelle: string) => { const l = sansAccents(libelle); return l === sansAccents(nom) || l.startsWith(cible); };
    if (regle.progression) {
        const a = aptitudesDeLaFiche(regle.progression, sections, valeurs).find(x => x.genre === 'competence' && correspond(x.libelle));
        if (a) return a.valeur;
    }
    for (const s of sections) for (const f of s.fields) {
        if (f.type === 'number' && correspond(libelleDuChamp(sections, valeurs, f.id))) return nombre(valeurs[f.id]);
    }
    return undefined;
}

/** Ce que la meneuse saisit ou corrige pour les revenus d'un aventurier (C20, C21, Q8). */
export interface SaisieDesRevenus {
    occupation?: string;
    competence: string;
    /** Les scores des compétences des tests, lus sur la fiche (la vue les remplit). */
    scores: Record<string, number>;
    base: number;
    unites: number;
    semaines: number;
    touteLAnnee: boolean;
    /** La dîme saisie ; vide, celle de l'occupation (fermier : 20 % du revenu), sinon rien. */
    dime?: number;
    niveau: NiveauDeVie;
    auService: boolean;
}

export interface CalculDesRevenus extends CalculDePhase {
    tests: TestDeRevenu[];
    revenu: number;
    dette: number;
    lunarsApres: number;
    manque: number;
}

/**
 * Les revenus d'un aventurier (p. 422-425) : les tests de l'occupation (un par carucate ou atelier, L14),
 * le bilan des récoltes s'il s'applique, l'absence (L13), puis la dîme, le niveau de vie, la dette (L12),
 * la rançon (L8) ; un indigent teste sa CON. Un dé de CON est toujours tiré, en dernier, pour que le
 * rejeu reste aligné si la meneuse change le niveau de vie.
 */
export function revenusDeLAventurier(regle: RegleDeRuneQuest, valeurs: Record<string, unknown>, s: SaisieDesRevenus, revenusDesRecoltes: number, de: De): CalculDesRevenus {
    const o = occupation(s.occupation ?? '');
    const abs = malusDAbsence(s.semaines, s.touteLAnnee);
    const tests = abs.aucunTest || o?.sansRevenu ? [] : competencesDesTests(o, s.competence, s.unites)
        .map(c => testDeRevenu(c, chancesDuRevenu(s.scores[c] ?? 0, o, revenusDesRecoltes, abs.malus), s.base, de(100)));
    const r = revenuDeLAnnee(tests);
    const saison = regle.saison ?? {};
    const lunars = nombre(saison.richesse ? valeurs[saison.richesse] : 0);
    const d = depensesDeLAnnee({ revenu: r.revenu, dette: r.dette, dime: s.dime ?? dimeProposee(o, r.revenu), niveau: s.niveau, auService: s.auService && !!o?.peutServir, lunars });
    const dCon = de(100);
    const maj: Record<string, unknown> = {};
    if (saison.richesse) maj[saison.richesse] = d.lunarsApres;
    if (saison.niveauDeVie) maj[saison.niveauDeVie] = NIVEAUX_DE_VIE[s.niveau].libelle;
    if (saison.rancon && d.rancon !== undefined) maj[saison.rancon] = d.rancon;
    let con = '';
    if (s.niveau === 'indigent') {
        const champ = regle.derives?.caracteristiques.con ?? regle.con ?? 'con';
        const t = testDeConDeLIndigent(nombre(valeurs[champ]), dCon);
        if (!t.reussi) maj[champ] = t.conApres;
        con = ` ${t.ligne}`;
    }
    const pourquoi = abs.aucunTest ? 'absent toute l\'année, aucun test (p. 422)'
        : o?.sansRevenu ? 'aucun revenu hormis ce qu\'il vole (p. 423)'
            : `${r.detail}${abs.malus ? ` (absence ${abs.malus} %)` : ''}`;
    const sansRichesse = saison.richesse ? '' : ' Le pilote ne nomme pas les lunars : la fortune se corrige à la main.';
    return {
        maj, tests, revenu: r.revenu, dette: r.dette, lunarsApres: d.lunarsApres, manque: d.manque,
        ligne: `${o?.libelle ?? 'Occupation'} : ${pourquoi} → ${r.revenu} L ; ${d.ligne}${con}${sansRichesse}`,
    };
}

// ── 5. Vieillissement ──────────────────────────────────────────────────────

const QUI_VIEILLISSENT: readonly CaracteristiqueQuiVieillit[] = ['tai', 'dex', 'for', 'con'];

/**
 * Le vieillissement d'un aventurier (p. 425, L9) : un an de plus ; à 40 ans et plus, l'année ajoutée,
 * 2D6 puis 1D10 par caractéristique touchée, la TAI pas sous 8. L'âge se lit sur la fiche
 * (`saison.age`) ; à défaut, la meneuse le saisit (`ageSaisi`). Les 2D6 et quatre D10 sont toujours
 * tirés d'avance, dans cet ordre, pour qu'un dé corrigé ne décale pas les suivants (D7) ; seules les
 * relances de la TAI en tirent d'autres.
 */
export function vieillissementDeLAventurier(regle: RegleDeRuneQuest, valeurs: Record<string, unknown>, de: De, ageSaisi?: number): CalculDePhase {
    const champAge = regle.saison?.age;
    const lu = champAge && String(valeurs[champAge] ?? '').trim() !== '' ? nombre(valeurs[champAge]) : undefined;
    const ageAvant = ageSaisi ?? lu;
    if (ageAvant === undefined) return { maj: {}, ligne: 'Âge inconnu : à saisir avant de lancer (p. 425).' };
    const champs = regle.derives?.caracteristiques;
    const champDe = (c: CaracteristiqueQuiVieillit) => champs?.[c] ?? (c === 'con' ? regle.con : undefined);
    const carac = Object.fromEntries(QUI_VIEILLISSENT.map(c => [c, nombre(champDe(c) ? valeurs[champDe(c)!] : undefined)])) as Record<CaracteristiqueQuiVieillit, number>;
    const avance = ageAvant + 1 >= 40 ? [de(6), de(6), de(10), de(10), de(10), de(10)] : [];
    const v = vieillissement(ageAvant, carac, rejouer(avance, de));
    const maj: Record<string, unknown> = {};
    if (champAge) maj[champAge] = v.age;
    const sansChamp: string[] = [];
    for (const c of QUI_VIEILLISSENT) {
        if (v.apres[c] === carac[c]) continue;
        const champ = champDe(c);
        if (champ) maj[champ] = v.apres[c];
        else sansChamp.push(c.toUpperCase());
    }
    const aLaMain = [
        champAge ? '' : ' Le pilote ne nomme pas l\'âge : il se corrige à la main.',
        sansChamp.length ? ` ${sansChamp.join(', ')} à corriger à la main (le pilote ne nomme pas le champ).` : '',
        v.morts.length ? ' La meneuse décide de son sort.' : '',
    ].join('');
    return { maj, ligne: `${v.ligne}${aLaMain}` };
}

// ── 6. Famille ─────────────────────────────────────────────────────────────

/** Ce que la meneuse saisit pour la famille d'un aventurier (C24, L10, L11, D5). */
export interface SaisieDeLaFamille {
    /** Le mariage, s'il est demandé : sur CHA×5 ou sur Coutumes (p. 425-426). */
    mariage: 'non' | 'cha' | 'coutumes';
    /**
     * Le test de naissance ; `false` : « célibataire et souhaite le rester pour l'année en cours,
     * laissez de côté les phases traitant de mariage et de naissance » (p. 425). Absent, il se lance.
     */
    naissances?: boolean;
    /** Le score de Coutumes, lu sur la fiche par la vue. */
    coutumes?: number;
    /** La Rune de Fertilité ou de la Mort : un modificateur saisi (L10, L11). */
    modRune: number;
    niveau: NiveauDeVie;
    /** Les enfants de moins de 15 ans d'avant l'écran, saisis (D5). */
    anterieurs: number;
}

export interface CalculDeLaFamille extends CalculDePhase {
    /** La liste des enfants à retenir après l'année : naissances ajoutées, morts retirés (D5). */
    enfants: (number | null)[];
}

/**
 * La famille d'un aventurier (p. 425-427) : le mariage s'il est demandé, les naissances (L10), la
 * mortalité infantile de chaque enfant de moins de 15 ans, nouveau-nés compris (L11), puis
 * l'événement familial. Rien ne s'écrit sur la fiche (Q3) : les enfants se retiennent sur la
 * campagne (D5). Ordre fixe des dés : mariage, naissance, deux D6 du sexe, trois D100 de
 * l'événement, deux D100 des nouveau-nés, puis un D100 par enfant d'avant.
 */
export function familleDeLAventurier(
    regle: RegleDeRuneQuest, valeurs: Record<string, unknown>, retenu: RetenuDeLAventurier | undefined, annee: number, s: SaisieDeLaFamille, de: De,
): CalculDeLaFamille {
    const lignes: string[] = [];
    const dMariage = de(100);
    if (s.mariage !== 'non') {
        const champ = regle.derives?.caracteristiques.cha ?? 'cha';
        lignes.push(testDeMariage(s.mariage, s.mariage === 'cha' ? nombre(valeurs[champ]) : s.coutumes ?? 0, dMariage).ligne);
    }
    const dNaissance = de(100);
    const sexes = [de(6), de(6)];
    const n = s.naissances === false
        ? { enfants: [], ligne: 'Naissances : laissées de côté, célibataire pour l’année (p. 425).' }
        : naissances(s.niveau, dNaissance, s.modRune, rejouer(sexes, de));
    lignes.push(n.ligne);
    const evenement = evenementFamilial(rejouer([de(100), de(100), de(100)], de));
    const nouveaux = [de(100), de(100)];
    const avant = fixerLesEnfantsAnterieurs(retenu, s.anterieurs);
    const enfants = naitre({ enfants: avant }, annee, n.enfants.length);
    const vivants = enfantsDeMoinsDe15({ enfants }, annee);
    const anciens = vivants.filter(e => e.rang < avant.length);
    const neufs = vivants.filter(e => e.rang >= avant.length);
    const morts = new Set<number>();
    const issues: string[] = [];
    const juger = (e: { rang: number; ne: number | null }, d100: number) => {
        const m = mortaliteInfantile(s.niveau, d100, s.modRune);
        if (m.issue === 'meurt') morts.add(e.rang);
        issues.push(`${e.ne === annee ? 'nouveau-né' : e.ne === null ? 'enfant d\'avant' : `né en ${e.ne}`} ${m.ligne}`);
    };
    neufs.forEach((e, i) => juger(e, nouveaux[i]));
    anciens.forEach(e => juger(e, de(100)));
    if (issues.length) lignes.push(`Mortalité infantile : ${issues.join(' ; ')} (p. 426).`);
    lignes.push(evenement.ligne);
    return { maj: {}, ligne: lignes.join(' '), enfants: enfants.filter((_, i) => !morts.has(i)) };
}
