import type { InventoryItem } from '../../types/player.types';
import { aptitudesPhysiquesEffectives } from '../dice/systemes/malefices';

/**
 * **La table de correspondance entre le gabarit de GM-OS et celui de la fiche.**
 *
 * Analyse et conversion pures, sans aucune entrée/sortie : ce module ne connaît
 * ni le pont Electron ni `window`. C'est ce qui permet à
 * `electron/correspondanceDesFiches.test.ts` de le charger dans un programme
 * Node pour éprouver les **vraies** tables du dépôt contre le **vrai** moteur de
 * fiches. Le chargement depuis le disque vit dans `chargerLaCorrespondance.ts`.
 *
 * **Déposer un fichier suffit.**
 *
 * Un jeu qui veut brancher sa fiche pose un `correspondance.json` dans
 * `docs/systems/<jeu>/fiche/`. Même motif que les thèmes, et pour la même
 * raison : `resoudreCorpus` rapproche déjà le dossier du système et le pilote,
 * y compris quand l'identifiant du pilote est un horodatage de la Forge.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * POURQUOI UNE TABLE PLATE ET PAS UNE COUCHE D'ABSTRACTION
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * La mesure du 2026-08-24, faite à la main sur Blade Runner : **48 % de
 * renommages, 52 % d'un seul motif répété dix-sept fois, zéro champ orphelin
 * côté GM-OS**. Un vocabulaire pivot ferait passer de N tables à 2N pour deux
 * consommateurs ; il ne se justifierait qu'à partir d'un troisième.
 *
 * Il manquait exactement **trois capacités**, et elles sont ici :
 *
 * 1. **Composer / décomposer** — `"C (D8)"` d'un côté, `level` + `base_die` de
 *    l'autre. Une transformation, déclarée par son nom, utilisée dix-sept fois.
 * 2. **Traduire une valeur** — `human` ↔ `Humain`. La fiche pose des
 *    identifiants, le gabarit de GM-OS pose des libellés français.
 * 3. **Viser une autre destination que `sheetData`** — les dix-huit champs
 *    d'armes de Blade Runner, qui n'ont aucun équivalent dans `sheetData` parce
 *    que GM-OS tient les armes dans `inventoryItems`.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * UNE TABLE EST UNE DEUXIÈME DÉCLARATION DE LA MÊME VÉRITÉ
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Donc une occasion de diverger, en silence. Le GPT régénère une fiche, renomme
 * une clé, et la table pointe dans le vide sans que rien ne le dise — c'est
 * exactement ce qui vient d'arriver au typage des dix-sept `.level`, corrigé le
 * 24/08 dans la fiche autonome et **jamais** dans le moteur.
 *
 * `verifierLaCorrespondance` existe pour ça, et elle regarde **dans les deux
 * sens** : aucune clé citée qui n'existe pas, et aucune clé de la fiche qui ne
 * soit pas citée. Le second sens est celui qui attrape un champ **ajouté**.
 */

/** Les quatre niveaux de Blade Runner et leur dé. C'est la règle du jeu. */
const DES_PAR_NIVEAU: Record<string, string> = { A: 'D12', B: 'D10', C: 'D8', D: 'D6' };
const NIVEAUX_PAR_DE: Record<string, string> = Object.fromEntries(
    Object.entries(DES_PAR_NIVEAU).map(([niveau, de]) => [de, niveau]),
);

/**
 * Une transformation entre **une** valeur de GM-OS et **plusieurs** clés de la
 * fiche — deux pour `niveauEtDe`, autant que de lignes imprimées pour `lignes`.
 *
 * Les deux sens sont déclarés ensemble, dans le même objet : séparés, ils
 * auraient fini par ne plus décrire la même règle.
 */
export interface Transformation {
    /** Combien de clés de fiche elle attend : un nombre exact, ou « au moins deux ». */
    cles: number | 'plusieurs';
    /** GM-OS → fiche : autant de valeurs que de clés. */
    decomposer(valeur: unknown, nombreDeCles: number): unknown[];
    /** Fiche → GM-OS : les valeurs des clés, dans leur ordre. */
    composer(valeurs: unknown[]): unknown;
}

/**
 * `"C (D8)"` ↔ `level: "C"` + `base_die: "D8"`.
 *
 * **La lettre détermine le dé**, et c'est la règle du jeu, pas une convention de
 * fiche : on ne recopie donc jamais un dé, on le dérive. Une fiche où quelqu'un
 * aurait tapé « B (D8) » est corrigée au passage plutôt que propagée.
 *
 * Le dé sert quand même de repli dans l'autre sens : une fiche à moitié remplie
 * — le dé coché, la lettre oubliée — rend tout de même un niveau.
 */
export const NIVEAU_ET_DE: Transformation = {
    cles: 2,
    decomposer(valeur) {
        const niveau = lireLeNiveau(valeur);
        if (!niveau) return ['', ''];
        return [niveau, DES_PAR_NIVEAU[niveau]];
    },
    composer([premiere, seconde]) {
        const niveau = lireLeNiveau(premiere) ?? NIVEAUX_PAR_DE[String(seconde ?? '').trim().toUpperCase()];
        if (!niveau) return '';
        return `${niveau} (${DES_PAR_NIVEAU[niveau]})`;
    },
};

/**
 * La lettre d'une valeur de niveau, quelle que soit la forme reçue.
 *
 * On accepte `"C (D8)"`, `"C(D8)"` et `"C"` : la fiche est saisie à la main, et
 * refuser une forme lisible par un humain n'aurait servi personne.
 */
function lireLeNiveau(valeur: unknown): string | null {
    const brut = String(valeur ?? '').trim().toUpperCase();
    if (!brut) return null;
    const lettre = brut[0];
    return lettre in DES_PAR_NIVEAU ? lettre : null;
}

/**
 * **Un texte de GM-OS ↔ les lignes imprimées de la fiche** — Cthulhu Hack,
 * 2026-09-30.
 *
 * La fiche imprime ses Compétences, son Histoire, son Équipement sur des lignes
 * numérotées (`skills.0` … `skills.4`) ; GM-OS les tient en **un seul texte**.
 * Chaque ligne du texte va sur une ligne de la fiche, dans l'ordre.
 *
 * ⚠️ **Rien ne se perd quand le texte a plus de lignes que la fiche** : le
 * surplus se range sur la dernière, joint par « · ». Au retour, ces lignes-là
 * n'en font plus qu'une — le texte est intact, seule sa coupe a changé. *Mieux
 * vaut une ligne plus longue qu'une compétence disparue.*
 */
export const LIGNES: Transformation = {
    cles: 'plusieurs',
    decomposer(valeur, nombreDeCles) {
        const lignes = String(valeur ?? '').split(/\r?\n/).map(l => l.trim());
        while (lignes.length > 1 && lignes[lignes.length - 1] === '') lignes.pop();
        const imprimees = lignes.slice(0, nombreDeCles);
        if (lignes.length > nombreDeCles) {
            imprimees[nombreDeCles - 1] = lignes.slice(nombreDeCles - 1).filter(Boolean).join(' · ');
        }
        while (imprimees.length < nombreDeCles) imprimees.push('');
        return imprimees;
    },
    composer(valeurs) {
        const lignes = valeurs.map(v => String(v ?? '').trim());
        while (lignes.length > 0 && lignes[lignes.length - 1] === '') lignes.pop();
        return lignes.join('\n');
    },
};

/**
 * **Une piste de cases à cocher ↔ un nombre** — NOC et Star Trek, 2026-10-13.
 *
 * Leurs fiches HTML encodent les pistes imprimées (Stress, Blessures, Vécu…) en
 * cases indépendantes `stress.1` … `stress.19`, quand GM-OS tient **un nombre**.
 * On compte les cases cochées, où qu'elles soient : un joueur qui coche la
 * troisième sans la deuxième a quand même trois marques à la lecture de la
 * piste imprimée — compter « jusqu'au premier trou » perdrait la sienne.
 *
 * Dans l'autre sens, on coche les N premières et on décoche le reste : un nombre
 * qui baisse (des soins) doit effacer des cases, sinon la fiche affiche un état
 * que GM-OS a déjà quitté. Au-delà du nombre de cases, la fiche plafonne.
 *
 * Le cahier des charges (§ 4) demande désormais des hotspots pour une piste,
 * qui sont un nombre d'emblée ; cette transformation sert les fiches d'avant.
 */
export const SERIE: Transformation = {
    cles: 'plusieurs',
    decomposer(valeur, nombreDeCles) {
        const n = Math.max(0, Math.min(nombreDeCles, Math.round(Number(valeur) || 0)));
        return Array.from({ length: nombreDeCles }, (_, i) => i < n);
    },
    composer(valeurs) {
        return valeurs.filter(v => v === true || v === 'true' || v === 1 || v === '1' || v === 'on').length;
    },
};

/**
 * **Les spécialisations de Dune, rangées par compétence** — 2026-10-25.
 *
 * La fiche imprime une case de spécialisations **par compétence** (`skills.battle.focuses`…) ;
 * GM-OS les tient en un seul texte, **une spécialisation par ligne**, sous la forme que lit la
 * progression : « Combat : Escrime » (`duneRegles.ts`). Vers la fiche, chaque ligne va dans la
 * case de sa compétence (libellé ou identifiant du pilote, sans accents ni casse) ; vers GM-OS,
 * chaque élément d'une case (séparés par virgule, point-virgule ou ligne) devient sa ligne.
 *
 * ⚠️ Une ligne sans compétence reconnue est rangée dans la **première** case, telle quelle :
 * rien ne se perd, mais elle revient préfixée « Analyse : ». Écrire « Compétence : spécialisation ».
 */
const COMPETENCES_DE_DUNE: { libelle: string; alias: string[] }[] = [
    { libelle: 'Analyse', alias: ['analyse'] },
    { libelle: 'Combat', alias: ['combat'] },
    { libelle: 'Discipline', alias: ['discipline'] },
    { libelle: 'Mobilité', alias: ['mobilite', 'mob'] },
    { libelle: 'Rhétorique', alias: ['rhetorique', 'rhetoric'] },
];
const sansAccents = (texte: string) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const SPECIALISATIONS_DE_DUNE: Transformation = {
    cles: 5,
    decomposer(valeur) {
        const cases: string[][] = COMPETENCES_DE_DUNE.map(() => []);
        for (const ligne of String(valeur ?? '').split(/\r?\n|;/).map(l => l.trim()).filter(Boolean)) {
            const m = ligne.match(/^([^:]+):\s*(.+)$/);
            const rang = m ? COMPETENCES_DE_DUNE.findIndex(c => c.alias.includes(sansAccents(m[1]))) : -1;
            if (rang >= 0) cases[rang].push(m![2].trim());
            else cases[0].push(ligne);
        }
        return cases.map(c => c.join(', '));
    },
    composer(valeurs) {
        return valeurs.flatMap((v, i) => String(v ?? '').split(/[,;\n]/).map(x => x.trim()).filter(Boolean)
            .map(x => `${COMPETENCES_DE_DUNE[i].libelle} : ${x}`)).join('\n');
    },
};

/**
 * **Les marques de Vampire ↔ les cases de la fiche** — 17/11/2026 (p. 126).
 *
 * GM-OS tient une jauge en un texte de marques, « X » d'abord puis « / » (`XX//`,
 * `dice/systemes/degatsDeVampire.ts`) ; la fiche HTML (`vampire-v5-fr`) imprime dix cases
 * `damage.health.1` … `damage.health.10`, chacune « aggravated », « superficial » ou
 * « intact ». Vers la fiche, les « X » remplissent les premières cases, puis les « / ».
 * Vers GM-OS, on compte les marques où qu'elles soient : un joueur qui coche la quatrième
 * case sans la troisième a bien quatre marques, comme pour `serie`.
 */
export const MARQUES_DE_VAMPIRE: Transformation = {
    cles: 'plusieurs',
    decomposer(valeur, nombreDeCles) {
        const texte = String(valeur ?? '');
        const aggraves = (texte.match(/[xX]/g) ?? []).length;
        const superficiels = (texte.match(/\//g) ?? []).length;
        return Array.from({ length: nombreDeCles }, (_, i) =>
            i < aggraves ? 'aggravated' : i < aggraves + superficiels ? 'superficial' : 'intact');
    },
    composer(valeurs) {
        const lu = valeurs.map(v => String(v ?? '').trim().toLowerCase());
        return 'X'.repeat(lu.filter(v => v === 'aggravated' || v === 'x').length)
            + '/'.repeat(lu.filter(v => v === 'superficial' || v === '/').length);
    },
};

/**
 * **Les Aptitudes physiques de Maléfices ↔ leur colonne par Constitution** —
 * 09/12/2026, fiche `malefices-fr` (« oui aux deux, relie », David).
 *
 * La fiche imprime vingt cases, « Aptitudes physiques à Constitution 1 » … « à
 * Constitution 20 » ; GM-OS tient la valeur de base et la baisse au jet (p. 230 :
 * −1 à 8, jusqu'à −8 à 1). Vers la fiche, chaque case reçoit la valeur que laisse
 * sa Constitution ; vers GM-OS, la plus haute des cases est la base — celle des
 * Constitutions de 9 et plus, que la baisse n'atteint pas.
 */
export const APTITUDES_PAR_CONSTITUTION: Transformation = {
    cles: 20,
    decomposer(valeur, nombreDeCles) {
        const base = valeur === '' || valeur === null || valeur === undefined ? NaN : Number(valeur);
        return Array.from({ length: nombreDeCles }, (_, i) =>
            Number.isFinite(base) ? aptitudesPhysiquesEffectives(base, i + 1) : '');
    },
    composer(valeurs) {
        const nombres = valeurs.filter(v => v !== '' && v !== null && v !== undefined)
            .map(Number).filter(Number.isFinite);
        return nombres.length ? Math.max(...nombres) : '';
    },
};

/** Les transformations que le format connaît, par le nom qu'une table emploie. */
export const TRANSFORMATIONS: Record<string, Transformation> = {
    niveauEtDe: NIVEAU_ET_DE,
    lignes: LIGNES,
    serie: SERIE,
    specialisationsDeDune: SPECIALISATIONS_DE_DUNE,
    marquesDeVampire: MARQUES_DE_VAMPIRE,
    aptitudesParConstitution: APTITUDES_PAR_CONSTITUTION,
};

/**
 * **Les champs du personnage qu'une table a le droit de viser.**
 *
 * Tout ce que GM-OS sait d'un PJ ne vit pas dans `sheetData` : la Description,
 * les notes et l'inventaire en texte libre sont posés **sur le personnage
 * lui-même**. Une fiche qui porte « Apparence » doit pouvoir y descendre.
 *
 * **C'est une liste close, et ce n'est pas de la prudence décorative.** Sans
 * elle, un `correspondance.json` — un fichier de données, pas du code relu —
 * pourrait écrire dans `id`, `hp` ou `campaignId` et rendre un personnage
 * incohérent sans qu'aucune erreur ne soit levée. Ces quatre-là sont du texte
 * libre : les écraser est réparable, pas les autres.
 */
export const CHAMPS_DU_PERSONNAGE = ['description', 'gmNotes', 'playerNotes', 'inventory'] as const;

/** Où GM-OS range la valeur : dans la fiche, ou sur le personnage. */
export type DestinationGmOs = 'sheetData' | 'personnage';

/** Une correspondance de champ à champ. */
export interface ChampCorrespondu {
    /** Extension de fiche : ne pas effacer l'HTML tant que cette clé n'existe pas dans sheetData. */
    siPresent?: boolean;
    /** L'identifiant du champ dans le gabarit de GM-OS. */
    gmos: string;
    /** La clé de la fiche, ou **plusieurs** clés quand une transformation les compose. */
    fiche: string | string[];
    /**
     * `sheetData` par défaut — un champ du gabarit. `personnage` vise un des
     * `CHAMPS_DU_PERSONNAGE`, qui vivent en dehors de la fiche.
     */
    destination?: DestinationGmOs;
    /** Le nom d'une entrée de `TRANSFORMATIONS`. Obligatoire si `fiche` est une liste. */
    transforme?: string;
    /** Traduction des valeurs, **de la fiche vers GM-OS**. Inversée pour l'autre sens. */
    valeurs?: Record<string, string>;
    /**
     * **Un chemin dans un objet de la fiche de GM-OS** — Dune, 2026-10-25 : les maximes vivent par
     * principe dans le suivi `_gmos_dune` (`maximes.devotion`), pas dans un champ à plat. `gmos`
     * nomme l'objet, `dans` le chemin pointé. L'objet est **complété, jamais remplacé** : le reste
     * du suivi ne bouge pas. Seulement vers `sheetData`, et sans transformation.
     */
    dans?: string;
}

/** La clé qu'un champ à chemin prend entre `versGmOs` et le rapprochement : `objet#chemin`. */
export const SEPARATEUR_DE_CHEMIN = '#';
export const cleDuChamp = (champ: Pick<ChampCorrespondu, 'gmos' | 'dans'>) =>
    champ.dans ? `${champ.gmos}${SEPARATEUR_DE_CHEMIN}${champ.dans}` : champ.gmos;

/** La valeur au bout d'un chemin pointé, ou `undefined`. */
export function lireLeChemin(objet: unknown, chemin: string): unknown {
    return chemin.split('.').reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Record<string, unknown>)[k] : undefined), objet);
}

/** Une copie de l'objet où le chemin porte la valeur — l'original n'est pas touché. */
export function ecrireLeChemin(objet: unknown, chemin: string, valeur: unknown): Record<string, unknown> {
    const copie: Record<string, unknown> = objet && typeof objet === 'object' ? structuredClone(objet as Record<string, unknown>) : {};
    const etapes = chemin.split('.');
    let ici = copie;
    for (const k of etapes.slice(0, -1)) {
        if (!ici[k] || typeof ici[k] !== 'object') ici[k] = {};
        ici = ici[k] as Record<string, unknown>;
    }
    ici[etapes[etapes.length - 1]] = valeur;
    return copie;
}

/**
 * Un groupe de champs de la fiche qui devient une **liste d'objets** côté GM-OS.
 *
 * La fiche imprime des emplacements numérotés — `weapons.0`, `weapons.1`… — et
 * GM-OS tient ces objets dans `inventoryItems`. La règle est celle de l'ordre :
 * l'emplacement *n* de la fiche est le *n*-ième objet du `type` déclaré.
 * *Pour ces objets-là, la fiche fait foi.*
 *
 * Ce qui n'est pas de ce type, et ce qui dépasse le nombre d'emplacements
 * imprimés, n'est jamais touché : une quatrième arme ramassée dans GM-OS ne
 * disparaît pas parce que la fiche n'a que trois lignes.
 */
export interface ObjetsCorrespondus {
    /** La seule destination connue à ce jour. */
    destination: 'inventoryItems';
    /** Le préfixe des clés de la fiche : `weapons`, pour `weapons.0.name`. */
    prefixe: string;
    /** Les emplacements que la fiche imprime. */
    emplacements: number[];
    /** Le `type` posé sur les objets, et celui qu'on relit pour les retrouver. */
    type: string;
    /** Le champ de la fiche qui **nomme** l'objet. */
    nom: string;
    /** Les autres champs : clé de la fiche → nom dans `properties`. */
    proprietes: Record<string, string>;
}

/** Une clé de la fiche que GM-OS ignore, et la raison — pas un oubli, une décision. */
export interface ChampAbsent {
    fiche: string;
    pourquoi: string;
}

/** La table entière, telle qu'un `correspondance.json` la déclare. */
export interface CorrespondanceDeFiche {
    version: number;
    /** L'identifiant du gabarit côté moteur — c'est lui que le contrôle vérifie. */
    gabaritDeLaFiche: string;
    champs: ChampCorrespondu[];
    objets?: ObjetsCorrespondus[];
    absents?: ChampAbsent[];
}

/**
 * Les deux correspondances qu'un jeu peut déposer dans `fiche/` : celle des
 * personnages, et celle de la **fiche de groupe** (la Cabale de NOC,
 * `GameDriver.ficheDeGroupe`). Les contrôles du dépôt les parcourent toutes.
 */
export const FICHIERS_DE_CORRESPONDANCE = ['correspondance.json', 'correspondance-groupe.json'] as const;
export type FichierDeCorrespondance = typeof FICHIERS_DE_CORRESPONDANCE[number];

/** Le chemin, relatif à `docs/`, de la correspondance d'un système. */
export function cheminDeLaCorrespondance(racine: string, fichier: FichierDeCorrespondance = 'correspondance.json'): string {
    return `${racine}/fiche/${fichier}`;
}

/**
 * Lit une table depuis son texte.
 *
 * Rend `null` et **dit pourquoi** : une table illisible n'est pas le cas normal,
 * contrairement à un jeu sans thème. *Un absent silencieux, un incident
 * bruyant* — ici c'est un incident.
 */
export function lireLaCorrespondance(json: string, quoi = 'correspondance'): CorrespondanceDeFiche | null {
    try {
        const table = JSON.parse(json) as CorrespondanceDeFiche;
        if (!table || typeof table !== 'object' || !Array.isArray(table.champs)) {
            console.error(`[Correspondance] « ${quoi} » ne déclare pas de tableau « champs ».`);
            return null;
        }
        if (table.version !== 1) {
            console.error(`[Correspondance] « ${quoi} » est en version ${table.version}, attendue 1.`);
            return null;
        }
        return table;
    } catch (err) {
        console.error(`[Correspondance] « ${quoi} » illisible :`, err);
        return null;
    }
}

/** Toutes les clés de la fiche qu'une entrée de champ cite. */
export function clesDeLaFiche(champ: ChampCorrespondu): string[] {
    return Array.isArray(champ.fiche) ? [...champ.fiche] : [champ.fiche];
}

/** Toutes les clés de la fiche qu'un groupe d'objets cite, emplacement par emplacement. */
export function clesDesObjets(groupe: ObjetsCorrespondus): string[] {
    const suffixes = [groupe.nom, ...Object.keys(groupe.proprietes)];
    return groupe.emplacements.flatMap(n => suffixes.map(s => `${groupe.prefixe}.${n}.${s}`));
}

/** Un défaut relevé sur une table. */
export interface DefautDeCorrespondance {
    gravite: 'erreur' | 'avertissement';
    message: string;
}

/**
 * **Le contrôle qui garde la table vraie.**
 *
 * Il regarde dans les deux sens, et le second est celui qui compte :
 *
 * - aucune clé citée qui n'existe pas dans la fiche — sinon la table écrit dans
 *   le vide, et l'écran ne montre rien sans qu'aucune erreur ne soit levée ;
 * - **aucune clé de la fiche qui ne soit citée** — ni en champ, ni en objet, ni
 *   en absent motivé. C'est ce sens-là qui attrape un champ *ajouté* par une
 *   régénération, le cas qu'on ne peut pas voir autrement.
 *
 * Les identifiants de GM-OS sont facultatifs parce qu'ils ne sont **pas sur le
 * disque** : le gabarit Blade Runner vient de la Forge et vit dans la base de
 * session. Le contrôle du dépôt ne peut donc vérifier que le côté fiche ; le
 * côté GM-OS se vérifie à l'exécution, contre le gabarit résolu — et en
 * avertissement, parce qu'un gabarit en cours d'enrichissement n'est pas une
 * panne.
 */
export function verifierLaCorrespondance(
    table: CorrespondanceDeFiche,
    clesConnues: Iterable<string>,
    idsGmOsConnus?: Iterable<string>,
): DefautDeCorrespondance[] {
    const defauts: DefautDeCorrespondance[] = [];
    const erreur = (message: string) => defauts.push({ gravite: 'erreur', message });
    const avertir = (message: string) => defauts.push({ gravite: 'avertissement', message });

    const dansLaFiche = new Set(clesConnues);
    const citees = new Set<string>();
    const vues = new Set<string>();

    const citer = (cle: string, ou: string) => {
        if (!dansLaFiche.has(cle)) erreur(`${ou} : la clé « ${cle} » n'existe pas dans le gabarit de la fiche.`);
        if (citees.has(cle)) erreur(`${ou} : la clé « ${cle} » est citée deux fois.`);
        citees.add(cle);
    };

    for (const champ of table.champs) {
        const ou = `champ « ${champ.gmos} »`;
        const destination = champ.destination ?? 'sheetData';

        if (!champ.gmos) erreur(`${ou} : identifiant GM-OS manquant.`);
        // Deux destinations différentes peuvent porter le même nom sans se gêner.
        const signature = `${destination}:${cleDuChamp(champ)}`;
        if (vues.has(signature)) erreur(`${ou} : cet identifiant GM-OS est déclaré deux fois.`);
        vues.add(signature);

        if (destination !== 'sheetData' && destination !== 'personnage') {
            erreur(`${ou} : destination « ${destination} » inconnue.`);
        }
        if (destination === 'personnage' && !(CHAMPS_DU_PERSONNAGE as readonly string[]).includes(champ.gmos)) {
            erreur(
                `${ou} : « ${champ.gmos} » n'est pas un champ du personnage. `
                + `Les seuls autorisés sont ${CHAMPS_DU_PERSONNAGE.join(', ')}.`,
            );
        }

        const liste = Array.isArray(champ.fiche);
        if (champ.dans && (destination !== 'sheetData' || liste)) {
            erreur(`${ou} : un chemin « dans » ne vise que sheetData, et une seule clé de fiche.`);
        }
        if (liste && !champ.transforme) erreur(`${ou} : plusieurs clés de fiche sans transformation.`);
        if (champ.transforme && !liste) erreur(`${ou} : une transformation demande plusieurs clés de fiche.`);
        const transformation = champ.transforme ? TRANSFORMATIONS[champ.transforme] : undefined;
        if (champ.transforme && !transformation) {
            erreur(`${ou} : transformation « ${champ.transforme} » inconnue.`);
        }
        if (transformation && liste) {
            const n = (champ.fiche as string[]).length;
            if (transformation.cles === 'plusieurs' ? n < 2 : n !== transformation.cles) {
                erreur(`${ou} : « ${champ.transforme} » attend ${transformation.cles === 'plusieurs' ? 'au moins deux' : transformation.cles} clés de fiche, la table en donne ${n}.`);
            }
        }

        if (champ.valeurs) {
            // Une traduction qui n'est pas inversible rendrait l'aller-retour
            // ambigu : deux valeurs de fiche pour une seule valeur de GM-OS.
            const arrivees = Object.values(champ.valeurs);
            if (new Set(arrivees).size !== arrivees.length) {
                erreur(`${ou} : la traduction de valeurs n'est pas inversible.`);
            }
        }

        for (const cle of clesDeLaFiche(champ)) citer(cle, ou);
    }

    for (const groupe of table.objets ?? []) {
        const ou = `objets « ${groupe.prefixe} »`;
        if (groupe.destination !== 'inventoryItems') erreur(`${ou} : destination « ${groupe.destination} » inconnue.`);
        for (const cle of clesDesObjets(groupe)) citer(cle, ou);
    }

    for (const absent of table.absents ?? []) {
        citer(absent.fiche, 'absents');
        if (!absent.pourquoi?.trim()) erreur(`absents : « ${absent.fiche} » ne dit pas pourquoi.`);
    }

    for (const cle of dansLaFiche) {
        if (!citees.has(cle)) {
            erreur(`la fiche porte « ${cle} », que la table ne cite nulle part — ni champ, ni objet, ni absent motivé.`);
        }
    }

    if (idsGmOsConnus) {
        const dansGmOs = new Set(idsGmOsConnus);
        for (const champ of table.champs) {
            // Un objet de suivi (`_gmos_dune`) n'est pas un champ du gabarit : il n'y a rien à vérifier.
            if (!dansGmOs.has(champ.gmos) && !champ.siPresent && !champ.dans) {
                avertir(`le gabarit de GM-OS n'a pas de champ « ${champ.gmos} » ; la table le cite.`);
            }
        }
    }

    return defauts;
}

/** Ce qu'une conversion lit et écrit côté GM-OS. */
export interface CotesGmOs {
    sheetData: Record<string, unknown>;
    /** Les `CHAMPS_DU_PERSONNAGE` — Description, notes, inventaire en texte. */
    narratif?: Record<string, unknown>;
    inventoryItems?: InventoryItem[];
}

/** L'inverse d'une traduction de valeurs, GM-OS → fiche. */
function inverser(valeurs: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(valeurs).map(([fiche, gmos]) => [gmos, fiche]));
}

/**
 * **Traduire une valeur de GM-OS vers la fiche, sans tenir compte de la casse**
 * (Cthulhu Hack, 2026-09-30). Le dé de ressource vaut « D8 » sur une fiche saisie
 * à la main et « d8 » après un jet de Dice-OS : les deux doivent cocher la même
 * case. L'exact d'abord, la casse ensuite ; sinon la valeur telle quelle.
 */
function versLaValeurDeLaFiche(valeurs: Record<string, string>, valeur: unknown): unknown {
    const versFiche = inverser(valeurs);
    const texte = String(valeur ?? '');
    if (texte in versFiche) return versFiche[texte];
    const bas = texte.toLowerCase();
    const trouve = Object.keys(versFiche).find(g => g.toLowerCase() === bas);
    return trouve !== undefined ? versFiche[trouve] : valeur;
}

/**
 * **GM-OS → la fiche.** Rend le lot à envoyer par `set`.
 *
 * Une valeur absente est écrite vide plutôt qu'omise : sans ça, effacer un champ
 * dans GM-OS laisserait l'ancienne valeur affichée sur la fiche — la donnée
 * juste et l'écran menteur, une fois de plus.
 */
export function versLaFiche(personnage: CotesGmOs, table: CorrespondanceDeFiche): Record<string, unknown> {
    const lot: Record<string, unknown> = {};

    for (const champ of table.champs) {
        const source = champ.destination === 'personnage' ? personnage.narratif : personnage.sheetData;
        if (champ.siPresent && !Object.hasOwn(source ?? {}, champ.gmos)) continue;
        let valeur = champ.dans ? lireLeChemin(source?.[champ.gmos], champ.dans) : source?.[champ.gmos];
        if (champ.valeurs) valeur = versLaValeurDeLaFiche(champ.valeurs, valeur);

        if (Array.isArray(champ.fiche)) {
            const transformation = TRANSFORMATIONS[champ.transforme ?? ''];
            if (!transformation) continue;
            const parties = transformation.decomposer(valeur, champ.fiche.length);
            champ.fiche.forEach((cle, i) => { lot[cle] = parties[i] ?? ''; });
        } else {
            lot[champ.fiche] = valeur ?? '';
        }
    }

    for (const groupe of table.objets ?? []) {
        const objets = (personnage.inventoryItems ?? []).filter(o => o.type === groupe.type);
        groupe.emplacements.forEach((n, rang) => {
            const objet = objets[rang];
            lot[`${groupe.prefixe}.${n}.${groupe.nom}`] = objet?.name ?? '';
            for (const [cleFiche, propriete] of Object.entries(groupe.proprietes)) {
                lot[`${groupe.prefixe}.${n}.${cleFiche}`] = objet?.properties?.[propriete] ?? '';
            }
        });
    }

    return lot;
}

/**
 * **La fiche → GM-OS.** Rend ce qu'il faut écrire, et rien d'autre.
 *
 * `inventoryItems` n'est rendu que si la table déclare des objets : sans ça, une
 * table sans bloc `objets` **effacerait** l'inventaire du personnage à chaque
 * remontée. L'appelant doit pouvoir distinguer « rien à dire » de « liste vide ».
 */
export function versGmOs(
    donnees: Record<string, unknown>,
    table: CorrespondanceDeFiche,
    inventaireActuel: InventoryItem[] = [],
): CotesGmOs {
    const sheetData: Record<string, unknown> = {};
    const narratif: Record<string, unknown> = {};
    let ilYADuNarratif = false;

    for (const champ of table.champs) {
        let valeur: unknown;

        if (Array.isArray(champ.fiche)) {
            const transformation = TRANSFORMATIONS[champ.transforme ?? ''];
            if (!transformation) continue;
            valeur = transformation.composer(champ.fiche.map(cle => donnees[cle]));
        } else {
            valeur = donnees[champ.fiche];
        }

        if (champ.valeurs) valeur = champ.valeurs[String(valeur ?? '')] ?? valeur;

        if (champ.destination === 'personnage') {
            narratif[champ.gmos] = valeur ?? '';
            ilYADuNarratif = true;
        } else {
            sheetData[cleDuChamp(champ)] = valeur ?? '';
        }
    }

    /*
      `narratif` n'est rendu que si la table en parle — même règle que
      `inventoryItems`, et pour la même raison : l'appelant doit pouvoir
      distinguer « rien à dire » de « tout est vide ».
    */
    const cote: CotesGmOs = ilYADuNarratif ? { sheetData, narratif } : { sheetData };

    const groupes = table.objets ?? [];
    if (groupes.length === 0) return cote;

    /*
      On reconstruit **par type**, en place. Les objets d'un autre type ne
      bougent pas, et ceux qui dépassent le nombre d'emplacements imprimés
      restent : la fiche de Blade Runner a trois lignes d'armes, ce n'est pas une
      raison pour perdre la quatrième ramassée en jeu.

      L'identifiant du n-ième objet existant est conservé — c'est lui qui rend
      l'aller-retour stable, et qui évite qu'un transfert d'objet vise un
      identifiant disparu entre deux frappes.
    */
    let inventaire = [...inventaireActuel];

    for (const groupe of groupes) {
        const anciens = inventaire.filter(o => o.type === groupe.type);
        const refaits: InventoryItem[] = [];

        groupe.emplacements.forEach((n, rang) => {
            const nom = String(donnees[`${groupe.prefixe}.${n}.${groupe.nom}`] ?? '').trim();
            const ancien = anciens[rang];
            if (!nom) return;

            const properties: InventoryItem['properties'] = { ...(ancien?.properties ?? {}) };
            for (const [cleFiche, propriete] of Object.entries(groupe.proprietes)) {
                properties[propriete] = String(donnees[`${groupe.prefixe}.${n}.${cleFiche}`] ?? '');
            }

            refaits.push({
                ...(ancien ?? {
                    rarity: 'common', weight: 0, quantity: 1, description: '',
                }),
                id: ancien?.id ?? `${groupe.prefixe}-${n}-${Date.now()}-${rang}`,
                name: nom,
                type: groupe.type,
                properties,
            } as InventoryItem);
        });

        // Ce que la fiche n'imprime pas survit, à la fin de son propre type.
        const survivants = anciens.slice(groupe.emplacements.length);
        const autres = inventaire.filter(o => o.type !== groupe.type);
        inventaire = [...autres, ...refaits, ...survivants];
    }

    return { ...cote, inventoryItems: inventaire };
}
