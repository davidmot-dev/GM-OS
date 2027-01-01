import { seuilAtteint } from '../../session/logic/HealthInterpreter';
import { lireLeCombatAlien } from '../../dice/systemes/combatAlien';
import { bornerLesPointsDeVie, estInconscient, laSantePasseSousZero, santeSousZero, seuilDInconscience, motDeLaSanteSousZero } from '../../session/logic/santeSousZero';
import { physiqueActuel } from '../../dice/systemes/potentielGarde';
import type { HealthSystem } from '../../../types/entity.types';

/**
 * Une seule réponse à « comment va ce combattant ».
 *
 * **Pourquoi ce module existe.** `hp` et `hpMax` sont devenus facultatifs,
 * parce que tous les jeux ne comptent pas la santé en points — chez Dune, « il
 * n'existe aucune jauge numérique de santé sur la feuille de personnage ».
 * Huit endroits lisaient `combatant.hp` directement, chacun avec sa propre idée
 * de ce qu'un zéro voulait dire.
 *
 * **La règle qui les réunit : l'absence n'est pas un zéro.** Un combattant sans
 * jauge n'est pas à l'agonie, il relève d'un jeu qui ne compte pas comme ça.
 * Confondre les deux donnait exactement le défaut redouté — un mourant affiché
 * pour tout le monde, en gris, sans que rien ne soit faux au sens du type.
 *
 * L'autorité est `healthSystem` quand il est là : c'est lui que
 * `HealthInterpreter` fait vivre. `hp` ne sert qu'aux systèmes qui en ont.
 */

/**
 * Comment va ce personnage, **en toutes lettres**, pour l'IA et le journal.
 *
 * **Ce que ça corrige, relevé le 2026-08-14.** Trois écrits envoyaient
 * `HP ${c.hp}/${c.maxHp}` à l'IA et au compte rendu de séance sans jamais
 * consulter le modèle de santé du pilote — `useOracleContext`, `AIService` et
 * `useJournalStore`. Sur Alien, qui n'a pas de points de vie, l'Oracle recevait
 * littéralement **« HP undefined/undefined »** pour chaque personnage, et
 * raisonnait dessus. Le Sage, dont la persona du corpus dit qu'il est
 * « l'assistant technique froid et précis de Maman », ne pouvait que les
 * ignorer ou les inventer.
 *
 * **Rendre `null` plutôt qu'un zéro est le coeur du contrat.** L'appelant qui
 * n'a rien à dire n'écrit rien, au lieu d'écrire une valeur fausse : *l'absence
 * n'est pas un zéro*, et un « 0/0 » dans une invite est une affirmation, pas un
 * silence.
 *
 * L'ordre d'autorité est celui du reste du module — `healthSystem` d'abord,
 * c'est lui que `HealthInterpreter` fait vivre ; la jauge de points ensuite.
 *
 * *Ce que cette fonction ne fait pas encore* : lire les jauges déclarées dans
 * `combat.statsToTrack` du pilote — le Stress d'Alien, sa Santé lue sur la
 * fiche. Elle décrit ce que le combattant porte, pas ce que sa fiche contient.
 */
const ETATS: Record<string, string> = {
    healthy: 'indemne',
    scratched: 'égratigné',
    wounded: 'blessé',
    critical: 'état critique',
    dead: 'hors de combat',
};

/** La forme minimale qu'on sait décrire — `Combatant`, `Entity` ou `PlayerCharacter`. */
export interface PorteurDeSante {
    hp?: number;
    /** `Combatant` dit `hpMax`, `Entity` et `PlayerCharacter` disent `maxHp`. */
    hpMax?: number;
    maxHp?: number;
    healthSystem?: { type: string; data: Record<string, unknown>; state: string };
    /** La santé passe sous zéro (Argyropée, `santeSousZero.ts`) — posé à l'entrée sur le plateau. */
    santeSousZero?: boolean;
}

/** La règle « sous zéro, inconscient » vaut-elle pour ce porteur ? Sur sa santé, ou sur lui. */
function passeSousZero(c: PorteurDeSante): boolean {
    return c.santeSousZero === true || santeSousZero(c.healthSystem);
}

/**
 * La santé en trois mots, pour une pastille — **les cinq modèles compris**.
 *
 * **Le défaut qu'elle referme, trouvé le 2026-08-15 dans `HubCombatTracker` :**
 * ses deux blocs lisaient `healthSystem.data` à la main, chacun de son côté, et
 * ne connaissaient que trois modèles au mieux. Un combattant en **anatomie**
 * n'affichait rien du tout, et les **cases** manquaient dans la file d'attente.
 * Pas d'erreur, pas de champ vide : un combattant simplement muet sur son état.
 *
 * *Un modèle ajouté ailleurs qu'au seul endroit qui les connaît tous est
 * invisible sur les écrans qui l'ignorent, et rien ne le signale.*
 *
 * **Les points de vie se taisent par défaut, et c'est délibéré.** Le Hub est
 * l'écran partagé de la table : le compte exact des PV d'un adversaire renseigne
 * les joueurs sur ce que le meneur n'a pas choisi de leur dire. La règle était
 * écrite dans le tracker ; elle vit maintenant ici, où elle ne peut plus être
 * oubliée par un troisième écran.
 */
export function abregerLaSante(
    c: PorteurDeSante,
    options: { avecPointsDeVie?: boolean } = {},
): string | null {
    const sys = c.healthSystem;
    if (!sys) return null;
    const d = sys.data ?? {};
    const etat = ETATS[sys.state] ?? sys.state;

    switch (sys.type) {
        case 'hp':
            if (!options.avecPointsDeVie) return null;
            return typeof d.current === 'number' && typeof d.max === 'number'
                ? `${d.current}/${d.max}` : etat;
        case 'clocks':
            return typeof d.filled === 'number' && typeof d.segments === 'number'
                ? `Horloge ${d.filled}/${d.segments}` : etat;
        case 'boxes': {
            const cases = Array.isArray(d.boxes) ? (d.boxes as { filled?: boolean }[]) : [];
            // Le seuil que le jeu nomme (« Choqué ») dit plus qu'un compte.
            const seuil = seuilAtteint(sys);
            return cases.length > 0
                ? `${seuil ? `${seuil} · ` : 'Cases '}${cases.filter(b => b.filled).length}/${cases.length}`
                : etat;
        }
        case 'wounds': {
            const niveaux = Array.isArray(d.levels) ? (d.levels as string[]) : [];
            const i = typeof d.currentIndex === 'number' ? d.currentIndex : -1;
            return i >= 0 && niveaux[i] ? niveaux[i] : etat;
        }
        case 'anatomy': {
            const parts = (d.parts as Record<string, { status?: string }> | undefined) ?? {};
            const atteintes = Object.values(parts).filter(p => p.status && p.status !== 'healthy').length;
            return atteintes > 0 ? `${atteintes} atteinte${atteintes > 1 ? 's' : ''}` : etat;
        }
        default:
            return etat;
    }
}

export function decrireLaSante(c: PorteurDeSante): string | null {
    const sys = c.healthSystem;
    if (sys) {
        const rdd = sys.data?.rdd as {libelle?: string} | undefined;
        const synthetique = sys.data?.alienSynthetique as { arret?: boolean } | undefined;
        const etat = synthetique ? synthetique.arret ? 'Arrêt du système' : 'synthétique actif selon les avaries' : rdd?.libelle ?? motDeLaSanteSousZero(sys) ?? ETATS[sys.state] ?? sys.state;
        const d = sys.data ?? {};
        switch (sys.type) {
            case 'hp':
                return typeof d.current === 'number' && typeof d.max === 'number'
                    ? `${d.current}/${d.max} (${etat})`
                    : etat;
            case 'clocks':
                return typeof d.filled === 'number' && typeof d.segments === 'number'
                    ? `horloge de défaite ${d.filled}/${d.segments} (${etat})`
                    : etat;
            case 'wounds': {
                const niveaux = Array.isArray(d.levels) ? (d.levels as string[]) : [];
                const i = typeof d.currentIndex === 'number' ? d.currentIndex : -1;
                return i >= 0 && niveaux[i] ? `blessure « ${niveaux[i]} » (${etat})` : etat;
            }
            case 'boxes': {
                const cases = Array.isArray(d.boxes) ? (d.boxes as { filled?: boolean }[]) : [];
                const seuil = seuilAtteint(sys);
                return cases.length > 0
                    ? `${cases.filter(b => b.filled).length}/${cases.length} cases cochées (${seuil ?? etat})`
                    : etat;
            }
            default:
                return etat;
        }
    }

    const max = c.hpMax ?? c.maxHp;
    if (typeof c.hp === 'number' && typeof max === 'number' && max > 0) return `${c.hp}/${max} PV`;

    // Ni système ni jauge : ce jeu ne compte pas la santé comme ça. On se tait.
    return null;
}

/**
 * La santé de départ, **lue sur la fiche** plutôt que fixée à dix.
 *
 * **Ce que ça corrige, relevé le 2026-08-14.** `CombatControls` écrivait
 * `{ hp: 10, hpMax: 10 }` dès que le modèle valait `hp`, et `CharacterGrid`
 * reprenait `character.hp` — vide chez Alien. Or la Santé d'Alien **vaut la
 * Force du personnage**, de deux à cinq, et le SRD Year Zero Engine énonce le
 * principe général : *« la moyenne des scores de Force et d'Agilité, arrondie à
 * l'entier supérieur, plus un »*.
 *
 * C'est mot pour mot le défaut que `65bbd84` a réglé pour les horloges :
 * `createDefault('clocks')` donnait six segments à tout le monde, « un
 * duelliste médiocre et un maître tombaient au même rythme ». La règle posée
 * alors vaut ici — *une valeur qui dépend du personnage ne peut pas vivre dans
 * le pilote*, elle se lit sur la fiche.
 *
 * **Une formule, et non un champ unique.** Un seul champ suffirait à Alien mais
 * pas à sa famille, qui compose deux attributs. On réutilise donc le chemin de
 * `combat.initiativeFormula`, éprouvé et déjà contrôlé par `champsInvoques` —
 * plutôt que d'inventer un second langage.
 *
 * **Arrondi au supérieur**, parce que c'est ce que dit le SRD et qu'un demi
 * point de vie n'existe nulle part. **Jamais en dessous de un** : une formule
 * qui rendrait zéro ferait naître un personnage déjà hors de combat, ce qui est
 * une valeur fausse plutôt qu'une absence.
 *
 * Rend `null` quand la formule manque ou ne donne rien d'exploitable — auquel
 * cas l'appelant garde son comportement actuel. *On ne fait pas payer une
 * nouveauté à l'existant.*
 */
/**
 * Les identifiants qu'une formule invoque — **l'unique analyseur**.
 *
 * **Il y en avait deux, et ils ne disaient pas la même chose.** Celui-ci
 * acceptait les accents (`À-ÿ`), celui du contrôle du pilote non
 * (`[a-zA-Z_]`) : le 2026-08-17, la revue de Cthulhu Hack a donc reproché à la
 * formule « dé_de_vie + 8 » d'invoquer « d » puis « _de_vie », deux fragments
 * qui n'existaient pas, pendant que l'évaluateur, lui, lisait correctement le
 * champ entier.
 *
 * *Deux chemins vers la même question finissent toujours par ne plus dire la
 * même chose* — la règle qui a déjà valu son unicité à `interrogerCarnet`. Le
 * contrôle délègue désormais ici : c'est l'évaluateur qui fait foi, puisque
 * c'est lui qui joue en séance.
 *
 * `\p{L}` plutôt que `À-ÿ` : ce dernier s'arrête au latin-1 et laisserait
 * tomber un « ā » ou un « ș ».
 */
export function champsDUneFormule(formule: string): string[] {
    return (formule.match(/[\p{L}_][\p{L}\p{N}_]*/gu) ?? [])
        .filter((m, i, tous) => tous.indexOf(m) === i);
}

/**
 * La clé sous laquelle on reconnaît un identifiant de champ — **sans casse et
 * sans accents**.
 *
 * **Le défaut qu'elle corrige, relevé par David le 2026-08-21 sur Rêves de
 * Dragons.** Cinq endroits posent la même question — « ce nom désigne-t-il un
 * champ de la fiche, et que vaut-il ? » — et ils répondaient de trois façons :
 *
 * | Porte | Avant |
 * |---|---|
 * | `CombatControls`, le jet d'initiative | sans casse |
 * | `useCombatStore`, la santé au combat | sans casse |
 * | `useCharacterEditor`, la fiche qu'on édite | **avec casse** |
 * | `AddCharacterForm`, le personnage neuf | **avec casse** |
 * | `controlesDuPilote`, la revue du pilote | **avec casse** |
 *
 * Conséquences, toutes muettes : le contrôle reprochait `« Taille »` à une
 * formule que le combat évalue très bien, et **le même personnage n'obtenait pas
 * la même santé de départ selon l'écran par lequel il était passé** — créé par
 * le formulaire il naissait sans, ramassé par le combat il en avait une.
 *
 * *Cinq chemins vers la même question finissent toujours par ne plus dire la
 * même chose*, et c'est la troisième fois que ce module le paie. On ne garde
 * donc qu'une règle, et c'est la plus tolérante : deux portes sur cinq
 * l'appliquaient déjà, et refuser un champ qu'on sait lire est le seul des deux
 * torts qui coûte une donnée.
 */
export function clefDeChamp(champ: string): string {
    return champ
        .normalize('NFD')
        .replace(/\p{Mn}/gu, '')
        .toLowerCase();
}

/**
 * La valeur numérique d'un champ de fiche, quel que soit l'habillage de son nom.
 *
 * Rend `undefined` — et jamais zéro — quand le champ manque ou n'est pas
 * lisible en nombre : *l'absence n'est pas un zéro*, et un `force: "D (D6)"`
 * ferait naître un personnage à un point de vie.
 */
export function valeurDuChamp(
    donnees: Record<string, unknown> | undefined | null, champ: string,
): number | undefined {
    if (!donnees) return undefined;
    const vise = clefDeChamp(champ);
    const entree = Object.entries(donnees).find(([k]) => clefDeChamp(k) === vise);
    if (!entree) return undefined;
    const n = typeof entree[1] === 'number' ? entree[1] : Number(entree[1]);
    return Number.isFinite(n) ? n : undefined;
}

export function santeDeDepart(
    formule: string | undefined,
    lire: (champ: string) => number | undefined,
    /** 1 pour une santé : on ne naît pas mort. 0 pour le maximum affiché d'une réserve (01/01/2027). */
    plancher: 0 | 1 = 1,
): number | null {
    if (!formule?.trim()) return null;

    // Les identifiants sont remplacés du plus long au plus court : sans cela,
    // « force » remplacerait le début de « force_mentale ».
    const champs = champsDUneFormule(formule).sort((a, b) => b.length - a.length);

    let expression = formule;
    for (const champ of champs) {
        const valeur = lire(champ);
        /*
          **Un champ qu'on ne sait pas lire ne vaut pas zéro.**

          Relevé le 2026-08-15 sur les fiches réelles de David : plusieurs
          personnages portent `force: "D (D6)"` — la notation des **dés
          échelonnés**, la seconde variante de Year Zero Engine, où un attribut
          est une taille de dé et non un nombre. `Number("D (D6)")` vaut NaN.

          La version précédente y substituait zéro, et `Math.max(1, …)` rendait
          alors **un point de vie** : un personnage naissant à l'agonie, à
          partir d'une valeur qu'on n'avait tout simplement pas su lire. On
          renonce, et l'écran garde ce qu'il fournissait — *l'absence n'est pas
          un zéro*, et un champ illisible est une absence.

          Le contrôle du pilote signale déjà, à la revue, une formule qui vise
          un champ inexistant. Ici on refuse en séance.
        */
        if (valeur === undefined) return null;
        expression = expression.split(champ).join(String(valeur));
    }

    // Ce qui reste doit être de l'arithmétique et rien d'autre : un identifiant
    // non résolu, une lettre oubliée, et on renonce plutôt que de deviner.
    if (!/^[\d\s+\-*/().]+$/.test(expression)) return null;

    try {
        const valeur = evaluerArithmetique(expression);
        if (valeur === null || !Number.isFinite(valeur)) return null;
        return Math.max(plancher, Math.ceil(valeur));
    } catch {
        return null;
    }
}

/**
 * Évalue une expression **strictement arithmétique**, sans `eval`.
 *
 * Rien d'ici ne vient de l'utilisateur au sens strict — la formule vient du
 * pilote — mais un pilote est forgé par un modèle de langage, et un modèle
 * écrit ce qu'il veut. On n'exécute pas ce qu'il produit : on le calcule.
 */
function evaluerArithmetique(expression: string): number | null {
    // `//` : la division entière (31/12/2026). Le Bonus de Warhammer est le chiffre des dizaines, `force // 10`.
    const jetons = expression.match(/\d+\.?\d*|\/\/|[+\-*/()]/g);
    if (!jetons) return null;

    let i = 0;
    const suivant = () => jetons[i];
    const avaler = () => jetons[i++];

    const facteur = (): number | null => {
        if (suivant() === '(') {
            avaler();
            const v = somme();
            // Une parenthèse non fermée n'est pas une formule : `((force`
            // rendait la valeur de `force` comme si de rien n'était. On refuse
            // plutôt que de deviner ce que l'auteur voulait écrire.
            if (suivant() !== ')') return null;
            avaler();
            return v;
        }
        if (suivant() === '-') { avaler(); const v = facteur(); return v === null ? null : -v; }
        const j = avaler();
        const n = Number(j);
        return Number.isNaN(n) ? null : n;
    };

    const produit = (): number | null => {
        let v = facteur();
        while (v !== null && (suivant() === '*' || suivant() === '/' || suivant() === '//')) {
            const op = avaler();
            const d = facteur();
            if (d === null) return null;
            v = op === '*' ? v * d : d === 0 ? null : op === '//' ? Math.floor(v / d) : v / d;
        }
        return v;
    };

    const somme = (): number | null => {
        let v = produit();
        while (v !== null && (suivant() === '+' || suivant() === '-')) {
            const op = avaler();
            const d = produit();
            if (d === null) return null;
            v = op === '+' ? v + d : v - d;
        }
        return v;
    };

    const resultat = somme();
    return i === jetons.length ? resultat : null;
}

/**
 * Ce porteur a-t-il une jauge de points de vie ?
 *
 * **Élargi aux personnages joueurs le 2026-08-15.** `hp`/`maxHp` sont devenus
 * facultatifs sur `PlayerCharacter` — les points de vie ne sont que le détail
 * d'un modèle de santé parmi cinq — et six écrans les lisaient directement.
 * Ils passent tous par ici désormais.
 *
 * **`healthSystem` fait autorité, et c'était la seule fonction du module à
 * l'ignorer.** Relevé par David le 2026-08-15, capture du Roster à l'appui : son
 * personnage de Dune y affichait « Points de Vie 10/10 » alors que son modèle
 * de santé est une horloge de défaite. L'écran, lui, avait raison de faire
 * confiance — il demandait bien une fraction avant de dessiner sa barre.
 *
 * La cause est en amont : `AddCharacterForm` écrivait `hp` et `maxHp` **quel que
 * soit le modèle**, et cette fonction ne regardait que ces deux champs.
 * `decrireLaSante` et `estHorsDeCombat` consultaient déjà `healthSystem` en
 * premier ; celle-ci ne le faisait pas, et rien ne comparait les trois.
 *
 * *Un modèle qui n'est pas `hp` n'a pas de jauge de points de vie, quoi que
 * disent des champs laissés là par une naissance trop généreuse* — sinon c'est
 * la plus vieille des deux vérités qui gagne.
 *
 * Rappel du piège de nommage : `Combatant` dit `hpMax`, `Entity` et
 * `PlayerCharacter` disent `maxHp`.
 */
export function aUneJaugeDeVie(c: PorteurDeSante): boolean {
    if (c.healthSystem && c.healthSystem.type !== 'hp') return false;
    const max = c.hpMax ?? c.maxHp;
    return typeof c.hp === 'number' && typeof max === 'number' && max > 0;
}

/**
 * Part de vie restante, de 0 à 1.
 *
 * **`null` quand il n'y a pas de jauge**, et c'est tout l'intérêt : un appelant
 * qui doit dessiner une barre découvre qu'il n'a rien à dessiner, au lieu d'en
 * dessiner une vide.
 */
export function fractionDeVie(c: PorteurDeSante): number | null {
    if (!aUneJaugeDeVie(c)) return null;
    return Math.max(0, Math.min(1, c.hp! / (c.hpMax ?? c.maxHp)!));
}

/**
 * Le combattant est-il hors de combat ?
 *
 * Ordre d'autorité : l'état calculé par `HealthInterpreter` d'abord, puis la
 * jauge de points de vie. **Sans l'un ni l'autre, la réponse est non** — on ne
 * déclare pas mort un combattant faute d'information.
 */
export function estHorsDeCombat(c: PorteurDeSante): boolean {
    const dune = c.healthSystem?.data?.dune as { vaincu?: boolean } | undefined;
    if (typeof dune?.vaincu === 'boolean') return dune.vaincu;
    const ch = c.healthSystem?.data?.cthulhuHack as {pulp?:boolean;mort?:boolean}|undefined;
    if (ch?.mort) return true;
    if (ch?.pulp) return false;
    const xeno=c.healthSystem?.data?.alienXenomorphe as {etat?:string}|undefined;
    if(xeno)return xeno.etat==='mort';
    const synthetique = c.healthSystem?.data?.alienSynthetique as { arret?: boolean } | undefined;
    if (typeof synthetique?.arret === 'boolean') return synthetique.arret;
    const rdd = c.healthSystem?.data?.rdd as {horsCombat?: boolean} | undefined;
    if (typeof rdd?.horsCombat === 'boolean') return rdd.horsCombat;
    // Argyropée : inconscient sous zéro, hors de combat sans être mort ; à zéro, il se traîne (p. 52).
    if (estInconscient(c.healthSystem)) return true;
    if (c.healthSystem) return c.healthSystem.state === 'dead';
    if (aUneJaugeDeVie(c)) return passeSousZero(c) ? c.hp! < 0 : c.hp! <= 0;
    return false;
}

/**
 * Les points de vie après un ajustement, bornés entre zéro et le maximum.
 *
 * `null` sans jauge : il n'y a rien à ajuster, et forcer un nombre reviendrait
 * à créer des PV que le système n'a pas.
 */
export function pointsDeVieApres(c: PorteurDeSante, delta: number): number | null {
    if (!aUneJaugeDeVie(c)) return null;
    return bornerLesPointsDeVie(c.hp! + delta, (c.hpMax ?? c.maxHp)!, passeSousZero(c));
}

/**
 * **La santé que la carte affiche**, pour un combattant qui n'a que ses points
 * de vie — phase 4, L1, étape 2 de Combat (2026-09-30).
 *
 * ⛔ La carte passait `healthSystem` au panneau de santé, et **rien d'autre** :
 * un combattant qui n'avait que `hp` / `hpMax` s'affichait en 10 / 10 — la
 * jauge par défaut —, pendant que `estHorsDeCombat`, qui lit bien les points de
 * vie, le grisait à zéro. *La carte grise un mort dont la barre est pleine.*
 *
 * Même ordre d'autorité qu'`estHorsDeCombat` : le système de santé d'abord,
 * la jauge de points de vie ensuite, **rien** sans l'un ni l'autre (le panneau
 * garde alors son défaut, comme avant). L'état suit les seuils de
 * `HealthInterpreter`.
 */
export function santeAffichee(c: PorteurDeSante): PorteurDeSante['healthSystem'] | undefined {
    if (c.healthSystem) return c.healthSystem;
    if (!aUneJaugeDeVie(c)) return undefined;
    const max = (c.hpMax ?? c.maxHp)!;
    const sousZero = passeSousZero(c);
    const actuel = bornerLesPointsDeVie(c.hp!, max, sousZero);
    const pct = (actuel / max) * 100;
    const state = sousZero && actuel <= 0 ? 'critical'
        : actuel === 0 ? 'dead'
        : pct <= 25 ? 'critical'
        : pct <= 50 ? 'wounded'
        : pct <= 85 ? 'scratched'
        : 'healthy';
    return { type: 'hp', data: { current: actuel, max, ...(sousZero ? { sousZero: true } : {}) }, state };
}

/**
 * **Le maximum d'une jauge suivie, lu sur la fiche** — Torg, 2026-10-13 : le
 * Choc plafonne à l'Esprit du personnage. Le pilote le déclare par une formule
 * (`statsToTrack[].max`), comme la santé de départ. `null` : rien de déclaré,
 * l'écran garde son repli.
 */
export function maximumDeLaJauge(
    fieldId: string,
    statsToTrack: readonly { fieldId: string; max?: string }[] | undefined,
    valeurs: Record<string, unknown> | undefined | null,
    plancher: 0 | 1 = 1,
): number | null {
    const formule = statsToTrack?.find(s => s.fieldId === fieldId)?.max;
    return santeDeDepart(formule, champ => valeurDuChamp(valeurs, champ), plancher);
}

/**
 * **Le maximum qu'une jauge de la carte affiche, ou `null` si le jeu n'en fixe pas** (01/01/2027, § 1 bis ;
 * David : « oui, commite et corrige le « / 10 » »).
 *
 * La carte mettait 10 d'office, et prenait la valeur de départ d'un champ pour un maximum : Destin de
 * Warhammer « 2 / 10 », Argent de Symbaroum « 5 / 5 ». Dans l'ordre : la formule du pilote, le maximum du champ,
 * et, pour la **santé principale** seulement, la valeur de départ (les PV de Cthulhu Hack).
 *
 * Une réserve peut avoir un maximum de 0 : la Chance d'un adversaire de Warhammer sans Destin disait « 0 / 1 ».
 * Les règles qui lisent `maximumDeLaJauge` (Torg, Degenesis, Traveller, Vampire) gardent leur plancher de 1.
 */
export function maximumAffiche(
    suivi: { fieldId: string; valeur: number },
    champ: { type?: string; max?: unknown; defaultValue?: unknown } | undefined,
    statsToTrack: readonly { fieldId: string; max?: string; isMainHP?: boolean }[] | undefined,
    valeurs: Record<string, unknown> | undefined | null,
): number | null {
    const principale = statsToTrack?.some(s => s.fieldId === suivi.fieldId && s.isMainHP) ?? false;
    const duPilote = maximumDeLaJauge(suivi.fieldId, statsToTrack, valeurs, principale ? 1 : 0);
    if (duPilote !== null) return duPilote;
    const declare = Number(champ?.max);
    const max = Number.isFinite(declare) && declare > 0 ? declare
        : principale && champ?.type === 'number' ? Number(champ.defaultValue) : Number.NaN;
    return Number.isFinite(max) && max > 0 ? Math.max(max, suivi.valeur) : null;
}

/**
 * **La santé principale, telle que la fiche la porte** — Blade Runner, Cthulhu
 * Hack, 2026-10-16.
 *
 * Pour un jeu en points de vie, le pilote désigne le champ de santé de la fiche
 * (`statsToTrack[].isMainHP` : la Santé, les PV). C'est **lui qui fait foi** :
 * la santé du combat en naissait à 10 / 10 et n'y était jamais réécrite, si bien
 * que la carte disait 0 / 10 pendant que la fiche disait 8 / 8 — et « Brisé par
 * les dégâts » paraissait à côté d'une Santé pleine. Les cases de NOC le faisaient
 * déjà (`casesDeSante.champ`) ; c'est la même règle pour les points de vie.
 *
 * Le maximum se lit, dans l'ordre : la formule de la jauge (`max` : `santeMax`),
 * la santé de départ du pilote, `maxParDefaut` (la valeur par défaut du champ, ou
 * le maximum connu), et à défaut la valeur courante. `null` : le jeu ne compte
 * pas en points de vie, ou la fiche ne porte pas de nombre.
 */
export function santePrincipaleDeLaFiche(
    pilote: { combat?: { defaultHealthType?: string; santeDeDepart?: string; statsToTrack?: readonly { fieldId: string; isMainHP?: boolean; max?: string }[] } } | null | undefined,
    fiche: Record<string, unknown> | undefined | null,
    maxParDefaut?: number,
): { champ: string; courant: number; max: number; sousZero?: true; inconscienceA?: number } | null {
    const combat = pilote?.combat;
    if (!combat || (combat.defaultHealthType && combat.defaultHealthType !== 'hp')) return null;
    const principale = combat.statsToTrack?.find(s => s.isMainHP);
    if (!principale) return null;
    const courant = valeurDuChamp(fiche, principale.fieldId);
    if (courant === undefined) return null;
    const max = lireLeCombatAlien(fiche??{}).xenomorphe?.maximum ?? maximumDeLaJauge(principale.fieldId, combat.statsToTrack, fiche)
        ?? santeDeDepart(combat.santeDeDepart, champ => valeurDuChamp(fiche, champ))
        ?? (maxParDefaut !== undefined && maxParDefaut > 0 ? maxParDefaut : null)
        ?? courant;
    const plafond = Math.max(1, max, courant);
    // Argyropée : la fiche peut porter −1, et c'est elle qui fait foi (`santeSousZero.ts`).
    const sousZero = laSantePasseSousZero(pilote as Parameters<typeof laSantePasseSousZero>[0]);
    const inconscienceA = seuilDInconscience(pilote as Parameters<typeof seuilDInconscience>[0]);
    return { champ: principale.fieldId, courant: bornerLesPointsDeVie(courant, plafond, sousZero), max: plafond, ...(sousZero ? { sousZero: true as const } : {}), ...(inconscienceA ? { inconscienceA } : {}) };
}

/**
 * La santé du combat, **alignée sur la fiche** : mêmes points courants, même
 * maximum, l'état recalculé. Une santé qui n'est pas en points de vie, ou une
 * fiche muette, passent telles quelles.
 */
export function santeAlignee<S extends { type: string; data: Record<string, unknown>; state: string; badges?: unknown[] }>(
    sante: S | undefined,
    principale: { courant: number; max: number; sousZero?: true; inconscienceA?: number } | null,
): S | undefined {
    if (!principale || (sante && sante.type !== 'hp')) return sante;
    const sousZero = principale.sousZero === true;
    if (sante && sante.data.current === principale.courant && sante.data.max === principale.max
        && (sante.data.sousZero === true) === sousZero && sante.data.inconscienceA === principale.inconscienceA) return sante;
    const lue = santeAffichee({ hp: principale.courant, maxHp: principale.max, santeSousZero: sousZero })!;
    const data: Record<string, unknown> = { ...(sante?.data ?? {}), current: principale.courant, max: principale.max };
    if (sousZero) data.sousZero = true; else delete data.sousZero;
    if (principale.inconscienceA) data.inconscienceA = principale.inconscienceA; else delete data.inconscienceA;
    const state = principale.inconscienceA && principale.courant > 0 && principale.courant <= principale.inconscienceA ? 'critical' : lue.state;
    return { ...(sante ?? { badges: [] }), type: 'hp', data, state } as unknown as S;
}

/**
 * **La santé d'un combattant, tirée de sa fiche** — registre § 263, T20 (19/11/2026). David : « le
 * Rôdeur affiche Points de vie 10/10 au-dessus de Santé xénomorphe 6/6 » ; l'Agent du LAPD de Blade
 * Runner, « Points de vie 10/10 » au-dessus de sa Santé 5/5. Une créature posée depuis le livre
 * naissait avec la santé par défaut (10/10) pendant que sa fiche portait celle du livre.
 *
 * Même règle que pour un PJ (`santePrincipaleDuPersonnage`) : quand le jeu compte en points de vie
 * et déclare sa santé principale, **la fiche fait foi** ; `hp`, `hpMax` et la santé du combat la
 * suivent. `null` : le jeu ne compte pas ainsi, la fiche ne porte pas la valeur, ou la santé du
 * combattant est d'un autre moteur (horloges, cases).
 */
export function santeDeLaFicheDuCombattant<S extends { type: string; data: Record<string, unknown>; state: string; badges?: unknown[] }>(
    pilote: Parameters<typeof santePrincipaleDeLaFiche>[0],
    fiche: Record<string, unknown> | undefined | null,
    sante: S | undefined,
): { hp: number; hpMax: number; healthSystem: S } | null {
    if (sante && sante.type !== 'hp') return null;
    const principale = santePrincipaleDeLaFiche(pilote, fiche);
    if (!principale) return null;
    const alignee = santeAlignee(sante, principale);
    return alignee ? { hp: principale.courant, hpMax: principale.max, healthSystem: alignee } : null;
}

/** Le champ de santé principale qu'un jeu en points de vie fait suivre à la fiche — `null` sinon. */
export function champDeSantePrincipale(
    pilote: { combat?: { defaultHealthType?: string; statsToTrack?: readonly { fieldId: string; isMainHP?: boolean }[] } } | null | undefined,
): string | null {
    const combat = pilote?.combat;
    if (!combat || (combat.defaultHealthType && combat.defaultHealthType !== 'hp')) return null;
    return combat.statsToTrack?.find(s => s.isMainHP)?.fieldId ?? null;
}

/**
 * **La barre de santé d'un jeu à atteintes** — Crimes, 24/11/2026 (§ 1 bis du 23/11, David : « fais le
 * 2 »). Crimes n'a pas de points de vie : on y perd du Physique, une marque à la fois (fatigue,
 * épuisement, blessures, p. 395-396). La carte montrait pourtant la barre générique « PV 5/5 », née
 * de la santé de départ du pilote et qu'aucune blessure ne touchait, à côté du badge « Physique 3 »,
 * juste. La barre suit désormais le Physique actuel sur sa valeur de fiche, en lecture seule : les
 * marques s'écrivent par l'attaque du panneau, pas par une console de points de vie.
 *
 * `null` : le jeu n'a pas d'atteintes, ou la fiche ne porte pas le Potentiel.
 */
export function santeDesAtteintes(
    atteintes: Parameters<typeof physiqueActuel>[0],
    valeurs: Record<string, unknown>,
): HealthSystem | null {
    if (!atteintes) return null;
    const actuel = physiqueActuel(atteintes, valeurs);
    if (actuel === undefined) return null;
    const max = Math.max(1, Number(valeurs[atteintes.incapacite ?? 'physique']) || 0);
    const pct = (actuel / max) * 100;
    // Hors de combat à 0, jamais « mort » : la mort est au meneur (p. 393).
    const state: HealthSystem['state'] = actuel <= 0 ? 'critical' : pct <= 25 ? 'critical' : pct <= 50 ? 'wounded' : pct < 100 ? 'scratched' : 'healthy';
    return { type: 'hp', data: { current: actuel, max }, state, badges: [] };
}
