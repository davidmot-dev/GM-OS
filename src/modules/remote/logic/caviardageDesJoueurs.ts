import { caviarderObjectifsAlien } from '../../dice/systemes/progressionAlien';
import { indicesPourLeLecteur } from '../../session/logic/indicesDuLecteur';

/**
 * **Ce que la table des joueurs ne reçoit jamais** — S1, S2, S3, S5 de l'audit
 * du 2026-10-22 (`documentation/Planning/2026-10-22-audit-fiches-tablettes-journal.md`).
 *
 * Le caviardage vivait en ligne dans `useNexusSynchronizer`, clé par clé, et il
 * en manquait : la trame du meneur (`lectureDuMeneur` — notes des actes et des
 * scènes, wiki, indices non révélés), les `gmNotes` des lieux, des campagnes et
 * des personnages, les indices non révélés de la séance, partaient sur chaque
 * tablette. La diffusion rapide du combat
 * partait sans rôle, donc sans aucun filtre. Et la fenêtre Hub et les
 * projecteurs locaux recevaient même la copie destinée au meneur.
 *
 * **Une seule fonction, appliquée partout où une charge part vers la table** :
 * à l'émission (`useNexusSynchronizer`), au serveur pour chaque tablette de
 * joueur (`SyncServer.broadcastAction`), et dans `electron/main.ts` pour les
 * fenêtres locales. *Un secret caviardé à l'affichage est déjà déposé sur
 * l'appareil.*
 *
 * Les clés secrètes se cherchent **à toute profondeur** : une entité, un
 * combattant, un lieu ou un personnage les portent sous le même nom, et un
 * nouvel endroit qui en porterait ne doit pas fuir parce qu'on l'a oublié ici.
 *
 * Pure : ne modifie jamais la charge reçue. L'astrologie de Rêve de Dragon se
 * filtre à part, joueur par joueur (`filtrerAstrologieDistante`) : elle dépend
 * du personnage qui lit.
 */

/** Ce qui est masqué, à toute profondeur : le texte devient `•••••`. */
const MASQUES = new Set(['gmSecretInfo', 'roleplayingNotes']);
/**
 * Notes et secrets du meneur, à toute profondeur. GM-05, 01/11/2026 : les séances
 * prévues et passées partent aussi dans la synchronisation ; leur gmSecrets doit
 * rester sur le MJ, même si la tablette n'affiche que le résumé public.
 */
const VIDES = new Set(['gmNotes', 'notesDuMeneur', 'gmSecrets']);
/** Ce qui ne part pas du tout, à la racine de la charge. */
const RETIRES_A_LA_RACINE = new Set(['messages', 'lectureDuMeneur']);
/**
 * **Ce qui ne part pas du tout, à toute profondeur** — CRI-A01, 24/11/2026 (David : « fais le 1 »).
 * La loyauté des contacts de Crimes et ses appels du scénario : « Variation de leur loyauté — ce
 * point relève de la gestion du meneur pour que les PJ n'en soient pas conscients » (livre p. 430).
 * Le panneau des contacts ne s'affichait déjà qu'au meneur (`ContactsEtFortune`), mais les valeurs
 * étaient déposées sur chaque tablette avec la fiche. Le nom et l'influence du contact restent :
 * le joueur sait qui il connaît.
 *
 * La clé est **retirée**, pas vidée : une fiche renvoyée par la tablette se fusionne à celle du
 * meneur (`sessionActions.updateCharacterSheetData`), une clé absente n'y efface rien. Ces clés
 * sont celles du pilote Crimes (`jet.garde.contacts`, fiche HTML `contacts.N.rating`) ; aucun autre
 * pilote exporté ne les porte (relevé du 24/11). Un jeu dont la loyauté serait publique sous le
 * même nom demanderait de lire la déclaration du pilote, que la charge ne transporte pas.
 */
const RETIRES_PARTOUT = /^contacts_\d+_(rating|appels)$/;
/**
 * **Les états de jeu que seul le meneur tient**, retirés à toute profondeur. RuneQuest, le Temps sacré
 * (registre § 320, lot 2, C28, 05/12/2026) : l'année en cours, les données retenues des aventuriers et
 * les bilans (familles, scandales) vivent sur la campagne ; aucune tablette ne les montre, aucune ne les
 * reçoit. Retiré, pas vidé : une tablette n'écrit jamais ce champ.
 */
const ETATS_DU_MENEUR = new Set(['tempsSacreRuneQuest']);

export const MASQUE = '•••••';

/**
 * **Les champs des sections réservées au meneur** (PRV-02, 09/12/2026 — David : « oui, corrige
 * PRV-02 »). Maléfices cache la « Fiche du meneur » (Fluide, modificateurs de pratique, lame
 * cachée, notes) par `reserveeAuMJ`, mais `sectionsDuJoueur` ne la retirait qu'à l'affichage :
 * les valeurs partaient dans la `sheetData` de chaque tablette (relevé par la campagne de recette
 * de Codex). *Un secret caviardé à l'affichage est déjà déposé sur l'appareil.*
 *
 * Par gabarit, car un même identifiant (`notes`) peut être public dans un autre jeu. Une fiche
 * sans `templateId` (un combattant) prend le gabarit du pilote actif, `parDefaut`. Les clés sont
 * **retirées**, pas vidées : la fiche renvoyée par une tablette se fusionne à celle du meneur, une
 * clé absente n'y efface rien.
 */
export interface ChampsDuMeneur {
    parGabarit: Record<string, readonly string[]>;
    parDefaut?: readonly string[];
}

interface GabaritLu { id?: unknown; sections?: unknown }

export function champsDuMeneur(gabarits: readonly GabaritLu[] | undefined, gabaritActif?: string): ChampsDuMeneur {
    const parGabarit: Record<string, string[]> = {};
    for (const g of gabarits ?? []) {
        if (!g || typeof g.id !== 'string' || !Array.isArray(g.sections)) continue;
        const ids = (g.sections as { reserveeAuMJ?: unknown; fields?: { id?: unknown }[] }[])
            .filter(s => s?.reserveeAuMJ === true)
            .flatMap(s => (Array.isArray(s.fields) ? s.fields : []).map(f => f?.id).filter((id): id is string => typeof id === 'string'));
        if (ids.length) parGabarit[g.id] = ids;
    }
    return { parGabarit, ...(gabaritActif && parGabarit[gabaritActif] ? { parDefaut: parGabarit[gabaritActif] } : {}) };
}

const fusionner = (a: ChampsDuMeneur | undefined, b: ChampsDuMeneur): ChampsDuMeneur => ({
    parGabarit: { ...(a?.parGabarit ?? {}), ...b.parGabarit },
    ...(a?.parDefaut ?? b.parDefaut ? { parDefaut: a?.parDefaut ?? b.parDefaut } : {}),
});

/**
 * Retire ces champs des fiches de la charge, à toute profondeur, sans rien d'autre : pour une
 * diffusion qui part sans rôle (celle du combat), que le serveur caviarde ensuite tablette par
 * tablette sans connaître les gabarits.
 */
export function sansLesChampsDuMeneur<T>(charge: T, champs: ChampsDuMeneur): T {
    return retirerLesChampsDuMeneur(charge, champs) as T;
}

function retirerLesChampsDuMeneur(valeur: unknown, champs: ChampsDuMeneur): unknown {
    if (Array.isArray(valeur)) return valeur.map(v => retirerLesChampsDuMeneur(v, champs));
    if (!valeur || typeof valeur !== 'object') return valeur;
    const prototype = Object.getPrototypeOf(valeur);
    if (prototype !== Object.prototype && prototype !== null) return valeur;
    const objet = valeur as Record<string, unknown>;
    const suite = Object.fromEntries(Object.entries(objet).map(([cle, v]) => [cle, retirerLesChampsDuMeneur(v, champs)]));
    const fiche = suite.sheetData;
    if (fiche && typeof fiche === 'object' && !Array.isArray(fiche)) {
        // Une fiche d'un autre gabarit ne perd rien : seule une fiche sans gabarit prend celui du pilote actif.
        const reserves = typeof objet.templateId === 'string' && objet.templateId ? champs.parGabarit[objet.templateId] : champs.parDefaut;
        if (reserves?.length) suite.sheetData = Object.fromEntries(Object.entries(fiche).filter(([cle]) => !reserves.includes(cle)));
    }
    return suite;
}

function caviarder(valeur: unknown): unknown {
    if (Array.isArray(valeur)) return valeur.map(caviarder);
    if (!valeur || typeof valeur !== 'object') return valeur;
    const prototype = Object.getPrototypeOf(valeur);
    if (prototype !== Object.prototype && prototype !== null) return valeur;
    return Object.fromEntries(Object.entries(valeur).filter(([cle]) => !RETIRES_PARTOUT.test(cle) && !ETATS_DU_MENEUR.has(cle)).map(([cle, v]) => [
        cle,
        MASQUES.has(cle) && typeof v === 'string' ? MASQUE
            : VIDES.has(cle) && typeof v === 'string' ? ''
                : caviarder(v),
    ]));
}

/** Les statuts qui cachent un combattant aux joueurs — la liste de `ecranDeTable.ts` et de `HubCombatTracker`. */
const STATUTS_QUI_CACHENT = ['invisible', 'invisibilité', 'caché', 'hidden'];

interface CombattantLu { isPlayer?: boolean; statuses?: { name?: unknown }[] }

/** Un PNJ marqué invisible ou caché : le meneur le voit, la table non. */
export const estCacheAuxJoueurs = (c: CombattantLu): boolean =>
    !c?.isPlayer && !!c?.statuses?.some(s => typeof s?.name === 'string' && STATUTS_QUI_CACHENT.includes(s.name.toLowerCase()));

/**
 * **La fiche d'un adversaire reste au meneur** — 30/12/2026, accord de David, tous jeux. Aucun écran de la
 * table n'affichait ses points de vie ni sa fiche, mais ils y étaient déposés : par la voie rapide du
 * combat, et par la liste des PNJ de la synchronisation complète. L'Avantage de Warhammer en est
 * (décision Q5) : celui d'un PJ se voit, celui d'un adversaire non.
 */
const FICHE_DU_COMBATTANT = new Set(['hp', 'hpMax', 'sheetData', 'extraStats', 'resistances', 'vulnerabilities', 'immunities',
    'derniereAttaque', 'origineFabriquee', 'origineDuLivre', 'warhammer']);
const FICHE_DU_PNJ = new Set(['hp', 'maxHp', 'ac', 'speed', 'initiative', 'sheetData', 'healthSystem', 'reserveDeTransformation']);

/** Les liens du graphe social : ils nomment et décrivent des PNJ que la table ne connaît pas. Aucun écran de joueur ne les lit. */
const LIENS = new Set(['relations']);

const sansCesClefs = (objet: object, clefs: ReadonlySet<string>): Record<string, unknown> =>
    Object.fromEntries(Object.entries(objet).filter(([cle]) => !clefs.has(cle)));

function sansLaFicheAdverse(c: unknown): unknown {
    if (!c || typeof c !== 'object') return c;
    if ((c as CombattantLu).isPlayer) {
        // Warhammer : qui tient ce personnage peut être un adversaire caché ; aucun écran de joueur ne le lit.
        const { warhammer } = c as { warhammer?: { empoigneAvec?: string } };
        return warhammer?.empoigneAvec ? { ...c, warhammer: sansCesClefs(warhammer, new Set(['empoigneAvec'])) } : c;
    }
    const reste = sansCesClefs(c, FICHE_DU_COMBATTANT);
    // Horloge, cases, blessures : l'écran d'initiative les montre. Des points de vie, il ne dit rien (`abregerLaSante`).
    if ((reste.healthSystem as { type?: unknown } | undefined)?.type === 'hp') delete reste.healthSystem;
    return reste;
}

/**
 * **Un PNJ caché aux joueurs ne part pas** — 31/12/2026 (David : « retire les PNJ cachés des tablettes »).
 * Le trombinoscope ne le montrait pas, mais son nom et sa description étaient sur chaque appareil. Le
 * montrer une fois le fait partir ; le recacher le retire à la synchronisation suivante.
 *
 * Seule exception, un ancien personnage de joueur : la tablette qui le tenait encore doit pouvoir dire
 * « ton personnage est devenu un PNJ » (§ 268). Il part réduit à son identifiant. La marque
 * `ancienPersonnage` lui fait passer le second filtre, celui du serveur, sans sa réserve.
 */
function pnjPourLesJoueurs(e: unknown): unknown[] {
    if (!e || typeof e !== 'object') return [];
    const lu = e as { id?: unknown; isVisibleByPlayers?: unknown; ancienPersonnage?: unknown; reserveDeTransformation?: { pj?: unknown } };
    if (lu.isVisibleByPlayers === true) return [sansCesClefs(sansCesClefs(e, FICHE_DU_PNJ), LIENS)];
    return lu.ancienPersonnage || lu.reserveDeTransformation?.pj ? [{ id: lu.id, name: MASQUE, ancienPersonnage: true }] : [];
}

/** La préparation d'un favori : ses notes secrètes et ses répliques écrites d'avance. */
const PREPARATION_DU_FAVORI = new Set(['secretNotes', 'dialoguePrep']);

/**
 * **Un favori ne part que partagé avec la table, ou confié à un personnage** — 31/12/2026 (David : « retire-les
 * aussi »). Ce sont les deux seuls que la tablette montre (`useHubSync`). Un objet confié ne va qu'à la tablette
 * de son personnage : `undefined` est la première passe, celle du meneur, qui ne connaît pas encore le lecteur.
 */
function favoriPourLesJoueurs(f: unknown, lecteur?: string | null): unknown[] {
    if (!f || typeof f !== 'object') return [];
    const { isSyncedToPlayerHub, ownerId } = f as { isSyncedToPlayerHub?: unknown; ownerId?: unknown };
    const confie = !!ownerId && (lecteur === undefined || ownerId === lecteur);
    return isSyncedToPlayerHub || confie ? [sansCesClefs(f, PREPARATION_DU_FAVORI)] : [];
}

function joueurSansLiens(p: unknown): unknown {
    const { characters } = (p ?? {}) as { characters?: unknown };
    return Array.isArray(characters)
        ? { ...(p as object), characters: characters.map(c => (c && typeof c === 'object' ? sansCesClefs(c, LIENS) : c)) } : p;
}

/**
 * **Le combat vu par la table : sans les cachés, et avec le bon combattant actif** — essai T15 sur la
 * Fire, 25/11/2026 (registre § 1 bis). Le filtre vivait dans la synchronisation complète, qui retirait
 * les cachés mais gardait l'indice du tour **de la liste complète** : un rôdeur caché avant Wilson, et
 * la tablette surlignait Wilson quand le rôdeur jouait. La voie rapide (`segment 'combat'`), elle,
 * partait sans aucun filtre. L'indice est recalculé dans la liste filtrée ; quand c'est un caché qui
 * joue, il vaut `-1` : la table ne voit personne d'actif, comme l'écran de table montre « ? ».
 */
function combatPourLesJoueurs(combat: unknown): unknown {
    if (!combat || typeof combat !== 'object') return combat;
    const { combatants, currentTurnIdx } = combat as { combatants?: unknown; currentTurnIdx?: unknown };
    if (!Array.isArray(combatants)) return combat;
    const visibles = combatants.filter(c => !estCacheAuxJoueurs(c as CombattantLu));
    const suite: Record<string, unknown> = { ...combat, combatants: visibles.map(sansLaFicheAdverse) };
    if (typeof currentTurnIdx === 'number') {
        const actif = combatants[currentTurnIdx];
        suite.currentTurnIdx = actif === undefined ? currentTurnIdx : visibles.indexOf(actif);
    }
    return suite;
}

/**
 * `lecteur` : le personnage de la tablette qui recevra la charge — un indice
 * qu'il connaît seul lui parvient (Crimes, C5). Absent, à l'émission : les
 * indices connus d'un seul restent, et le serveur resserre ensuite tablette
 * par tablette. `null` : une fenêtre publique, ou une tablette sans personnage.
 *
 * `champs` : les champs réservés au meneur, que l'émetteur lit dans le magasin (PRV-02). Les
 * gabarits que la charge porte elle-même (`session.customSheetTemplates`) s'y ajoutent : le
 * serveur et les fenêtres locales, qui n'ont pas le magasin, filtrent ainsi une synchronisation
 * complète.
 */
export function caviarderPourLesJoueurs<T>(charge: T, lecteur?: string | null, champs?: ChampsDuMeneur): T {
    if (!charge || typeof charge !== 'object' || Array.isArray(charge)) return charge;
    const gabaritsDeLaCharge = (charge as { session?: { customSheetTemplates?: unknown } }).session?.customSheetTemplates;
    const reserves = Array.isArray(gabaritsDeLaCharge) ? fusionner(champs, champsDuMeneur(gabaritsDeLaCharge)) : champs;
    const racine = Object.fromEntries(
        Object.entries(charge).filter(([cle]) => !RETIRES_A_LA_RACINE.has(cle)),
    ) as Record<string, unknown>;

    // Les notes privées du meneur gardent leur place, pas leur texte.
    const notes = racine.notes as { private?: unknown } | undefined;
    if (notes && typeof notes === 'object' && typeof notes.private === 'string') {
        racine.notes = { ...notes, private: MASQUE };
    }

    if ('combat' in racine) racine.combat = combatPourLesJoueurs(racine.combat);

    const session = racine.session as { sessions?: unknown; clues?: unknown; entities?: unknown; players?: unknown; favorites?: unknown; atlasMaps?: unknown } | undefined;
    if (session && typeof session === 'object') {
        const suivante: Record<string, unknown> = { ...session };
        // Les avis de séance laissés par les joueurs ne repartent pas vers les autres.
        if (Array.isArray(session.sessions)) {
            suivante.sessions = session.sessions.map(s => {
                if (!s || typeof s !== 'object') return s;
                // L'instantané des modules garde le combat entier, cachés et fiches adverses compris (31/12/2026).
                // La checklist et les notes de séance sont la préparation du meneur.
                const { feedbacks: _avis, moduleSnapshot: _instantane, checklist: _liste, sessionNotes: _notes, ...reste } = s as Record<string, unknown>;
                return reste;
            });
        }
        /*
          **Seuls les indices révélés partent** (S3, 2026-10-22). La tablette ne
          les filtrait qu'à l'affichage (`HubArchives`) : l'indice que le meneur
          garde pour l'acte trois était déjà sur l'appareil de chaque joueur.
        */
        if (Array.isArray(session.clues)) {
            suivante.clues = indicesPourLeLecteur(session.clues as { isRevealed?: unknown; connuDe?: unknown }[], lecteur);
        }
        if (Array.isArray(session.entities)) {
            suivante.entities = session.entities.flatMap(pnjPourLesJoueurs);
        }
        if (Array.isArray(session.favorites)) suivante.favorites = session.favorites.flatMap(f => favoriPourLesJoueurs(f, lecteur));
        // Un lieu que la table n'a pas visité ne part pas : la tablette ne triait qu'à l'affichage (31/12/2026).
        if (Array.isArray(session.atlasMaps)) {
            suivante.atlasMaps = session.atlasMaps.filter(m => !!(m as { isVisited?: unknown } | null)?.isVisited);
        }
        if (Array.isArray(session.players)) suivante.players = session.players.map(joueurSansLiens);
        racine.session = suivante;
    }

    const caviardee = caviarder(racine);
    const sansSecrets = reserves && (Object.keys(reserves.parGabarit).length || reserves.parDefaut?.length)
        ? retirerLesChampsDuMeneur(caviardee, reserves) : caviardee;
    return caviarderObjectifsAlien(sansSecrets) as T;
}
