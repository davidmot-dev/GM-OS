import { ECHELLE_D_USURE } from '../../dice/desDUsure';
import type { GameDriver, DiceRollLogic, DiceConfig, MouvementDeFiche } from '../../../types/drivers';
import { modulesDuPilote } from '../../modulesDuJeu/catalogue';
import { controlerLeCatalogue } from '../../equipement/catalogue';
import { controlerLeBestiaire } from '../../bestiaire/bestiaire';
import { controlerLesEsprits } from '../../combat/logic/espritsDuLivre';
import type { HealthSystemType } from '../../../types/entity.types';
import type { SheetTemplate, SheetSection, SheetFieldType } from '../../../data/defaultSheetTemplates';
import { sectionDeLaComposante, type SensDuJet } from '../../dice/DescripteurDeJet';
import { MECANIQUES_DE_CIBLE } from '../../dice/systemes';
import { champsProposes } from '../../dice/demandeDeJet';
import { LOCALISATIONS } from '../../dice/systemes/runequest';
import { GROUPES } from './GroupesDeChamps';
import { iconeValide } from '../../../theme/iconesDesChamps';
import { NOMS_D_ICONES } from '../../../theme/contratDuTheme';
import { champsDUneFormule, clefDeChamp } from '../../combat/logic/SanteDuCombattant';
import { ZONES_DE_WARHAMMER } from '../../dice/systemes/degatsDeWarhammer';
import { CODES_DES_CARACTERISTIQUES } from '../../dice/systemes/competencesDeWarhammer';
import { CLES_DES_RESERVES, NOMS_DES_RESERVES } from '../../dice/systemes/reservesDeWarhammer';
import { FONCTIONS_DES_FORMULES } from '../../combat/logic/CombatRules';
import { lireUniteDuJeu } from '../../map/echelle/echelle';
import { champsDesArmes, estUnMotifDArmes, numerosDuMotif } from '../../map/echelle/porteeDeLArme';

/**
 * Le pilote se vérifie — axe 4 du plan du 2026-08-11.
 *
 * **Le défaut que ces contrôles attrapent, et il est toujours le même.**
 * `CombatCard` va chercher la valeur d'un personnage **par son identifiant**, en
 * pleine séance. Un `fieldId` qui ne correspond à aucun champ de la fiche
 * n'émet ni erreur ni champ en rouge : il affiche **une jauge à zéro**, qui
 * ressemble à un personnage en pleine forme. Le même silence vaut pour un
 * `sectionId` de jet, pour la section d'une tâche de défaite, et pour la
 * réserve censée payer les dés supplémentaires.
 *
 * **Pourquoi c'est ici et pas dans les tests.** Les contrôles existaient déjà,
 * mais seulement pour Dune, et seulement au moment de lancer la suite
 * (`src/data/duneReference.test.ts`). Un pilote **forgé** naît après la
 * compilation : rien ne le regardait. *Une vérification qu'il faut lancer à la
 * main n'est pas une vérification, c'est une intention.*
 *
 * **Ils ne refusent rien.** Ils nomment, et un humain tranche — un champ
 * introuvable peut être une fiche incomplète autant qu'une invention du modèle.
 * C'est la règle du projet : ne rien refuser sans motif écrit, et ne jamais
 * remplacer un motif écrit par un bouton grisé.
 */

export type GraviteDuConstat = 'erreur' | 'avertissement';

export interface ConstatDuPilote {
    gravite: GraviteDuConstat;
    /** Où, dans le pilote — `combat.statsToTrack[0].fieldId`. */
    ou: string;
    message: string;
}

const LOGIQUES_CONNUES: readonly DiceRollLogic[] = [
    'sum', 'highest', 'lowest', 'count-success', 'd100-low', 'd100-high',
];

/** Les types que `SheetField` accepte — `src/data/defaultSheetTemplates.ts`. */
const TYPES_DE_CHAMP: readonly SheetFieldType[] = [
    'number', 'text', 'checkbox', 'gauge', 'select', 'textarea', 'rating', 'formula',
];

/** Les deux sens que `preparerLeJet` sait lire. */
const SENS_CONNUS: readonly SensDuJet[] = ['sous-ou-egal', 'superieur-ou-egal'];

/**
 * Les cinq modèles que `HealthInterpreter` sait interpréter — `entity.types.ts`.
 *
 * **Relevé sur la dérivation d'Alien du 2026-08-13 :** `defaultHealthType`
 * valait « Santé », le titre de la section de la fiche. Aucun des cinq. Le
 * modèle n'inventait pas : il recopiait le seul mot qu'il avait sous les yeux
 * pour dire « la santé », faute de connaître l'énumération.
 *
 * Une valeur hors énumération ne fait rien planter — c'est bien le problème.
 * `HealthInterpreter` retombe sur son cas par défaut, et la mise hors de combat
 * se joue alors sur un modèle que personne n'a choisi.
 */
const MODELES_DE_SANTE: readonly HealthSystemType[] = ['hp', 'clocks', 'anatomy', 'wounds', 'boxes'];

/** Les douze familles de moteur que `DiceBoard` et `RemoteDicePad` savent choisir. */
type MoteurDeDes = NonNullable<DiceConfig['engine']>;
const MOTEURS_CONNUS: readonly MoteurDeDes[] = [
    'standard', 'formula', 'pool', 'pool_explode', 'threshold', 'advantage',
    'disadvantage', 'exploding', 'fate', 'rolemaster', 'yze', 'yze-echelonne', '2d20',
    // Cthulhu Hack, 2026-09-30 : un d20 SOUS la caractéristique.
    'sauvegarde',
];

/**
 * Les seules familles dont le nom dit déjà les faces qu'elles lancent.
 *
 * Les autres — `pool`, `threshold`, `exploding`… — décrivent une façon de
 * compter, pas un dé : rien à confronter, donc rien à contrôler.
 */
const FACES_DU_MOTEUR: Readonly<Record<string, number>> = { '2d20': 20, yze: 6, 'year-zero': 6, sauvegarde: 20 };

/**
 * Deux noms que le type ne déclare pas et que les trois lecteurs acceptent
 * pourtant — `DiceEngine`, `DiceBoard` et `RemoteDicePad` reconnaissent tous
 * `year-zero` à côté de `yze`, et `d100` à côté de `rolemaster`.
 *
 * On les tolère parce qu'ils **marchent** : condamner une valeur qui bascule
 * réellement le pupitre dans le bon mode serait un faux positif, et le message
 * inviterait à « corriger » un pilote qui n'a rien.
 */
const ALIAS_DE_MOTEUR: readonly string[] = ['year-zero', 'd100'];

/**
 * Les faces que ce pilote lance réellement, si elles se lisent quelque part.
 *
 * La réserve fait foi quand elle en déclare, sinon la notation de `defaultDice`.
 * Rend `undefined` plutôt que de deviner : un contrôle qui invente sa mesure
 * crie sur des pilotes justes, et un contrôle qui crie à tort finit ignoré.
 */
function facesLancees(driver: Partial<GameDriver>): number | undefined {
    const deLaReserve = driver.jet?.reserve?.faces;
    if (typeof deLaReserve === 'number') return deLaReserve;
    const notation = driver.dice?.defaultDice?.match(/d(\d+)/i);
    return notation ? Number(notation[1]) : undefined;
}

/** Les cinq bandes de portée, de la plus proche à la plus lointaine. */
const ORDRE_DES_PORTEES = ['contact', 'courte', 'moyenne', 'longue', 'extreme'] as const;

/**
 * Les types de champ qu'une formule peut additionner.
 *
 * `rating` en fait partie — c'est un entier borné. `text`, `textarea`, `select`
 * et `checkbox` non : un « dé de vie » rangé dans un `text` vaut `d8`, et
 * `"d8" + 8` n'est pas une addition.
 */
export const TYPES_NUMERIQUES = new Set(['number', 'gauge', 'rating']);

/** Tout ce que les exemples de l'invite montrent — donc tout ce qui peut en être recopié. */
const TEXTE_DES_EXEMPLES = GROUPES.map(g => g.exemple).join(' ');

/**
 * Les identifiants qu'une formule invoque.
 *
 * La notation de dés est retirée d'abord : `1d10` n'est pas un champ de fiche,
 * et le lire comme tel ferait crier le contrôle sur une formule parfaitement
 * valide — un faux positif est le plus sûr moyen de faire ignorer les vrais.
 *
 * **L'EXTRACTION EST DÉLÉGUÉE À L'ÉVALUATEUR, et il a fallu une capture pour
 * voir pourquoi.** Le 2026-08-17, la revue de Cthulhu Hack affichait DEUX
 * erreurs pour une seule formule, « dé_de_vie + 8 » : elle reprochait au pilote
 * d'invoquer « d », puis « _de_vie ». Ni l'un ni l'autre n'existait — c'était le
 * `[a-zA-Z_]` d'ici qui coupait le mot sur son « é », pendant que
 * `SanteDuCombattant`, qui joue vraiment la formule en séance, la lisait
 * correctement.
 *
 * Deux analyseurs pour la même question, dont un seul avait raison. *Un contrôle
 * qui se trompe est pire qu'un contrôle absent* : il envoie corriger ce qui n'a
 * rien, et il apprend à ne plus être lu. On ne garde donc que celui qui fait
 * foi — l'évaluateur.
 */
export function champsInvoques(formule: string): string[] {
    // `min(…)` et `max(…)` sont des fonctions que l'évaluateur connaît, pas des champs (Maléfices, 09/12).
    return champsDUneFormule(formule.replace(/\b\d*d\d+\b/gi, ' '))
        .filter(m => !FONCTIONS_DES_FORMULES.includes(m.toLowerCase()));
}

/**
 * Cette « formule » est-elle en réalité **une phrase** ?
 *
 * **Le défaut qu'elle corrige, relevé par David le 2026-08-21 sur Rêves de
 * Dragons.** La dérivation a rendu `initiativeFormula` sous forme de règle
 * rédigée : *« (une demi-caractéristique concernée (arrondie à l'inférieur) plus
 * le niveau de la compétence) + un dé à six faces - malus d'état général »*. Le
 * contrôle a fait son travail — aucun de ces mots n'est un champ — mais il a
 * crié **une fois par mot** : vingt lignes rouges pour un seul défaut, sur un
 * écran qui en comptait vingt-cinq en tout.
 *
 * *Un contrôle qui répète vingt fois la même chose ne se lit pas mieux qu'un
 * contrôle absent* — corollaire de la règle du 2026-08-17. Le meneur qui déroule
 * cette liste n'y trouve pas le seul reproche qui compte : **ce n'est pas une
 * formule.**
 *
 * **Le test est structurel, pas lexical.** On ne cherche pas des mots français :
 * on cherche **deux identifiants côte à côte sans opérateur entre eux**, ce
 * qu'aucune expression arithmétique ne peut contenir. `agilite / 2 + melee` n'en
 * a pas ; « une demi-caractéristique » en a un dès son deuxième mot. Une liste
 * de mots vides aurait vieilli avec la langue du corpus ; celui-ci vaut pour
 * toutes.
 *
 * La notation de dés part d'abord, pour la raison qui vaut déjà dans
 * `champsInvoques` : `1d10` n'est pas un champ, et le lire comme tel ferait
 * crier sur une formule valide.
 */
export function estUnePhrase(formule: string): boolean {
    const sansDes = formule.replace(/\b\d*d\d+\b/gi, ' ');
    return /[\p{L}_][\p{L}\p{N}_]*\s+[\p{L}_]/u.test(sansDes);
}

/**
 * Tout ce qui, dans ce pilote, ne se raccorde à rien.
 *
 * Rend une liste vide quand tout se tient. N'exige **pas** que le pilote soit
 * complet : un jeu sans réserve de table, sans tâche de défaite ou sans
 * initiative ordonnée est un jeu ordinaire, pas un pilote fautif.
 */
export function controlerLePilote(
    driver: Partial<GameDriver>,
    template: Partial<SheetTemplate>,
): ConstatDuPilote[] {
    const constats: ConstatDuPilote[] = [];
    const erreur = (ou: string, message: string) => constats.push({ gravite: 'erreur', ou, message });
    const avertir = (ou: string, message: string) => constats.push({ gravite: 'avertissement', ou, message });
    const modules = modulesDuPilote({ id: driver.id || '', name: driver.name || '', corpusId: driver.corpusId, ragPath: driver.ragPath, modulesDuJeu: driver.modulesDuJeu });
    for (const message of modules.erreurs) erreur('modulesDuJeu', message);
    for (const module of modules.modules) {
        if (module.disponibilite === 'inconnu' || module.disponibilite === 'incompatible') avertir('modulesDuJeu', `${module.libelle} : module ${module.disponibilite === 'inconnu' ? 'absent du catalogue' : 'incompatible avec le jeu'}.`);
    }

    const sections = template.sections ?? [];
    const idsDeSections = new Set(sections.map(s => s.id));
    const champsParSection = new Map(sections.map(s => [s.id, new Set((s.fields ?? []).map(f => f.id))]));
    const tousLesChamps = new Set(sections.flatMap(s => (s.fields ?? []).map(f => f.id)));
    /**
     * Les champs **tels que le moteur les reconnaît** — sans casse, sans accents.
     *
     * **Le contrôle était plus sévère que le jeu**, relevé le 2026-08-21 sur
     * Rêves de Dragons : il reprochait à `(Taille + Constitution) / 2` d'invoquer
     * « Taille », que `valeurDuChamp` retrouve pourtant sans hésiter sur un champ
     * `taille`. *Un contrôle qui condamne ce qui marche apprend à ne plus être
     * lu* — c'est la règle du 2026-08-17, appliquée cette fois à la casse et non
     * à la découpe.
     */
    const champsReconnus = new Map(
        sections.flatMap(s => (s.fields ?? []).map(f => [clefDeChamp(f.id), f.id])),
    );
    /**
     * Les champs retrouvés par leur LIBELLÉ, pour pouvoir nommer le bon.
     *
     * Quand rien ne correspond, le message disait seulement « n'est un champ
     * d'aucune section » — et le meneur devait deviner par quoi remplacer. Or
     * l'outil le sait : une fiche qui porte un champ `carac_taille` intitulé
     * « Taille » répond exactement à la question posée. Même geste que la
     * suggestion déjà rendue sur les `sectionId`.
     */
    const champsParLibelle = new Map(
        sections.flatMap(s => (s.fields ?? []).map(f => [clefDeChamp(f.label ?? ''), f.id])),
    );
    /** Le type déclaré de chaque champ — une formule ne s'évalue que sur des nombres. */
    const typeDuChamp = new Map(sections.flatMap(s => (s.fields ?? []).map(f => [f.id, f.type as string])));

    /** L'identifiant réel derrière un nom invoqué, ou `null`. */
    const champInvoque = (nom: string): string | null =>
        champsReconnus.get(clefDeChamp(nom)) ?? null;

    /** Ce que la fiche propose de plus proche, quand elle propose quelque chose. */
    const suggestionDeChamp = (nom: string): string => {
        const parLibelle = champsParLibelle.get(clefDeChamp(nom));
        return parLibelle ? ` La fiche porte « ${nom} » sous l'identifiant « ${parLibelle} ».` : '';
    };
    const ressources = new Set((driver.ressourcesDeTable ?? []).map(r => r.id));

    /*
      ---- Le moteur de dés, avant tout le reste -------------------------------

      **Ces deux contrôles viennent de la dérivation de Cthulhu Hack du
      2026-08-16, et ils auraient chacun évité une table faussée.**

      Le pilote est ressorti avec `engine: '2d20'` et `logic: 'd100-low'` sur un
      jeu qui lance **un seul d20 sous une Sauvegarde**. Ce que le moteur en
      aurait fait : `rollFromConfig` intercepte `2d20` avant toute logique et
      lance une réserve de deux d20 à la Modiphius ; `d100-low`, lui, lance un
      d100 quoi que dise `defaultDice`.

      Aucun des deux ne plante. Ils rendent des réussites plausibles et fausses —
      *un jet résolu à l'envers ne se voit jamais en séance.* C'est exactement ce
      qu'une revue doit attraper.
    */
    const des = driver.dice?.defaultDice ?? '';
    const faces = /\d*d(\d+)/i.exec(des)?.[1];

    if (driver.dice?.engine === '2d20' && /^1?d/i.test(des.trim())) {
        erreur(
            'dice.engine',
            `« 2d20 » désigne la FAMILLE Modiphius — Dune, Star Trek, Conan —, où l'on lance ` +
            `plusieurs d20 et où l'on compte les réussites. Ce pilote ne lance qu'un dé (« ${des} ») : ` +
            'le pupitre ignorerait sa logique et lancerait une réserve de deux d20. ' +
            'Un jeu qui jette un seul d20 prend « standard ».',
        );
    }

    if ((driver.dice?.logic === 'd100-low' || driver.dice?.logic === 'd100-high') && faces && faces !== '100') {
        erreur(
            'dice.logic',
            `« ${driver.dice.logic} » lance un d100, quoi que dise « defaultDice » (« ${des} » ici). ` +
            'Ces deux logiques ne valent que pour les systèmes en pourcentage. Pour un seul dé ' +
            'sous une valeur de la fiche, c\'est « count-success » avec « jet.sens » à ' +
            '« sous-ou-egal ».',
        );
    }

    // ---- La fiche, socle de tout le reste -----------------------------------
    if (sections.length === 0) {
        avertir(
            'template.sections',
            "La fiche de personnage n'a aucune section : tout identifiant du pilote qui la vise " +
            'restera introuvable.',
        );
    }
    for (const section of sections) {
        if ((section.fields ?? []).length === 0) {
            avertir(`template.sections[${section.id}]`, 'Section sans aucun champ.');
        }
        for (const champ of section.fields ?? []) {
            /*
              Relevé le 2026-08-12 : le modèle a rendu `type: "string"`, qui
              n'existe pas. Le rendu d'un type inconnu retombe sur le cas par
              défaut du composant de fiche — un champ qui ne se saisit pas,
              ou qui se saisit mal, sans que rien ne l'annonce.
            */
            if (!TYPES_DE_CHAMP.includes(champ.type)) {
                erreur(
                    `template.sections[${section.id}].fields[${champ.id}].type`,
                    `« ${champ.type} » n'est pas un type de champ connu (${TYPES_DE_CHAMP.join(', ')}).`,
                );
            }
            // Le nom d'un Vécu (Nephilim) : écrit dans un autre champ, de la même section.
            if (champ.libelleSur !== undefined && !(section.fields ?? []).some(f => f.id === champ.libelleSur)) {
                erreur(
                    `template.sections[${section.id}].fields[${champ.id}].libelleSur`,
                    `« ${champ.label} » prend son nom sur « ${champ.libelleSur} », qui n'est pas un champ de la même section : `
                    + 'le menu du jet ne le proposerait jamais.',
                );
            }
            // Un plafond lu sur un autre champ (la Stase au Ka dominant) : ce champ doit exister.
            if (champ.maxSur !== undefined && !tousLesChamps.has(champ.maxSur)) {
                avertir(
                    `template.sections[${section.id}].fields[${champ.id}].maxSur`,
                    `« ${champ.label} » prend son plafond sur « ${champ.maxSur} », absent de la fiche : il ne sera pas borné.`,
                );
            }
            // Un menu qui remplit d'autres champs (Arkeos, 18/12 : l'Archétype pose les Traits, p. 7).
            if (champ.remplit !== undefined) {
                const ou = `template.sections[${section.id}].fields[${champ.id}].remplit`;
                if (champ.type !== 'select') {
                    avertir(ou, `« ${champ.label} » remplit d'autres champs, mais seul un menu le fait : ce sera ignoré.`);
                } else {
                    for (const [option, posees] of Object.entries(champ.remplit ?? {})) {
                        if (!(champ.options ?? []).includes(option)) {
                            avertir(ou, `« ${champ.label} » remplit des champs pour « ${option} », qui n'est pas l'une de ses options : jamais choisi.`);
                        }
                        for (const cible of Object.keys(posees ?? {})) {
                            if (!tousLesChamps.has(cible)) erreur(ou, `« ${champ.label} » (${option}) remplit « ${cible} », absent de la fiche.`);
                        }
                    }
                }
            }
            // Un nom du référentiel qui remplit sa ligne (Warhammer, 01/01/2027 : un Sort pose son NI, sa portée…).
            if (champ.referentielRemplit !== undefined) {
                const ou = `template.sections[${section.id}].fields[${champ.id}].referentielRemplit`;
                if (champ.type !== 'text' || !champ.referentiel) {
                    avertir(ou, `« ${champ.label} » remplit d'autres champs depuis une liste du jeu, mais n'est pas un champ texte relié à une liste (« referentiel ») : ce sera ignoré.`);
                }
                for (const cible of Object.keys(champ.referentielRemplit ?? {})) {
                    if (!tousLesChamps.has(cible)) erreur(ou, `« ${champ.label} » remplit « ${cible} », absent de la fiche.`);
                }
            }
            // Les bornes demandées par le pilote (Rêve de Dragon, 09/12) : deux nombres dans l'ordre, sur un champ nombre.
            if (champ.bornes !== undefined) {
                const ou = `template.sections[${section.id}].fields[${champ.id}].bornes`;
                const { min, max } = champ.bornes ?? {};
                const lisible = (n: unknown) => n === undefined || (typeof n === 'number' && Number.isFinite(n));
                if (champ.type !== 'number') {
                    avertir(ou, `« ${champ.label} » déclare des bornes, mais seul un champ nombre les applique : elles seront ignorées.`);
                } else if (!lisible(min) || !lisible(max) || (min === undefined && max === undefined)) {
                    erreur(ou, `Les bornes de « ${champ.label} » demandent « min » ou « max » en nombres : la saisie ne serait pas bornée.`);
                } else if (min !== undefined && max !== undefined && min > max) {
                    erreur(ou, `Les bornes de « ${champ.label} » sont inversées (${min} > ${max}) : la saisie ne serait pas bornée.`);
                } else if (typeof champ.defaultValue === 'number'
                    && ((min !== undefined && champ.defaultValue < min) || (max !== undefined && champ.defaultValue > max))) {
                    avertir(ou, `La valeur de départ de « ${champ.label} » (${champ.defaultValue}) sort de ses bornes : la fiche naîtrait en alerte.`);
                }
            }
            // L'icône d'une notion de jeu (registre § 322) : un nom du § 9 du contrat des thèmes.
            if (champ.icone !== undefined && !iconeValide(champ.icone)) {
                avertir(
                    `template.sections[${section.id}].fields[${champ.id}].icone`,
                    `« ${champ.label} » déclare l'icône « ${String(champ.icone)} », absente du § 9 du contrat des thèmes : `
                    + 'aucune icône ne s’affichera. Noms possibles : ' + NOMS_D_ICONES.map(i => i.nom).join(', ') + '.',
                );
            }
        }
    }

    // ---- Les jauges suivies en combat ---------------------------------------
    (driver.combat?.statsToTrack ?? []).forEach((stat, i) => {
        if (!tousLesChamps.has(stat.fieldId)) {
            erreur(
                `combat.statsToTrack[${i}].fieldId`,
                `« ${stat.fieldId} » (${stat.label}) n'est un champ d'aucune section de la fiche : ` +
                'la jauge affichera zéro en séance, sans rien signaler.',
            );
        }
    });

    /*
      **Les dés d'usure** (Cthulhu Hack, 2026-09-30) : le champ doit exister —
      c'est lui qui porte le dé courant —, et le plafond doit être un cran de
      l'échelle. Un « d7 » ne descendrait nulle part.
    */
    (driver.desDUsure ?? []).forEach((de, i) => {
        if (!tousLesChamps.has(de.fieldId)) {
            erreur(
                `desDUsure[${i}].fieldId`,
                `« ${de.fieldId} » (${de.label}) n'est un champ d'aucune section de la fiche : ` +
                'le dé de cette ressource n\'aurait nulle part où s\'inscrire.',
            );
        }
        if (de.plafond !== undefined && !(ECHELLE_D_USURE as readonly number[]).includes(de.plafond)) {
            erreur(
                `desDUsure[${i}].plafond`,
                `« d${de.plafond} » n'est pas un cran de l'échelle d'usure (${ECHELLE_D_USURE.map(f => `d${f}`).join(', ')}).`,
            );
        }
        // Le Matériel : son nom se lit sur la fiche ; un champ absent laisse l'emplacement muet.
        if (de.nomSur && !tousLesChamps.has(de.nomSur)) {
            avertir(`desDUsure[${i}].nomSur`, `« ${de.label} » lit son nom dans « ${de.nomSur} », absent de la fiche : l'emplacement ne se proposera jamais.`);
        }
        // La Folie passagère, le Choc : chaque bouton nomme une table de Table-OS.
        (de.auDeclin ?? []).forEach((suite, j) => {
            if (!suite.label?.trim() || !suite.table?.univers?.trim() || !suite.table?.table?.trim()) {
                erreur(`desDUsure[${i}].auDeclin[${j}]`, `La suite du déclin de « ${de.label} » doit nommer un bouton et une table (univers et table de Table-OS).`);
            }
        });
    });

    // Le Hors Jeu (Cthulhu Hack) : une table à tirer, et une récupération écrite en dés.
    const horsJeu = driver.combat?.horsJeu;
    if (horsJeu) {
        const tableValide = (t: { univers?: string; table?: string } | undefined) => !!t?.univers?.trim() && !!t?.table?.trim();
        if (horsJeu.tables?.length) {
            horsJeu.tables.forEach((t, i) => {
                if (!t.label?.trim() || !tableValide(t.table)) erreur(`combat.horsJeu.tables[${i}]`, 'Chaque table au choix porte un nom et une table de Table-OS (univers et table).');
            });
        } else if (!tableValide(horsJeu.table)) {
            erreur('combat.horsJeu.table', 'Le Hors Jeu doit nommer sa table (univers et table de Table-OS), ou des tables au choix.');
        }
        if ((horsJeu.desAuChoix ?? []).some(f => !(ECHELLE_D_USURE as readonly number[]).includes(f) && f !== 20)) {
            erreur('combat.horsJeu.desAuChoix', 'Les dés au choix sont des dés ordinaires (D4, D6, D8, D10, D12, D20).');
        }
        if (horsJeu.noterDans && !tousLesChamps.has(horsJeu.noterDans)) {
            avertir('combat.horsJeu.noterDans', `Les résultats se notent dans « ${horsJeu.noterDans} », absent de la fiche : ils ne se garderont pas.`);
        }
        if (horsJeu.recuperation !== undefined && !/^\s*\d*d\d+\s*$/i.test(horsJeu.recuperation)) {
            erreur('combat.horsJeu.recuperation', `La récupération « ${horsJeu.recuperation} » doit s'écrire en dés (« 1d4 »).`);
        }
    }

    // La protection de Blade Runner : un niveau lu sur la fiche, des dés en nombre entier.
    const protection = driver.combat?.protection;
    if (protection) {
        if (!tousLesChamps.has(protection.champ)) {
            erreur('combat.protection.champ', `Le niveau de protection se lit dans « ${protection.champ} », absent de la fiche : le bouton ne paraîtrait jamais.`);
        }
        if (protection.des !== undefined && !(Number.isInteger(protection.des) && protection.des > 0)) {
            erreur('combat.protection.des', 'La protection lance un nombre entier positif de dés.');
        }
        if (protection.nomSur && !tousLesChamps.has(protection.nomSur)) {
            avertir('combat.protection.nomSur', `Le nom de la protection se lit dans « ${protection.nomSur} », absent de la fiche.`);
        }
    }
    (driver.jet?.brise ?? []).forEach((b, i) => {
        if (b.noterDans && !tousLesChamps.has(b.noterDans)) {
            avertir(`jet.brise[${i}].noterDans`, `« ${b.label} » note son effet dans « ${b.noterDans} », absent de la fiche.`);
        }
    });

    (driver.ui_config?.gauges ?? []).forEach((jauge, i) => {
        if (!tousLesChamps.has(jauge.fieldId)) {
            erreur(
                `ui_config.gauges[${i}].fieldId`,
                `« ${jauge.fieldId} » (${jauge.label}) n'est un champ d'aucune section de la fiche.`,
            );
        }
    });

    // ---- Ce qui a été recopié de l'exemple ----------------------------------
    /*
      **L'exemple est le seul modèle que le modèle ait sous les yeux, et il le
      copie.** Dérivée d'Alien le 2026-08-12, la Forge a rendu « Dune :
      Aventures dans l'Imperium » et `#d97706` — l'exemple d'identité au
      caractère près, sur un corpus qui ne mentionne Dune nulle part. Le
      décodage glouton y est pour beaucoup : la continuation la plus probable
      d'un champ `name`, c'est le nom qu'on vient de montrer.

      L'exemple d'identité a été rendu muet depuis. Ce contrôle veille sur tous
      les autres, dont les valeurs restent concrètes à dessein.

      **Le nom et la description seulement, et pas la couleur.** La première
      version surveillait aussi `themeColor` — et condamnait aussitôt l'étalon,
      dont le `#d97706` figure légitimement dans l'exemple des jauges, puisque
      c'est de lui qu'il a été tiré. Sept caractères hexadécimaux se
      rencontrent ; une phrase entière, non. On ne surveille que ce qui ne peut
      pas coïncider par hasard.
    */
    const emprunts: [string, string | undefined][] = [
        ['name', driver.name],
        ['description', driver.description],
    ];
    for (const [ou, valeur] of emprunts) {
        if (valeur && valeur.length > 8 && TEXTE_DES_EXEMPLES.includes(valeur)) {
            erreur(ou, `« ${valeur} » est recopié mot pour mot d'un exemple de l'invite : ` +
                'cette valeur ne vient pas des fiches.');
        }
    }

    // ---- Le jet -------------------------------------------------------------

    /*
      **Un pilote forgé sans jet — relevé le 2026-12-09 sur Maléfices.**

      Le groupe `jet` de la Forge avait échoué (Ollama : « token repeat limit »),
      et le pilote est sorti sans `dice` ni `jet`. La revue n'en disait rien :
      chaque contrôle du jet commence par `driver.jet?.`, et une absence ne
      déclenche aucun d'eux. Le pupitre retombait sur un jet générique — *un
      pilote qui ne sait pas lancer un dé passait la revue avec un seul
      avertissement, sur la santé.* Ne vise que les pilotes rattachés à un
      corpus — ceux que la Forge fabrique : un fragment de pilote, ou un pilote
      d'essai, n'a pas à porter son jet.
    */
    if (!driver.jet && driver.corpusId) {
        if (!driver.dice) {
            erreur(
                'jet',
                "Ce pilote n'a ni « dice » ni « jet » : le pupitre et la fiche ne savent pas lancer le jet du jeu. "
                + 'Souvent, le groupe « jet » de la Forge a échoué — son motif est dans le compte rendu de la Forge.',
            );
        } else {
            avertir(
                'jet',
                "Ce pilote n'a pas de « jet » : la fiche ne sait pas composer le seuil ni lire les degrés, "
                + 'seul le pupitre lance « dice ».',
            );
        }
    }

    /*
      **Une cible calculée et un compte de réussites ne cohabitent pas.**

      Les deux portent le mot « difficulté » et n'ont aucun rapport : `cible`
      déplace la colonne d'une table et change le pourcentage, `difficulte`
      compte des réussites à atteindre — un héritage de Dune. Un pilote qui
      déclare les deux fait s'afficher **deux réglages nommés « difficulté »
      côte à côte** dans le panneau de jet.

      *Constaté sur une capture d'écran de David le 2026-08-23*, sur le pilote de
      Rêves de Dragons qu'il venait de redériver. Le moteur ignore désormais le
      compte quand une cible décide, et le panneau ne l'affiche plus — mais le
      champ reste dans le pilote, et **un champ mort qu'on laisse finit par être
      rempli**. On demande donc son retrait.

      Avertissement et non erreur : le pilote fonctionne, il est seulement
      encombré. *On ne refuse pas un pilote jouable pour un champ inerte.*
    */
    /*
      **Un seuil composé de valeurs qui ne sont pas des nombres.**

      *Le défaut vu à l'écran par David le 2026-08-29*, sur Blade Runner : le
      pilote déclarait un `seuil` — donc une addition — alors qu'un attribut y
      vaut `"B (D10)"`. Le panneau annonçait « agilite est absent de la fiche »
      sur un champ parfaitement rempli, et le bouton restait gris sans que rien
      n'explique pourquoi.

      On ne peut pas le détecter ici sans la fiche d'un personnage. Ce qu'on
      **peut** dire, c'est qu'un pilote de la famille Year Zero à dés échelonnés
      n'a rien à faire d'un seuil : ces jeux ne composent aucune valeur à
      atteindre, ils comptent les six. *Déclarer les deux, c'est déclarer deux
      mécaniques dont une seule s'appliquera.*
    */
    /*
      **Le panneau de fiche et le pupitre lisent DEUX champs différents.**

      *La question de David, le 2026-08-29 : « qui d'autre lance ce jet ? »* Le
      panneau lit `jet.desEchelonnes` ; Dice-OS et la tablette ne connaissent que
      `dice.engine`. Un pilote qui déclare l'un sans l'autre marche depuis la
      fiche d'un personnage et rend une poignée de d6 depuis le pupitre — *des
      réussites plausibles, et le dé à douze faces du personnage nulle part.*

      ⚠️ **Ce n'est plus vrai depuis le 2026-09-30**, et le contrôle criait à
      tort (relevé le 2026-10-13 sur Blade Runner, en évaluant les onze
      pilotes) : `DiceBoard` passe en dés échelonnés dès que `jet.desEchelonnes`
      existe, et `RemoteDicePad` les lance de même. Le jet est juste quel que
      soit le moteur. Il ne reste qu'une trace : la tablette affiche l'aide du
      Year Zero à réserve quand le moteur vaut `yze`. D'où un avertissement,
      qui dit le nom exact, et plus une erreur. *Un contrôle qui crie à tort
      apprend à ne plus être lu.*
    */
    if (driver.jet?.desEchelonnes && driver.dice && driver.dice.engine !== 'yze-echelonne') {
        avertir(
            'dice.engine',
            `Ce pilote lance des dés échelonnés, et son moteur se nomme « ${driver.dice.engine ?? 'absent'} ». `
            + 'Le jet reste juste — Dice-OS et la tablette suivent « jet.desEchelonnes » — mais la '
            + 'tablette affichera l\'aide d\'un autre moteur. Le nom exact est « yze-echelonne ».',
        );
    }

    if (driver.jet?.desEchelonnes && (driver.jet?.seuil?.length || driver.jet?.cible)) {
        avertir(
            'jet.seuil',
            'Ce pilote lance des dés échelonnés ET compose un seuil. Un jeu à dés échelonnés ' +
            'ne compose aucune valeur à atteindre : il compte les six. Retirer « jet.seuil » ' +
            '(et « jet.cible ») évite un calcul mort à côté de celui qui compte.',
        );
    }

    if (driver.jet?.cible && driver.jet?.difficulte) {
        avertir(
            'jet.difficulte',
            'Ce pilote déclare une cible calculée ET un compte de réussites. Les deux se nomment ' +
            '« difficulté » et n’ont aucun rapport : la cible décide, le compte est ignoré. ' +
            'Retirer « jet.difficulte » évite un réglage mort à côté de celui qui compte.',
        );
    }

    /*
      **Un compte de réussites que la réserve ne peut pas produire.**

      *Le défaut de Symbaroum, trouvé le 2026-10-21 en écrivant sa page du
      manuel : chaque test réussissait, un 20 compris.* La Forge avait rangé le
      modificateur du livre dans `jet.difficulte` — qui compte des réussites à
      atteindre — sur un jeu qui lance **un seul** d20 sous un seuil. Un dé ne
      donne qu'une réussite : à zéro, tout réussit ; à deux, tout échoue. Le
      pilote se chargeait, le panneau affichait son curseur, et le verdict était
      faux sans qu'un écran le dise. Crimes, audité le 2026-10-19, en est l'autre
      visage : un seuil par dé de 9 rangé là, sur une réserve plafonnée à zéro
      dé — neuf réussites exigées de rien.

      Le plafond se lit sur `reserve.max` ; un dé critique compte double. Torg,
      NOC et les cibles calculées n'y entrent pas : ils comparent un total ou un
      pourcentage, ils ne comptent pas de réussites. *Erreur et non avertissement :
      ce pilote est jouable, et c'est bien le problème — il rend des verdicts.*
    */
    const jetCompte = driver.jet;
    const reserveDuJet = jetCompte?.reserve;
    /*
      **Un dé à une face** (Arkeos, 17/12/2026) : le pilote forgé déclarait `faces: 1` pour une
      mise sans dé. Un tel dé rend toujours 1 : le jet a l'air d'un jet, et son verdict est écrit
      d'avance. Aucun jeu n'en lance ; celui qui ne lance rien n'a pas de réserve.
    */
    if (reserveDuJet && typeof reserveDuJet.faces === 'number' && reserveDuJet.faces < 2) {
        erreur('jet.reserve.faces', `La réserve lance des dés à ${reserveDuJet.faces} face : ils rendent toujours le même nombre, et le verdict est écrit d'avance. Un jeu sans dé pour agir n'a pas de réserve.`);
    }
    if (jetCompte && reserveDuJet && !reserveDuJet.sansPlafond && !jetCompte.desEchelonnes && !jetCompte.tableDeBonus && !jetCompte.destin && !jetCompte.cible) {
        // La réserve vide elle-même est signalée plus bas, en avertissement.
        const difficulte = jetCompte.difficulte;
        if (difficulte) {
            const plafond = Math.max(0, reserveDuJet.max ?? 0) * (jetCompte.critique ? 2 : 1);
            if (reserveDuJet.max === 1 && (difficulte.min < 1 || difficulte.defaut !== 1 || difficulte.max > plafond)) {
                erreur(
                    'jet.difficulte',
                    `« jet.difficulte » compte des réussites à atteindre, et ce jet ne lance qu'un dé : ` +
                    'à zéro, tous les jets réussissent ; au-delà d\'un, ils échouent tous. Un modificateur ' +
                    'ou une opposition qui déplace le seuil va dans « jet.modificateurDuSeuil ». Retirer « jet.difficulte ».',
                );
            } else if (reserveDuJet.max === 1) {
                avertir(
                    'jet.difficulte',
                    'Ce jet ne lance qu\'un dé et exige toujours une réussite : « jet.difficulte » ne règle ' +
                    'rien, et un réglage inutile finit par être rempli. Le retirer.',
                );
            } else if (difficulte.defaut > plafond) {
                erreur(
                    'jet.difficulte',
                    `La difficulté par défaut exige ${difficulte.defaut} réussites, et la réserve n'en produit ` +
                    `jamais plus de ${plafond} : tous les jets échoueront. « jet.difficulte » compte des ` +
                    'réussites ; la valeur que chaque dé doit atteindre se déclare dans « dice.successThreshold ».',
                );
            } else if (difficulte.max > plafond) {
                avertir(
                    'jet.difficulte',
                    `La difficulté monte jusqu'à ${difficulte.max} réussites, et la réserve n'en produit jamais ` +
                    `plus de ${plafond} : le haut du curseur condamne le jet d'avance.`,
                );
            }
        }
    }

    /*
      **Le seuil que le meneur déplace** (Symbaroum, 2026-10-22) : des bornes en
      nombres, et seulement là où il s'applique — un seuil additionné qu'on jette
      dessous. Ailleurs le moteur l'ignore : un réglage mort, qu'on signale.
    */
    const deplace = driver.jet?.modificateurDuSeuil;
    if (deplace) {
        const { min, max, defaut } = deplace;
        if (![min, max, defaut].every(n => typeof n === 'number' && Number.isFinite(n)) || min > defaut || defaut > max) {
            erreur(
                'jet.modificateurDuSeuil',
                'Le modificateur du seuil demande trois nombres, « min » ≤ « defaut » ≤ « max » — chez ' +
                'Symbaroum, de −5 à +5, défaut 0.',
            );
        }
        if (deplace.avantage && !(typeof deplace.avantage.seuil === 'number' && Number.isFinite(deplace.avantage.seuil))) {
            erreur('jet.modificateurDuSeuil.avantage', 'L’Avantage tactique ajoute un nombre au seuil : +2 chez Symbaroum.');
        }
        if (deplace.opposition && !(typeof deplace.opposition.reference === 'number' && Number.isFinite(deplace.opposition.reference))) {
            erreur('jet.modificateurDuSeuil.opposition', 'L’opposition retire la valeur adverse d’une « reference » : un nombre, 10 chez Symbaroum.');
        }
        const jet = driver.jet!;
        if (jet.sens !== 'sous-ou-egal' || !jet.seuil?.length || jet.cible || jet.desEchelonnes || jet.tableDeBonus || jet.destin) {
            avertir(
                'jet.modificateurDuSeuil',
                'Le modificateur du seuil ne s’applique qu’à un seuil additionné qu’on jette dessous ' +
                '(« sous-ou-egal ») : ici, le moteur l’ignore. Le retirer.',
            );
        }
    }

    if (driver.jet?.sens && !SENS_CONNUS.includes(driver.jet.sens)) {
        erreur(
            'jet.sens',
            `« ${driver.jet.sens} » n'est pas un sens de comparaison : le moteur ne saurait pas ` +
            'si un dé sous le seuil est une réussite ou un échec.',
        );
    }

    /*
      **« Sous un seuil » sans seuil n'a pas de sens — et l'inversion est le
      défaut le plus silencieux qui soit.**

      Dérivé d'Alien le 2026-08-12, le pilote portait `sens: 'sous-ou-egal'`
      avec un `seuil` vide, alors que la fiche dit « réussir exige d'obtenir au
      moins un six ». Tous les jets se seraient résolus à l'envers, sans qu'un
      seul écran ne s'en aperçoive — exactement le défaut du moteur 2d20 relevé
      le 2026-08-10, qui rendait « précisément les réussites qu'il fallait
      rejeter ».

      On ne sait pas lire les règles à la place du meneur ; on sait en revanche
      qu'un « sous-ou-egal » suppose une valeur à comparer, et qu'un jeu à
      réserve de dés n'en a pas.
    */
    /*
      **Une cible calculée EST une valeur à comparer**, même si elle ne se
      compose pas par addition. Sans cette exception, tout pilote en pourcentage
      — Rêves de Dragons le premier — se serait vu reprocher de jeter « sous »
      quelque chose qu'il porte pourtant. *Un contrôle qui se trompe est pire
      qu'un contrôle absent.*
    */
    if (driver.jet && driver.jet.sens === 'sous-ou-egal'
        && (driver.jet.seuil ?? []).length === 0 && !driver.jet.cible) {
        erreur(
            'jet.sens',
            '« sous-ou-egal » compte les dés qui restent SOUS un seuil, mais aucun seuil n\'est ' +
            'composé depuis la fiche. Si le jeu compte les dés qui atteignent une valeur — « chaque ' +
            'six est une réussite » —, c\'est « superieur-ou-egal », et l\'inverse ne se verrait ' +
            'jamais en séance.',
        );
    }

    /*
      **Une mécanique de cible se NOMME, et le nom doit exister.**

      Le pilote vient d'un modèle de langage : il peut écrire « runequest » ou
      « percentile » avec l'aplomb de ce qui existe. Le panneau ne calculerait
      alors aucune cible et afficherait zéro — *un jet qui a l'air d'un jet.*
      C'est une erreur et non un avertissement : sans cible, le pilote n'a plus
      rien à comparer.
    */
    /*
      **La Table des Bonus de Torg** (2026-10-13) : un nom, comme la cible. Elle
      convertit le dé en bonus ajouté au NIVEAU — le seuil additionné — et compare
      le total à la difficulté. Sans l'un ou l'autre, le jet n'a rien à comparer.
    */
    if (driver.jet?.tableDeBonus !== undefined) {
        if (driver.jet.tableDeBonus !== 'torg') {
            erreur('jet.tableDeBonus', `« ${String(driver.jet.tableDeBonus)} » n'est pas une table connue. La seule admise est : torg.`);
        }
        if (!driver.jet.seuil?.length) {
            erreur('jet.seuil', 'La Table des Bonus ajoute son bonus au niveau : le jet doit déclarer les composantes qui le forment (attribut, compétence).');
        }
        if (!driver.jet.difficulte) {
            erreur('jet.difficulte', 'La Table des Bonus compare le total d’action au Niveau de Difficulté : le jet doit déclarer sa difficulté.');
        }
        for (const [cle, quoi] of [['blessures', 'Blessures'], ['possibilites', 'Possibilités']] as const) {
            const champ = driver.jet.torg?.[cle];
            if (champ && !tousLesChamps.has(champ)) {
                avertir(`jet.torg.${cle}`, `Les ${quoi} se lisent dans « ${champ} », absent de la fiche : elles resteront à zéro.`);
            }
        }
        const annulation = driver.jet.torg?.annulation;
        for (const champ of annulation ? [annulation.attribut, annulation.competence] : []) {
            if (!tousLesChamps.has(champ)) {
                avertir('jet.torg.annulation', `Le test d'Annulation lit « ${champ} », absent de la fiche : il partira d'un niveau trop bas.`);
            }
        }
    }

    /*
      **Le jet gardé** (Crimes, C1, 2026-10-22) : Potentiel GARDE Compétence. La
      réserve donne les dés, la compétence le nombre gardé ; le seuil se règle
      par dé. Un seuil additionné ou une difficulté posés à côté seraient des
      réglages morts — c'était le défaut du pilote de Crimes, qui lançait zéro dé.
    */
    const garde = driver.jet?.garde;
    if (garde) {
        if (!garde.competence) {
            erreur('jet.garde.competence', 'Le jet gardé lit sur la fiche combien de dés se gardent : il lui faut une compétence.');
        }
        const nombres = [garde.seuil, garde.competent ?? 1, garde.specialise ?? 2];
        if (!nombres.every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0)) {
            erreur('jet.garde', 'Le seuil par dé et ce qu’en retirent compétence et spécialisation sont des nombres : 9, 1 et 2 chez Crimes.');
        }
        if (!driver.jet?.reserve?.composantes?.length) {
            erreur('jet.reserve.composantes', 'Le jet gardé lance autant de dés que le Potentiel : la réserve doit le lire sur la fiche.');
        }
        if (driver.jet?.seuil?.length || driver.jet?.difficulte) {
            avertir('jet.garde', 'Le jet gardé ne compose pas de seuil et ne compte pas de réussites contre une difficulté : retirer « jet.seuil » et « jet.difficulte ».');
        }
        // C6 : une table d'armes se nomme, comme la Table des Bonus ; le nom doit exister.
        if (garde.armes !== undefined && garde.armes !== 'crimes') {
            erreur('jet.garde.armes', `« ${String(garde.armes)} » n'est pas une table d'armes connue. La seule admise est : crimes.`);
        }
        // C2 et C3 : les marques et le compteur de dépassement sont des champs de la fiche.
        for (const [potentiel, marques] of Object.entries(garde.atteintes?.parPotentiel ?? {})) {
            const absents = [potentiel, marques.fatigue, marques.epuisement, marques.blessures].filter(c => !tousLesChamps.has(c));
            if (absents.length) {
                avertir('jet.garde.atteintes', `${potentiel} : ${absents.map(c => `« ${c} »`).join(', ')} absent${absents.length > 1 ? 's' : ''} de la fiche — ses marques ne compteront pas.`);
            }
        }
        if (garde.atteintes?.incapacite && !garde.atteintes.parPotentiel[garde.atteintes.incapacite]) {
            avertir('jet.garde.atteintes.incapacite', `« ${garde.atteintes.incapacite} » n'a pas de marques déclarées : l'incapacité ne se dira jamais.`);
        }
        if (garde.depassement) {
            if (!tousLesChamps.has(garde.depassement.champ)) {
                avertir('jet.garde.depassement', `Le dépassement se compte dans « ${garde.depassement.champ} », absent de la fiche : il resterait permis à chaque jet.`);
            }
            if (!garde.atteintes) {
                avertir('jet.garde.depassement', 'Le dépassement coûte une fatigue par réussite : sans « atteintes », il ne pourrait pas la noter.');
            }
        }
        for (const [competence, prefixe] of Object.entries(garde.specialisations?.parCompetence ?? {})) {
            if (!tousLesChamps.has(competence)) {
                avertir('jet.garde.specialisations', `« ${competence} » n'est pas un champ de la fiche : ses spécialisations ne seront jamais proposées.`);
            } else if (![...tousLesChamps].some(id => id.startsWith(prefixe))) {
                avertir('jet.garde.specialisations', `Aucune case de la fiche ne commence par « ${prefixe} » : la compétence « ${competence} » n'offrira aucune spécialisation.`);
            }
        }
        /*
          Les champs que lisent les circonstances, les compétences hermétiques, la
          psychologie, les munitions, les contacts, la fortune et la création
          (Crimes C0.1 à C8, 2026-10-23) : un champ absent ne casse rien, il se tait.
        */
        const lus: [string, string | undefined][] = [
            ['jet.garde.circonstances.angoisse', garde.circonstances?.angoisse],
            ...(garde.hermetiques ?? []).map(c => ['jet.garde.hermetiques', c] as [string, string]),
            ...Object.entries(garde.psychologie ?? {}).flatMap(([cle, v]) => (typeof v === 'string'
                ? [[`jet.garde.psychologie.${cle}`, v]] : [['jet.garde.psychologie.innocence', v.score], ['jet.garde.psychologie.innocence', v.seuil]]) as [string, string][]),
            ['jet.garde.munitions', garde.munitions],
            ...(garde.contacts ?? []).flatMap(c => [c.nom, c.loyaute, c.appels, c.influence].map(v => ['jet.garde.contacts', v] as [string, string | undefined])),
            ['jet.garde.fortune', garde.fortune?.niveau], ['jet.garde.fortune', garde.fortune?.jauge],
            ...(garde.creation?.potentiels ?? []).map(p => ['jet.garde.creation.potentiels', p] as [string, string]),
            ...Object.values(garde.creation?.temperament ?? {}).map(v => ['jet.garde.creation.temperament', v] as [string, string]),
            ['jet.garde.creation.age', garde.creation?.age], ['jet.garde.creation.developpement', garde.creation?.developpement],
        ];
        for (const [chemin, champ] of lus) {
            if (champ && !tousLesChamps.has(champ)) avertir(chemin, `« ${champ} » n'est pas un champ de la fiche : ce qu'il porte ne se lira pas.`);
        }
    }

    /*
      **Les styles d'enquêteur** (Crimes, C5, 2026-10-22) : deux champs de fiche
      chacun, le niveau et les points. Un champ absent : un style qui ne
      gagnerait jamais rien, ou n'ouvrirait aucun indice.
    */
    (driver.enquete?.styles ?? []).forEach((style, i) => {
        const absents = [style.niveau, style.points].filter(c => !tousLesChamps.has(c));
        if (absents.length) {
            avertir(`enquete.styles[${i}]`, `${style.label} : ${absents.map(c => `« ${c} »`).join(' et ')} absent${absents.length > 1 ? 's' : ''} de la fiche — ses points d'enquête ne se compteront pas.`);
        }
    });

    /*
      **Provoquer le destin** (NOC, 2026-10-13) : le Fiel est une réserve de table,
      les jauges de péril et les réserves du Héros des champs de sa fiche. Un nom
      qui ne désigne rien ferait un jet qui a l'air juste — sans Fiel, sans malus.
    */
    const destin = driver.jet?.destin;
    if (destin) {
        if (destin.singularite && !tousLesChamps.has(destin.singularite)) erreur('jet.destin.singularite', `Le bénéficiaire de Singularité n'a pas de champ « ${destin.singularite} » sur sa fiche.`);
        if (destin.desSurDixAuChoix && driver.dice?.engine === 'pool_explode') erreur('dice.engine', 'Les 10 sont au choix : utilisez pool, sinon le pupitre lance les dés supplémentaires avant le choix.');
        if (destin.fiel && !ressources.has(destin.fiel)) {
            erreur('jet.destin.fiel', `Les 1 doivent verser dans « ${destin.fiel} », qui n'est pas une réserve de table du jeu.`);
        }
        if (!driver.jet?.seuil?.length || !driver.jet?.reserve?.composantes?.length) {
            erreur('jet.destin', 'Provoquer le destin demande un niveau (« seuil » : le Talent) et un plafond de dés (« reserve.composantes » : le Domaine).');
        }
        const composantes = new Set([...(driver.jet?.seuil ?? []), ...(driver.jet?.reserve?.composantes ?? [])].map(c => c.id));
        (destin.peril ?? []).forEach((jauge, i) => {
            if (!tousLesChamps.has(jauge.champ)) {
                avertir(`jet.destin.peril[${i}].champ`, `La jauge de péril « ${jauge.label} » vise le champ « ${jauge.champ} », absent de la fiche : ses malus ne s'appliqueront jamais.`);
            }
            // Le Bouleversement administratif : un malus réservé aux jets du Domaine Statut.
            jauge.seuils.forEach((s, j) => {
                if (s.seulementSi && !composantes.has(s.seulementSi.composante)) {
                    erreur(`jet.destin.peril[${i}].seuils[${j}].seulementSi`, `« ${s.label} » ne vaut que pour la composante « ${s.seulementSi.composante} », que le jet ne déclare pas : il ne s'appliquera jamais.`);
                }
            });
        });
    }
    (driver.jet?.reservesDuPersonnage ?? []).forEach((reserve, i) => {
        if (reserve.parPointSelon && (!tousLesChamps.has(reserve.parPointSelon.champ) || !Number.isInteger(reserve.parPointSelon.aPartirDe) || reserve.parPointSelon.aPartirDe < 1)) {
            erreur(`jet.reservesDuPersonnage[${i}].parPointSelon`, 'Le rendement variable demande un Talent existant et un seuil entier positif.');
        }
        for (const stock of reserve.stocks ?? []) {
            if (!tousLesChamps.has(stock.champ)) {
                avertir(`jet.reservesDuPersonnage[${i}]`, `La réserve « ${reserve.label} » se lit dans « ${stock.champ} », absent de la fiche : elle restera à zéro.`);
            }
        }
        // Des degrés ajoutés à une cible que le jeu ne calcule pas : ils ne compteraient pour rien.
        if (reserve.effet === 'degres' && !driver.jet?.cible) {
            erreur(`jet.reservesDuPersonnage[${i}].effet`, `« ${reserve.label} » ajoute des degrés à la cible, mais le jet n'en calcule pas (« jet.cible ») : ils ne compteraient pour rien.`);
        }
        for (const section of reserve.si?.sections ?? []) {
            if (!idsDeSections.has(section)) avertir(`jet.reservesDuPersonnage[${i}].si.sections`, `« ${reserve.label} » ne sert qu'aux jets de la section « ${section} », absente de la fiche : elle ne sera jamais proposée.`);
        }
        for (const champ of reserve.si?.champs ?? []) {
            if (!tousLesChamps.has(champ)) avertir(`jet.reservesDuPersonnage[${i}].si.champs`, `« ${reserve.label} » ne sert qu'aux jets du champ « ${champ} », absent de la fiche : elle ne sera jamais proposée.`);
        }
    });

    /*
      **Forcer le jet** (Year Zero, 2026-10-14). Il relance une réserve ou des dés
      échelonnés, rien d'autre ; le Stress monté vit dans la seconde réserve ; les
      champs nommés doivent exister — sinon le forçage écrit dans le vide, ou une
      condition (« réplicant ») ne s'applique jamais.
    */
    const forcer = driver.jet?.forcer;
    if (forcer) {
        if (!driver.jet?.reserve && !driver.jet?.desEchelonnes) {
            erreur('jet.forcer', 'Forcer relance une réserve de dés ou des dés échelonnés : le jet ne déclare ni « reserve » ni « desEchelonnes ».');
        }
        if (forcer.garde !== 'reussites' && forcer.garde !== 'reussites-et-uns') {
            erreur('jet.forcer.garde', `« ${String(forcer.garde)} » n'est pas admis. Les seuls sont : reussites, reussites-et-uns.`);
        }
        if ((forcer.monteeDeLaSeconde || forcer.bloqueParLaSeconde) && !driver.jet?.reserve?.secondaire?.composantes?.length) {
            erreur('jet.forcer', 'Le forçage monte ou lit la seconde réserve (le Stress), mais « reserve.secondaire.composantes » ne dit pas où la lire.');
        }
        const composantes = new Set([
            ...(driver.jet?.reserve?.composantes ?? []), ...(driver.jet?.desEchelonnes?.composantes ?? []),
            ...(driver.jet?.seuil ?? []), ...(driver.jet?.reserve?.secondaire?.composantes ?? []),
        ].map(c => c.id));
        const conditions = [
            ...(forcer.foisSi ?? []).map((f, i) => [`jet.forcer.foisSi[${i}]`, f.si] as const),
            ...(forcer.interdit ?? []).map((f, i) => [`jet.forcer.interdit[${i}]`, f.si] as const),
            ...(forcer.prixDesUns?.si ?? []).map((f, i) => [`jet.forcer.prixDesUns.si[${i}]`, f.si] as const),
        ];
        for (const [chemin, si] of conditions) {
            if (si.champ && !tousLesChamps.has(si.champ)) {
                avertir(chemin, `La condition lit « ${si.champ} », absent de la fiche : elle ne s'appliquera jamais.`);
            }
            if (si.composante && !composantes.has(si.composante)) {
                avertir(chemin, `La condition lit la composante « ${si.composante} », que le jet ne déclare pas : elle ne s'appliquera jamais.`);
            }
        }
        for (const champ of [forcer.prixDesUns?.champ, ...(forcer.prixDesUns?.si ?? []).map(r => r.champ)]) {
            if (champ && !tousLesChamps.has(champ)) {
                erreur('jet.forcer.prixDesUns', `Le forçage se paie sur « ${champ} », absent de la fiche : il ne coûterait rien.`);
            }
        }
    }
    /*
      **La spécialisation** (2d20, 2026-10-14) : elle borne le critique par la
      valeur d'une composante du SEUIL. Une composante qui n'y est pas ne borne
      rien, et la case cochée ne changerait aucun dé.
    */
    // Maléfices (2026-12-09) : les lames et les points de Destin se lisent sur la fiche.
    const malefices = driver.jet?.malefices;
    if (malefices) {
        (malefices.lames ?? []).forEach((champ, i) => {
            if (!tousLesChamps.has(champ)) avertir(`jet.malefices.lames[${i}]`, `« ${champ} » n'est pas un champ de la fiche : la Chance et la Mort n'y seront jamais lues.`);
        });
        if (malefices.destin && !tousLesChamps.has(malefices.destin)) {
            avertir('jet.malefices.destin', `« ${malefices.destin} » n'est pas un champ de la fiche : la relance par un point de Destin ne s'offrira pas.`);
        }
        if (driver.jet?.sens !== 'sous-ou-egal') erreur('jet.malefices', 'Le jet de Maléfices se lance sous le seuil : « jet.sens » doit valoir « sous-ou-egal ».');
        // Pilote 2.1.0 : la baisse des Aptitudes physiques par la Constitution (p. 230) demande les deux champs.
        for (const cle of ['constitution', 'aptitudesPhysiques'] as const) {
            const champ = malefices[cle];
            if (champ && !tousLesChamps.has(champ)) {
                avertir(`jet.malefices.${cle}`, `« ${champ} » n'est pas un champ de la fiche : les Aptitudes physiques ne baisseront jamais avec la Constitution.`);
            }
        }
        if (!!malefices.constitution !== !!malefices.aptitudesPhysiques) {
            avertir('jet.malefices', 'La baisse des Aptitudes physiques demande les deux champs, « constitution » et « aptitudesPhysiques » : un seul ne fait rien.');
        }
        // Pilote 2.2.0 (M5 à M8, 09/12) : la confrontation, le Grand Art et l'attaque au contact lisent ces champs.
        const usages = {
            spiritualite: 'la confrontation sous la Spiritualité ne lira rien',
            rationalite: 'la confrontation sous la Rationalité ne lira rien',
            lameSecrete: 'la lame cachée ne comptera pas parmi les lames du Destin',
            fluide: 'le Grand Art partira d’un Fluide nul',
            mpmb: 'le Grand Art ignorera le modificateur de magie blanche',
            mpmn: 'le Grand Art ignorera le modificateur de magie noire',
            habilete: 'l’attaque au contact ne s’offrira pas',
        } as const;
        for (const cle of Object.keys(usages) as (keyof typeof usages)[]) {
            const champ = malefices[cle];
            if (champ && !tousLesChamps.has(champ)) avertir(`jet.malefices.${cle}`, `« ${champ} » n'est pas un champ de la fiche : ${usages[cle]}.`);
        }
        if (malefices.habilete && !malefices.aptitudesPhysiques) {
            avertir('jet.malefices.habilete', 'L’attaque au contact fait la moyenne des Aptitudes physiques et de l’Habileté : « aptitudesPhysiques » manque.');
        }
    }
    const specialisation = driver.jet?.specialisation;
    if (specialisation && !(driver.jet?.seuil ?? []).some(c => c.id === specialisation.composante)) {
        erreur('jet.specialisation.composante', `La spécialisation lit la composante « ${specialisation.composante} », qui n'est pas dans « jet.seuil » : la case ne changerait aucun dé.`);
    }
    if (driver.jet?.cthulhuHack) {
        const ch=driver.jet.cthulhuHack;
        for(const champ of [ch.pv,ch.fortune,...ch.physique,...ch.personnalite,...ch.armures.flatMap(a=>[a.de,a.nom,a.protection])]) {
            if(!tousLesChamps.has(champ)) erreur('jet.cthulhuHack',`Le suivi Cthulhu Hack lit « ${champ} », absent de la fiche.`);
        }
        if(ch.physique.length!==3||ch.personnalite.length!==3||new Set([...ch.physique,...ch.personnalite]).size!==6) erreur('jet.cthulhuHack','Déclarer les trois Sauvegardes physiques et les trois de personnalité, sans doublon.');
        if(driver.jet.sens!=='sous-ou-egal'||facesLancees(driver)!==20) erreur('jet.cthulhuHack','Le suivi Cthulhu Hack exige une Sauvegarde au D20 sous le seuil.');
    }
    // Blade Runner (B3–B7, 2026-10-24) : le suivi des blessures lit ces champs, et lance des dés échelonnés.
    if (driver.jet?.bladeRunner) {
        const br = driver.jet.bladeRunner;
        for (const champ of [...br.endurance, ...br.assistanceMedicale, ...br.manipulation, br.sante, br.santeMax, br.sangFroid, br.sangFroidMax,
            ...[br.blessures, br.souvenirCle, br.objetFetiche].filter((c): c is string => !!c)]) {
            if (!tousLesChamps.has(champ)) erreur('jet.bladeRunner', `Le suivi Blade Runner lit « ${champ} », absent de la fiche.`);
        }
        if (!driver.jet.desEchelonnes) erreur('jet.bladeRunner', 'Le suivi Blade Runner lance des dés échelonnés : déclarer « jet.desEchelonnes ».');
    }
    if (driver.jet?.alien) {
        const alien = driver.jet.alien;
        if (!driver.jet.panique?.suites || driver.dice?.engine !== 'yze') erreur('jet.alien', 'Les jets Alien exigent le moteur YZE et les suites de Panique A1.');
        if (!driver.jet.reserve?.sansPlafond) erreur('jet.reserve.sansPlafond', 'Les bonus Alien ne doivent pas être perdus dans le plafond de la réserve.');
        if (!driver.jet.reserve?.composantes?.some(c => c.id === alien.competence)) erreur('jet.alien.competence', 'La composante de compétence est absente de la réserve.');
        for (const champ of [...Object.keys(alien.competences), ...Object.values(alien.equipement)]) {
            if (!tousLesChamps.has(champ)) erreur('jet.alien', `Les jets Alien lisent « ${champ} », absent de la fiche.`);
        }
        if (alien.combat) {
            const champsCombat=Object.entries(alien.combat).flatMap(([cle,v])=>cle==='actions'?[]:v&&typeof v==='object'?Object.values(v).flat():[v]);
            for (const champ of champsCombat) if (typeof champ!=='string'||!tousLesChamps.has(champ)) erreur('jet.alien.combat', `Le combat Alien lit « ${champ} », absent de la fiche.`);
            if(alien.combat.survie)for(const reserve of ['air','eau','nourriture','energie'])if(!driver.ressourcesDeTable?.some(r=>r.id===`alien-survie-${reserve}`))erreur('combat.alien.survie',`Réserve collective Alien absente : ${reserve}.`);
            if (JSON.stringify(alien.combat) !== JSON.stringify(driver.combat?.alien)) erreur('combat.alien', 'La fiche et le combat doivent partager la même configuration Alien.');
        }
    }
    if (driver.jet?.panique) {
        if (!driver.jet.reserve?.secondaire) {
            erreur('jet.panique', 'La Panique se déclenche sur un 1 de la seconde réserve, que le jet ne déclare pas.');
        }
        if (!(driver.jet.panique.faces > 1)) {
            erreur('jet.panique.faces', 'Le test de Panique doit nommer le dé qu’il lance (6 pour Alien).');
        }
        const champ = driver.jet.panique.champ;
        if (champ && !tousLesChamps.has(champ)) {
            erreur('jet.panique.champ', `La panique en cours se garde dans « ${champ} », absent de la fiche : le cumul ne se ferait jamais.`);
        }
        const suites = driver.jet.panique.suites;
        if (suites) {
            if (suites.mecanique !== 'alien') erreur('jet.panique.suites.mecanique', 'Mécanique de conséquences de Panique inconnue.');
            for (const [nom, field] of Object.entries(suites)) {
                if (nom !== 'mecanique' && field && !tousLesChamps.has(field)) erreur(`jet.panique.suites.${nom}`, `Le suivi de Panique lit « ${field} », absent de la fiche.`);
            }
            if (!champ) erreur('jet.panique.champ', 'Les conséquences de Panique exigent le champ qui garde la panique en cours.');
        }
    }
    /* Brisé (Blade Runner) : les champs qu'il lit et écrit doivent exister. */
    (driver.jet?.brise ?? []).forEach((b, i) => {
        for (const [quoi, champ] of [['champ', b.champ], ['de', b.de], ['perteDuMaximum', b.perteDuMaximum]] as const) {
            if (champ && !tousLesChamps.has(champ)) {
                avertir(`jet.brise[${i}].${quoi}`, `« ${b.label} » lit « ${champ} », absent de la fiche.`);
            }
        }
    });
    const reussiteDepensee = driver.jet?.reussiteDepensee;
    if (reussiteDepensee && !tousLesChamps.has(reussiteDepensee.champ)) {
        erreur('jet.reussiteDepensee.champ', `« ${reussiteDepensee.label} » se décompte dans « ${reussiteDepensee.champ} », absent de la fiche : le bouton n'aurait rien à dépenser.`);
    }
    const composantesDuDescripteur = new Set([
        ...(driver.jet?.seuil ?? []),
        ...(driver.jet?.reserve?.composantes ?? []),
        ...(driver.jet?.cible ? [driver.jet.cible.caracteristique, ...(driver.jet.cible.ajustement ?? [])] : []),
    ].filter(Boolean).map(c => c.id));
    // Les suites d'une maladresse ou d'un critique (Nephilim) : la jauge à monter, et ce qui la déclenche.
    (driver.jet?.suitesDesCritiques ?? []).forEach((suite, i) => {
        const ou = `jet.suitesDesCritiques[${i}]`;
        if (suite.quand !== 'maladresse' && suite.quand !== 'critique') {
            erreur(`${ou}.quand`, `« ${suite.label} » se déclenche sur « ${suite.quand} » : seules « maladresse » et « critique » existent.`);
        }
        if (suite.ajouter?.champ !== undefined && !tousLesChamps.has(suite.ajouter.champ)) {
            erreur(`${ou}.ajouter.champ`, `« ${suite.label} » s'inscrit dans « ${suite.ajouter.champ} », absent de la fiche : le bouton n'aurait rien à écrire.`);
        }
        if (suite.ajouter && suite.ajouter.champ === undefined && !suite.ajouter.composante) {
            erreur(`${ou}.ajouter`, `« ${suite.label} » ne dit ni le champ à écrire, ni la composante du jet qui le désigne.`);
        }
        if (suite.ajouter?.composante && !composantesDuDescripteur.has(suite.ajouter.composante)) {
            erreur(`${ou}.ajouter.composante`, `« ${suite.label} » écrit dans le champ retenu pour « ${suite.ajouter.composante} », que le jet ne déclare pas : le bouton ne paraîtra jamais.`);
        }
        for (const section of suite.sections ?? []) {
            if (!idsDeSections.has(section)) avertir(`${ou}.sections`, `« ${suite.label} » vise la section « ${section} », absente de la fiche : aucun jet n'en viendra.`);
        }
        for (const champ of suite.champs ?? []) {
            if (!tousLesChamps.has(champ)) avertir(`${ou}.champs`, `« ${suite.label} » vise le champ « ${champ} », absent de la fiche : aucun jet n'en viendra.`);
        }
    });
    // Ce que le jet consomme (les Materiae Primae de Nephilim) : une composante, une jauge par élément.
    const consommation = driver.jet?.consommation;
    if (consommation) {
        if (!composantesDuDescripteur.has(consommation.composante)) {
            erreur('jet.consommation.composante', `« ${consommation.label} » se mesure sur la composante « ${consommation.composante} », que le jet ne déclare pas : rien ne sera consommé.`);
        }
        try { new RegExp(consommation.elementSur?.remplacer ?? ''); } catch {
            erreur('jet.consommation.elementSur', `« ${consommation.label} » : « ${consommation.elementSur?.remplacer} » n'est pas une expression valable.`);
        }
        try { new RegExp(consommation.elementSecondSur?.remplacer ?? ''); } catch {
            erreur('jet.consommation.elementSecondSur', `« ${consommation.label} » : « ${consommation.elementSecondSur?.remplacer} » n'est pas une expression valable.`);
        }
        for (const [element, champ] of Object.entries(consommation.champs ?? {})) {
            if (!tousLesChamps.has(champ)) erreur('jet.consommation.champs', `« ${consommation.label} » ${element} se retire de « ${champ} », absent de la fiche.`);
        }
    }
    // Nephilim jusqu'au bout (2026-10-23) : chaque champ, section, composante et réserve que `jet.nephilim` nomme.
    const neph = driver.jet?.nephilim;
    if (neph) {
        if (driver.jet?.cible?.mecanique !== 'nephilim') {
            avertir('jet.nephilim', 'Le bloc Nephilim ne sert qu’avec la cible de mécanique « nephilim » : il sera ignoré.');
        }
        const pistes = [['physique', neph.sante?.physique], ['magique', neph.sante?.magique]] as const;
        const champsNommes: [string, string | undefined][] = [
            ['kaDominant.choix', neph.kaDominant?.choix], ['kaDominant.degre', neph.kaDominant?.degre], ['kaTerre', neph.kaTerre],
            ...Object.entries(neph.pentacle ?? {}).map(([k, v]) => [`pentacle.${k}`, v] as [string, string]),
            ['sapience', neph.sapience], ['stase', neph.stase], ['vecuContemporain', neph.vecuContemporain],
            ['chutes.khaiba', neph.chutes?.khaiba], ['chutes.ombre', neph.chutes?.ombre], ['chutes.narcose', neph.chutes?.narcose],
            ['chutes.forme', neph.chutes?.forme], ['chutes.sapienceDeChute', neph.chutes?.sapienceDeChute],
            ...Object.entries(neph.chutes?.misesEnJeu ?? {}).map(([k, v]) => [`chutes.misesEnJeu.${k}`, v] as [string, string]),
            ['metamorphe.degre', neph.metamorphe?.degre], ['metamorphe.visibles', neph.metamorphe?.visibles],
            ...(neph.metamorphe?.permanentes ?? []).map(c => ['metamorphe.permanentes', c] as [string, string]),
            ['pacte.ordonnances', neph.pacte?.ordonnances],
            ...Object.entries(neph.alchimie?.assemblage ?? {}).map(([k, v]) => [`alchimie.assemblage.${k}`, v] as [string, string]),
            ...Object.keys(neph.alchimie?.oeuvres ?? {}).map(k => [`alchimie.oeuvres`, k] as [string, string]),
            ...pistes.flatMap(([nom, p]) => [
                ...(p?.cases ?? []).map(c => [`sante.${nom}.cases`, c.champ] as [string, string]),
                ...(p?.consequences ?? []).map(c => [`sante.${nom}.consequences`, c.champ] as [string, string]),
                [`sante.${nom}.compte`, p?.compte] as [string, string | undefined],
            ]),
        ];
        for (const [ou, champ] of champsNommes) {
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.nephilim.${ou}`, `Nephilim lit « ${champ} », absent de la fiche.`);
        }
        for (const [ou, liste] of [['arts.magie', neph.arts?.magie], ['arts.kabbale', neph.arts?.kabbale], ['arts.alchimie', neph.arts?.alchimie], ['vecusPasses', neph.vecusPasses]] as const) {
            for (const section of liste ?? []) {
                if (!idsDeSections.has(section)) avertir(`jet.nephilim.${ou}`, `Nephilim range la section « ${section} », absente de la fiche : aucun jet n’en viendra.`);
            }
        }
        for (const [nom, id] of Object.entries(neph.composantes ?? {})) {
            if (id && !composantesDuDescripteur.has(id)) erreur(`jet.nephilim.composantes.${nom}`, `Nephilim lit la composante « ${id} », que le jet ne déclare pas.`);
        }
        for (const [nom, id] of Object.entries(neph.table ?? {})) {
            if (id && !ressources.has(id)) erreur(`jet.nephilim.table.${nom}`, `Nephilim lit la réserve de table « ${id} », que le pilote ne déclare pas.`);
        }
        for (const [ou, motif] of [['pacte.motif', neph.pacte?.motif], ['alchimie.secondElement.remplacer', neph.alchimie?.secondElement?.remplacer]] as const) {
            if (!motif) continue;
            try { new RegExp(motif); } catch { erreur(`jet.nephilim.${ou}`, `« ${motif} » n'est pas une expression valable.`); }
        }
    }
    // Symbaroum jusqu'au bout (2026-10-23) : chaque champ que `jet.symbaroum` nomme, et le jet qu'il suppose.
    const symb = driver.jet?.symbaroum;
    if (symb) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 20) {
            avertir('jet.symbaroum', 'Le bloc Symbaroum suppose un d20 sous un Attribut additionné (p. 103) : il sera ignoré.');
        }
        const champsNommes: [string, string | undefined][] = [
            ...(symb.attributs ?? []).map(c => ['attributs', c] as [string, string]),
            ['force', symb.force], ['volonte', symb.volonte], ['agilite', symb.agilite],
            ['endurance.courante', symb.endurance?.courante], ['endurance.maximum', symb.endurance?.maximum],
            ['douleur', symb.douleur], ['defense', symb.defense], ['seuilDeCorruption', symb.seuilDeCorruption],
            ['corruption.temporaire', symb.corruption?.temporaire], ['corruption.permanente', symb.corruption?.permanente],
            ...(symb.armes ?? []).flatMap(a => [['armes.nom', a.nom], ['armes.degats', a.degats], ['armes.qualites', a.qualites]] as [string, string | undefined][]),
            ...(symb.armures ?? []).flatMap(a => [['armures.nom', a.nom], ['armures.protection', a.protection], ['armures.qualites', a.qualites]] as [string, string | undefined][]),
            ['experience.total', symb.experience?.total], ['experience.disponible', symb.experience?.disponible],
            ...(symb.talents ?? []).flatMap(t => [['talents.nom', t.nom], ['talents.niveau', t.niveau]] as [string, string][]),
            ['argent.champ', symb.argent?.champ], ['argent.ecrit', symb.argent?.ecrit],
        ];
        for (const [ou, champ] of champsNommes) {
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.symbaroum.${ou}`, `Symbaroum lit « ${champ} », absent de la fiche.`);
        }
        /*
          La Défense se jette depuis la fiche (p. 164) : la composante du jet doit
          pouvoir la retenir, sinon le parcours de Défense reste muet.
        */
        if (symb.defense && tousLesChamps.has(symb.defense)) {
            const section = sections.find(sec => champsParSection.get(sec.id)?.has(symb.defense!))?.id;
            const atteinte = (driver.jet?.seuil ?? []).some(c => {
                if (![c.sectionId, ...(c.sectionsSupplementaires ?? [])].includes(section ?? '')) return false;
                try { return !c.motif || new RegExp(c.motif).test(symb.defense!); } catch { return false; }
            });
            if (!atteinte) avertir('jet.symbaroum.defense', `La Défense « ${symb.defense} » ne se choisit pas dans le jet : ajouter sa section aux composantes du seuil.`);
        }
    }
    /*
      Barbarians of Lemuria (2026-10-27) : la somme de 2d6 et du seuil composé contre 9.
      Une difficulté en réussites ou un seuil déplaçable n'y ont pas de sens — le pilote
      forgé déclarait les deux, et chaque jet réussissait d'office.
    */
    const bol = driver.jet?.barbarians;
    if (bol) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 6 || !(driver.jet?.seuil ?? []).length) {
            avertir('jet.barbarians', 'Le bloc Barbarians suppose des d6 additionnés à un seuil composé (p. 10) : déclarer « seuil » et « sens: superieur-ou-egal ».');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Barbarians compare une somme à 9 : la difficulté en réussites est ignorée, la difficulté du livre se règle au jet (p. 57).');
        if (driver.jet?.modificateurDuSeuil) avertir('jet.modificateurDuSeuil', 'Barbarians règle la difficulté au jet (p. 57) : ce modificateur est ignoré.');
        if (bol.heroisme && !tousLesChamps.has(bol.heroisme)) erreur('jet.barbarians.heroisme', `Barbarians lit les points d'héroïsme dans « ${bol.heroisme} », absent de la fiche.`);
    }
    /*
      Arkeos Adventures (17/12/2026) : aucun dé pour agir. La mise d'Audace et le bonus
      d'Archétype contre le Danger (p. 37-41) ; la Fortune a ses deux dés à elle (p. 46-47).
      Le pilote forgé lançait un dé à une face et comptait le Danger en réussites.
    */
    const ark = driver.jet?.arkeos;
    if (ark) {
        if (driver.jet?.reserve) avertir('jet.reserve', 'Arkeos ne lance aucun dé pour agir (p. 40) : la réserve est ignorée, la retirer.');
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Arkeos compare la mise au Danger, qui se règle au jet (p. 37) : la difficulté en réussites est ignorée.');
        if (driver.jet?.critique || driver.jet?.complication) avertir('jet.critique', 'Arkeos n’a ni critique ni complication sur un dé : la Fortune en tient lieu (p. 47).');
        if (driver.jet?.sens !== 'superieur-ou-egal' || !(driver.jet?.seuil ?? []).length) {
            avertir('jet.arkeos', 'Le bloc Arkeos lit le bonus d’Archétype du Trait dans le seuil composé (p. 7) : déclarer « seuil » et « sens: superieur-ou-egal ».');
        }
        for (const cle of ['audace', 'immobilises', 'reminiscience'] as const) {
            const champ = ark[cle];
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.arkeos.${cle}`, `Arkeos lit « ${champ} », absent de la fiche.`);
        }
        if (!ark.audace) avertir('jet.arkeos.audace', 'Sans champ d’Audace, le panneau suppose 12 points et n’écrit pas les Touches (p. 61).');
        // 2.1.0 (18/12/2026) : la jauge d'Intrigue des héros, où le Souvenir utile prend son point (p. 26, 50).
        if (ark.intrigue && !(driver.ressourcesDeTable ?? []).some(r => r.id === ark.intrigue)) {
            erreur('jet.arkeos.intrigue', `Le Souvenir utile prend son point dans « ${ark.intrigue} », qui n’est pas une réserve de table du jeu.`);
        }
        if (!ark.intrigue) avertir('jet.arkeos.intrigue', 'Sans jauge d’Intrigue nommée, le Souvenir utile donne son +2 mais son point se retire à la main (p. 50).');
    }
    /*
      Pendragon (02/12/2026) : un seul d20 contre la valeur modifiée, critique s'il l'égale
      (p. 28-31). Le pilote forgé lançait un d20 générique, lu comme une Sauvegarde : critique
      sur 1, jamais sur la valeur exacte.
    */
    const pen = driver.jet?.pendragon;
    if (pen) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 20 || !(driver.jet?.seuil ?? []).length) {
            avertir('jet.pendragon', 'Le test de Pendragon est un d20 sous la valeur d’un Attribut (p. 28) : déclarer « seuil », une réserve d’un d20 et « sens: sous-ou-egal ».');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Pendragon ne compte pas de réussites : la difficulté se règle au modificateur, sur l’Attribut (p. 31).');
        for (const champ of pen.caracteristiques ?? []) {
            if (!tousLesChamps.has(champ)) erreur('jet.pendragon.caracteristiques', `Pendragon lit la caractéristique « ${champ} », absente de la fiche.`);
        }
        // 2.2.0 (02/12/2026) : les cases d'expérience, les passions, les traits opposés et la Gloire.
        for (const [attribut, caseDe] of Object.entries(pen.experience ?? {})) {
            if (!tousLesChamps.has(attribut)) erreur('jet.pendragon.experience', `La case d'expérience est reliée à « ${attribut} », absent de la fiche.`);
            if (!tousLesChamps.has(caseDe)) erreur('jet.pendragon.experience', `La case d'expérience de « ${attribut} » est « ${caseDe} », absente de la fiche.`);
        }
        for (const champ of pen.passions ?? []) {
            if (!tousLesChamps.has(champ)) erreur('jet.pendragon.passions', `Pendragon lit la passion « ${champ} », absente de la fiche.`);
        }
        for (const [trait, oppose] of Object.entries(pen.opposes ?? {})) {
            if (!tousLesChamps.has(trait) || !tousLesChamps.has(oppose)) erreur('jet.pendragon.opposes', `La paire de traits « ${trait} » / « ${oppose} » vise un champ absent de la fiche.`);
        }
        if (pen.gloire && !tousLesChamps.has(pen.gloire)) erreur('jet.pendragon.gloire', `Le test de Gloire lit « ${pen.gloire} », absent de la fiche.`);
    }
    // Pendragon (02/12/2026, C1) : les blessures s'inscrivent dans les cases de la fiche (p. 190).
    const bp = driver.combat?.blessuresPendragon;
    if (bp) {
        if (bp.mecanique !== 'pendragon') erreur('combat.blessuresPendragon.mecanique', `« ${String(bp.mecanique)} » n'est pas une règle connue. La seule admise est : pendragon.`);
        if (!bp.cases?.length) erreur('combat.blessuresPendragon.cases', 'Les blessures de Pendragon s’inscrivent dans des cases : en déclarer au moins une (p. 190).');
        for (const champ of bp.cases ?? []) {
            if (!tousLesChamps.has(champ)) erreur('combat.blessuresPendragon.cases', `Une blessure s’inscrirait dans « ${champ} », absent de la fiche.`);
        }
        for (const cle of ['pointsDeVie', 'total', 'affaibli', 'blessureMajeure', 'constitution', 'inconscience', 'aggravation', 'guerison'] as const) {
            const champ = bp[cle];
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`combat.blessuresPendragon.${cle}`, `Les blessures de Pendragon lisent « ${champ} », absent de la fiche.`);
        }
        if (!bp.blessureMajeure && !bp.constitution) avertir('combat.blessuresPendragon.blessureMajeure', 'Sans Blessure majeure ni CON, aucun coup ne sera jamais une Blessure majeure (p. 190).');
        const principale = driver.combat?.statsToTrack?.find(s => s.isMainHP)?.fieldId;
        if (principale && principale !== bp.pointsDeVie) avertir('combat.blessuresPendragon.pointsDeVie', `La jauge principale est « ${principale} », les blessures lisent « ${bp.pointsDeVie} » : les deux doivent être le même champ.`);
    }
    // Warhammer (30/12/2026, T6) : sans l'Endurance, chaque coup retirerait trois ou quatre points de trop.
    const bw = driver.combat?.blessuresWarhammer;
    if (bw) {
        if (bw.mecanique !== 'warhammer') erreur('combat.blessuresWarhammer.mecanique', `« ${String(bw.mecanique)} » n'est pas une règle connue. La seule admise est : warhammer.`);
        const lus: [string, string | undefined, string][] = [
            ['endurance', bw.endurance, 'l’Endurance'], ['force', bw.force, 'la Force'],
            ...ZONES_DE_WARHAMMER.flatMap(({ cle, label }): [string, string, string][] => (bw.armures?.[cle] ? [['armures', bw.armures[cle], `l’armure (${label})`]] : [])),
            ...(bw.armes ?? []).flatMap((a): [string, string | undefined, string][] => [['armes', a.nom, 'le nom d’une arme'], ['armes', a.degats, 'les Dégâts d’une arme'],
                ...(a.atouts === undefined ? [] : [['armes', a.atouts, 'les Atouts d’une arme'] as [string, string, string]])]),
            ...(bw.silhouette === undefined ? [] : [['silhouette', bw.silhouette, 'la silhouette d’une créature'] as [string, string, string]]),
        ];
        for (const [cle, champ, quoi] of lus) {
            if (!champ || !tousLesChamps.has(champ)) erreur(`combat.blessuresWarhammer.${cle}`, `Le coup lit ${quoi} dans « ${champ ?? '—'} », absent de la fiche.`);
        }
        if (bw.armes?.length && !bw.armes.some(a => a.atouts)) avertir('combat.blessuresWarhammer.armes', 'Aucune arme ne dit où lire ses Atouts et Défauts (« atouts ») : Percutante, Empaleuse ou Défensive ne compteront pas (p. 297-299).');
        const connues = new Set<string>(ZONES_DE_WARHAMMER.map(z => z.cle));
        const inconnues = Object.keys(bw.armures ?? {}).filter(z => !connues.has(z));
        if (inconnues.length) erreur('combat.blessuresWarhammer.armures', `Zone inconnue : ${inconnues.map(z => `« ${z} »`).join(', ')}. Les six admises : ${[...connues].join(', ')}.`);
        const oubliees = ZONES_DE_WARHAMMER.filter(z => !bw.armures?.[z.cle]);
        if (oubliees.length) avertir('combat.blessuresWarhammer.armures', `Sans champ d’armure pour ${oubliees.map(z => z.label.toLowerCase()).join(', ')}, un coup y compte 0 PA (p. 159).`);
        if (!driver.combat?.statsToTrack?.some(s => s.isMainHP)) erreur('combat.statsToTrack', 'Aucune jauge principale : le coup de Warhammer ne saurait pas où retirer les Points de Blessure.');
    }
    /*
      Traveller (26/11/2026) : 2D + MD de la caractéristique + niveau de compétence contre le nombre
      cible (p. 59-61). Le pilote forgé exigeait huit réussites de deux dés : tout échouait.
    */
    const tra = driver.jet?.traveller;
    if (tra) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 6) {
            avertir('jet.traveller', 'Le test de Traveller additionne 2D aux MD (p. 59) : déclarer « reserve » en d6 et « sens: superieur-ou-egal ».');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Traveller compare une somme au nombre cible : la difficulté en réussites est ignorée, la difficulté de l’Arbitre se règle au jet (p. 60).');
        if (driver.jet?.modificateurDuSeuil) avertir('jet.modificateurDuSeuil', 'Traveller règle ses MD au jet (p. 60) : ce modificateur est ignoré.');
        const ids = (driver.jet?.seuil ?? []).map(c => c.id);
        if (!ids.includes('caracteristique') && !ids.includes('competence')) {
            erreur('jet.seuil', 'Traveller lit les composantes « caracteristique » et « competence » : aucune n’est déclarée, rien ne se compose.');
        }
        const lus: [string, string][] = [
            ...tra.caracteristiques.map(c => ['jet.traveller.caracteristiques', c] as [string, string]),
            ...tra.competences.flatMap(c => [['jet.traveller.competences', c.niveau], ...(c.specialite ? [['jet.traveller.competences', c.specialite]] : [])] as [string, string][]),
            ...Object.values(tra.md ?? {}).map(c => ['jet.traveller.md', c] as [string, string]),
            ...(tra.polyvalent ? [['jet.traveller.polyvalent', tra.polyvalent] as [string, string]] : []),
        ];
        for (const [ou, champ] of lus) if (!tousLesChamps.has(champ)) erreur(ou, `Traveller lit « ${champ} », absent de la fiche.`);
    }
    const phy = driver.combat?.physiqueTraveller;
    if (phy) {
        if (phy.mecanique !== 'traveller') erreur('combat.physiqueTraveller.mecanique', `« ${String(phy.mecanique)} » n'est pas une règle connue. La seule admise est : traveller.`);
        for (const cle of ['endurance', 'force', 'dexterite', 'excedent'] as const) {
            const champ = phy[cle];
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`combat.physiqueTraveller.${cle}`, `Les dégâts de Traveller lisent « ${champ} », absent de la fiche.`);
        }
        for (const champ of Object.values(phy.md ?? {})) if (!tousLesChamps.has(champ)) erreur('combat.physiqueTraveller.md', `Les dégâts de Traveller réécrivent le MD dans « ${champ} », absent de la fiche.`);
        for (const cle of ['endurance', 'force', 'dexterite'] as const) {
            if (!driver.combat?.statsToTrack?.find(s => s.fieldId === phy[cle])?.max) {
                avertir(`combat.physiqueTraveller.${cle}`, `« ${phy[cle]} » n'a pas de maximum (statsToTrack[].max) : un soin ne saura pas jusqu'où rendre les points (p. 79).`);
            }
        }
        // TRV-A5 (27/11/2026) : la PSI actuelle et la PSI sans dépense (p. 224-225).
        for (const cle of ['champ', 'maximum'] as const) {
            const champ = phy.psi?.[cle];
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`combat.physiqueTraveller.psi.${cle}`, `La PSI de Traveller lit « ${champ} », absent de la fiche.`);
        }
        // TRV-A6 (27/11/2026) : les dégâts incapacitants que l'heure de repos rend (p. 76).
        if (phy.incapacitants !== undefined && !tousLesChamps.has(phy.incapacitants)) {
            erreur('combat.physiqueTraveller.incapacitants', `Les dégâts incapacitants de Traveller s'écrivent dans « ${phy.incapacitants} », absent de la fiche.`);
        }
    }
    // TRV-A5 (27/11/2026) : la dose de radiations et l'END qu'un seuil cumulé retire (p. 78).
    const rad = driver.combat?.radiationsTraveller;
    if (rad) for (const cle of ['champ', 'endurance', 'maximum'] as const) {
        if (!tousLesChamps.has(rad[cle])) erreur(`combat.radiationsTraveller.${cle}`, `Les radiations de Traveller lisent « ${rad[cle]} », absent de la fiche.`);
    }
    /*
      Argyropée (2026-11-08) : 1d10 lu de 0 à 9 + compétence + bonus du métier choisi,
      lu sur des paliers fixes (p. 44). Le pilote forgé comparait le dé seul à la
      compétence et exigeait dix réussites d'un dé : chaque test échouait.
    */
    const argy = driver.jet?.argyropee;
    if (argy) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 10 || !(driver.jet?.seuil ?? []).length) {
            avertir('jet.argyropee', 'Le bloc Argyropée suppose un d10 additionné à la compétence (p. 44) : déclarer « seuil », un d10 et « sens: superieur-ou-egal ».');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Argyropée lit le total sur des paliers fixes (p. 44) : la difficulté en réussites est ignorée.');
        if (driver.jet?.modificateurDuSeuil) avertir('jet.modificateurDuSeuil', 'Argyropée règle le modificateur au jet (−5 à +5, p. 45) : ce modificateur est ignoré.');
        if (driver.jet?.critique || driver.jet?.complication) avertir('jet.critique', 'Argyropée lit critiques et complications sur le total (p. 44), pas sur le dé : retirer « critique » et « complication ».');
        if (argy.panache && !tousLesChamps.has(argy.panache)) erreur('jet.argyropee.panache', `Argyropée lit le Panache dans « ${argy.panache} », absent de la fiche.`);
        (argy.metiers ?? []).forEach((m, i) => {
            for (const champ of [m.nom, m.bonus]) {
                if (champ && !tousLesChamps.has(champ)) erreur(`jet.argyropee.metiers.${i}`, `Le métier ${i + 1} lit « ${champ} », absent de la fiche.`);
            }
        });
        // 09/11/2026 : la journée, la Faveur divine, la magie et la Guigne lisent et écrivent ces champs.
        const lus: [string, string | undefined][] = [
            ['nom', argy.nom], ['panacheBonus', argy.panacheBonus], ['sante', argy.sante],
            ['faveur.competence', argy.faveur?.competence], ['faveur.prieres', argy.faveur?.prieres],
            ['magie.combat', argy.magie?.combat], ['magie.silenciada', argy.magie?.silenciada],
            ['guigne.depense', argy.guigne?.depense], ['guigne.offert', argy.guigne?.offert],
            ...(argy.magie?.sorts ?? []).map((s, i) => [`magie.sorts.${i}`, s] as [string, string]),
            ...(argy.magie?.domaines ?? []).map((s, i) => [`magie.domaines.${i}`, s] as [string, string]),
        ];
        for (const [cle, champ] of lus) {
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.argyropee.${cle}`, `Argyropée lit « ${champ} » (${cle}), absent de la fiche.`);
        }
        if ((argy.faveur || argy.magie || argy.guigne) && !argy.panache) {
            erreur('jet.argyropee.panache', 'La Faveur divine, la magie et la Guigne supposent le champ du Panache (« panache »).');
        }
    }
    /*
      Delta Green (12/11/2026) : un d100 sous la compétence ou la caractéristique × 5 ;
      critiques sur 01 et les doubles (p. 18, 44). Le pilote forgé portait « critique: 1 »
      et « complication: 20 », des nombres de d20 : le contrôle ne disait rien, et le jet
      ne voyait aucun double.
    */
    const dg = driver.jet?.deltaGreen;
    if (dg) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 100 || !(driver.jet?.seuil ?? []).length) {
            avertir('jet.deltaGreen', 'Le bloc Delta Green suppose un d100 sous un seuil composé (p. 44) : déclarer « seuil », un d100 et « sens: sous-ou-egal ».');
        }
        if (driver.jet?.critique || driver.jet?.complication) avertir('jet.critique', 'Delta Green lit ses critiques sur 01, 00 et les doubles (p. 44) : retirer « critique » et « complication ».');
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Delta Green compare un seul d100 aux chances (p. 44) : la difficulté en réussites est ignorée.');
        (dg.caracteristiques ?? []).forEach((champ, i) => {
            if (!tousLesChamps.has(champ)) erreur(`jet.deltaGreen.caracteristiques.${i}`, `Delta Green multiplie « ${champ} » par 5 (p. 18), absent de la fiche.`);
        });
        for (const nom of ['sante', 'san', 'pouvoir', 'charisme', 'seuilRupture', 'inconcevable'] as const) {
            const champ = dg[nom];
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.deltaGreen.${nom}`, `Le champ « ${champ} » est absent de la fiche.`);
        }
        for (const [competence, caseId] of Object.entries(dg.experience ?? {})) {
            if (!tousLesChamps.has(competence) || !tousLesChamps.has(caseId)) erreur('jet.deltaGreen.experience', `Amélioration : « ${competence} » / « ${caseId} » absent de la fiche.`);
            if (competence === dg.inconcevable || dg.caracteristiques?.includes(competence) || competence === dg.san) erreur('jet.deltaGreen.experience', 'Seules les compétences hors Inconcevable ont une case d’amélioration (p. 29).');
        }
    }
    /*
      Warhammer (30/12/2026) : un d100 sous une Compétence ou une Caractéristique. Le pilote dit de
      quoi chaque Compétence dépend : une oubliée se lancerait sous ses seules Augmentations, « 4 »
      au lieu de « 34 », et rien ne le montrerait à la table.
    */
    const wh = driver.jet?.warhammer;
    if (wh) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || driver.jet?.desEchelonnes || facesLancees(driver) !== 100) {
            erreur('jet.warhammer', 'Le bloc Warhammer suppose un d100 sous la valeur (p. 149) : déclarer un d100 et « sens: sous-ou-egal », sans « cible » ni « desEchelonnes ».');
        }
        const composantesWH = driver.jet?.seuil ?? [];
        if (composantesWH.length !== 1) {
            erreur('jet.seuil', 'Warhammer teste une Compétence ou une Caractéristique à la fois (p. 149) : le seuil doit avoir une seule composante, la Caractéristique s’ajoute d’elle-même.');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'Warhammer ne compte pas de réussites (p. 153) : sa difficulté s’ajoute à la valeur, elle se règle au jet. Retirer « jet.difficulte ».');
        if (driver.jet?.critique || driver.jet?.complication) avertir('jet.critique', 'Warhammer lit ses Critiques et ses Maladresses sur les doubles, en combat (p. 159-160) : retirer « critique » et « complication ».');
        if (driver.jet?.modificateurDuSeuil) avertir('jet.modificateurDuSeuil', 'Warhammer règle la difficulté, l’Avantage et le Soutien au jet : ce modificateur est ignoré.');

        const caracteristiques = new Set(wh.caracteristiques ?? []);
        if (caracteristiques.size === 0) erreur('jet.warhammer.caracteristiques', 'Warhammer a besoin des champs des Caractéristiques : aucun n’est nommé.');
        for (const champ of caracteristiques) {
            if (!tousLesChamps.has(champ)) erreur('jet.warhammer.caracteristiques', `Warhammer lit la Caractéristique « ${champ} », absente de la fiche.`);
        }
        const competences = Object.entries(wh.competences ?? {});
        if (competences.length > 0 && wh.saisie !== 'augmentations' && wh.saisie !== 'total') {
            erreur('jet.warhammer.saisie', 'Dire ce que porte le champ d’une Compétence : « augmentations » ou « total ». Sans cela, la Caractéristique compterait deux fois, ou pas du tout.');
        }
        for (const [champ, competence] of competences) {
            if (!tousLesChamps.has(champ)) erreur('jet.warhammer.competences', `Warhammer lit la Compétence « ${champ} », absente de la fiche.`);
            if (!caracteristiques.has(competence?.caracteristique)) {
                erreur('jet.warhammer.competences', `« ${champ} » dépend de « ${competence?.caracteristique ?? '—'} », qui n’est pas une des Caractéristiques déclarées.`);
            }
        }
        // T9 : une ligne libre se lit sur le nom que le joueur y écrit ; il faut savoir où, et vers quel champ aller.
        const lignes = Object.entries(wh.lignes ?? {});
        for (const [champ, ligne] of lignes) {
            for (const lu of [champ, ligne?.nom, ...(ligne?.caracteristique ? [ligne.caracteristique] : [])]) {
                if (!lu || !tousLesChamps.has(lu)) erreur('jet.warhammer.lignes', `La ligne libre « ${champ} » lit « ${lu ?? '—'} », absent de la fiche.`);
            }
        }
        if (lignes.length > 0) {
            const perdus = CODES_DES_CARACTERISTIQUES.filter(code => !caracteristiques.has(wh.codes?.[code] ?? ''));
            if (perdus.length) erreur('jet.warhammer.codes', `Les lignes libres ne savent pas où lire ${perdus.join(', ')} : « codes » relie chaque Caractéristique du livre à son champ.`);
        }
        // T6 : un champ mal nommé ne porterait jamais de coup, sans que rien ne le dise.
        const declares = new Set([...caracteristiques, ...Object.keys(wh.competences ?? {})]);
        for (const cle of ['corpsACorps', 'projectiles', 'avantage'] as const) {
            for (const champ of wh.combat?.[cle] ?? []) {
                if (!declares.has(champ)) erreur(`jet.warhammer.combat.${cle}`, `« ${champ} » n’est ni une Compétence ni une Caractéristique déclarée.`);
            }
        }
        if (wh.combat && !wh.combat.corpsACorps?.length) erreur('jet.warhammer.combat.corpsACorps', 'Les Tests de combat demandent au moins une Compétence de Corps à corps (p. 159).');
        if (wh.combat && !driver.combat?.blessuresWarhammer) avertir('jet.warhammer.combat', 'Sans « combat.blessuresWarhammer », le coup se compte à la main : GM-OS ne sait pas où lire l’Endurance et l’armure.');
        if (!wh.combat) avertir('jet.warhammer.combat', 'Aucun Test de combat déclaré : ni « Porter le coup », ni l’Avantage du plateau ne paraîtront au jet.');
        // T7 : une réserve mal nommée se dépenserait dans le vide.
        const reserves = wh.reserves;
        if (!reserves) avertir('jet.warhammer.reserves', 'Aucune réserve déclarée : ni la relance par la Chance, ni la carte « Réserves » ne paraîtront (p. 170-172).');
        else {
            for (const cle of CLES_DES_RESERVES) {
                if (!reserves[cle]) erreur('jet.warhammer.reserves', `Il manque le champ de la réserve « ${NOMS_DES_RESERVES[cle]} » (p. 170-172).`);
            }
            for (const champ of Object.values(reserves)) {
                if (champ && !tousLesChamps.has(champ)) erreur('jet.warhammer.reserves', `Les réserves lisent « ${champ} », absent de la fiche.`);
            }
        }
        // Second chantier (31/12/2026) : Corruption, prières et magie. Facultatifs, mais jamais à moitié.
        const typeDuChamp = new Map(sections.flatMap(s => s.fields ?? []).map(f => [f.id, f.type]));
        const relier = (ou: string, champ: string | undefined, quoi: string, attendu: 'nombre' | 'texte') => {
            const type = champ ? typeDuChamp.get(champ) : undefined;
            if (!type) erreur(`jet.warhammer.${ou}`, `Il manque ${quoi} : « ${champ ?? '—'} » n’est pas sur la fiche.`);
            else if ((type === 'number') !== (attendu === 'nombre') || type === 'checkbox') erreur(`jet.warhammer.${ou}`, `${quoi[0].toUpperCase()}${quoi.slice(1)} se lit dans « ${champ} », qui n’est pas un champ ${attendu}.`);
        };
        const { corruption, prieres, magie } = wh;
        if (corruption) {
            relier('corruption.points', corruption.points, 'les Points de Corruption', 'nombre');
            relier('corruption.mutation', corruption.mutation, 'la case des mutations', 'texte');
            relier('corruption.race', corruption.race, 'la race', 'texte');
            for (const [cle, nom] of [['resistance', 'Résistance'], ['calme', 'Calme']] as const) {
                if (!declares.has(corruption[cle])) erreur(`jet.warhammer.corruption.${cle}`, `Une exposition se teste sous ${nom} (p. 182) : « ${corruption[cle] ?? '—'} » n’est pas une Compétence déclarée.`);
            }
        }
        if (prieres) relier('prieres.peche', prieres.peche, 'les Points de Péché', 'nombre');
        if (magie) {
            relier('magie.focalisation', magie.focalisation?.sort, 'le Sort en cours de Focalisation', 'texte');
            relier('magie.focalisation', magie.focalisation?.dr, 'le total des DR de la Focalisation', 'nombre');
        }
        for (const { nom, ni, portee, cible, duree, effets } of wh.sorts ?? []) {
            relier('sorts', nom, 'le nom d’un Sort', 'texte');
            if (ni !== undefined) relier('sorts', ni, 'le NI d’un Sort', 'nombre');
            for (const champ of [portee, cible, duree, effets]) if (champ !== undefined) relier('sorts', champ, 'le détail d’un Sort', 'texte');
        }
        if ((prieres || magie) && !wh.sorts?.length) erreur('jet.warhammer.sorts', 'La magie et les prières se choisissent dans les lignes « Sorts et Prières » : aucune n’est déclarée.');
        if (magie && wh.sorts?.some(s => !s.ni)) erreur('jet.warhammer.sorts', 'Un Sort part quand le DR atteint son NI (p. 234) : une ligne ne dit pas où le lire.');
        for (const { nom, niveau } of wh.talents ?? []) {
            relier('talents', nom, 'le nom d’un Talent', 'texte');
            if (niveau !== undefined) relier('talents', niveau, 'le niveau d’un Talent', 'nombre');
        }
        if (corruption || prieres || magie) {
            const sansChamp = (['E', 'FM'] as const).filter(code => !caracteristiques.has(wh.codes?.[code] ?? ''));
            if (sansChamp.length) erreur('jet.warhammer.codes', `La Corruption, la magie et les prières comptent des Bonus : dire où lire ${sansChamp.join(' et ')} dans « codes ».`);
            if (!wh.talents?.length) avertir('jet.warhammer.talents', 'Aucune ligne de Talents déclarée : Âme pure, Diction instinctive et Résistance à la Magie ne compteront pas (p. 132-144).');
        }
        const plafond = wh.plafondDAvantage;
        if (plafond !== undefined && !(typeof plafond === 'number' ? Number.isInteger(plafond) && plafond >= 0 : caracteristiques.has(plafond?.bonusDe))) {
            erreur('jet.warhammer.plafondDAvantage', 'Le plafond d’Avantage est un nombre entier, ou le Bonus d’une Caractéristique déclarée (p. 164).');
        }
        // Ce que le menu proposerait sans que le bloc sache le lire ; les lignes libres comptent comme nommées.
        const nommees = Object.fromEntries(sections.flatMap(s => s.fields ?? []).flatMap(f => (f.libelleSur ? [[f.libelleSur, 'x']] : [])));
        const muets = composantesWH.flatMap(c => champsProposes(c, sections, nommees))
            .map(c => c.id).filter(id => !caracteristiques.has(id) && !wh.competences?.[id] && !wh.lignes?.[id]);
        if (muets.length > 0) {
            erreur('jet.warhammer.competences', `Le menu du jet propose ${muets.slice(0, 6).map(id => `« ${id} »`).join(', ')}${muets.length > 6 ? ` et ${muets.length - 6} autres` : ''}, ni Caractéristique ni Compétence déclarée : le jet se ferait sous ce seul nombre. Les déclarer, ou les écarter avec « motif ».`);
        }
    }
    /*
      Chroniques Oubliées Contemporain (2026-10-31) : un d20 (ou 3d6) ajouté à UNE
      caractéristique, contre une difficulté réglée au jet. Le pilote forgé additionnait
      Agilité et Intelligence, exigeait dix réussites d'un dé et comptait un 1 double.
    */
    const coc = driver.jet?.coc;
    if (coc) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || driver.jet?.cible || (driver.jet?.seuil ?? []).length !== 1) {
            avertir('jet.coc', 'Le bloc COC suppose un d20 ajouté à une seule caractéristique (p. 56) : déclarer une seule composante de « seuil » et « sens: superieur-ou-egal ».');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'COC compare un total à la difficulté (p. 58) : la difficulté en réussites est ignorée, elle se règle au jet.');
        if (driver.jet?.critique !== undefined || driver.jet?.complication !== undefined) {
            avertir('jet.critique', 'COC lit ses critiques sur le dé gardé — le 20 réussit, le 1 échoue (p. 58) : « critique » et « complication » compteraient un 1 double et un 20 pour une complication.');
        }
        for (const champ of [coc.sante, coc.volonte, coc.evolution?.champ, coc.evolution?.modele, ...(coc.physiques ?? []), ...(coc.attaques ?? []),
            ...(coc.suivi ? Object.values(coc.suivi) : []), ...(coc.dommages ? [coc.dommages.force, ...coc.dommages.armes.flatMap(a => Object.values(a))] : [])]) {
            if (champ && !tousLesChamps.has(champ)) erreur('jet.coc', `COC lit « ${champ} », absent de la fiche.`);
        }
        for (const slot of coc.voies?.emplacements ?? []) for (const champ of [slot.nom, slot.reference, ...slot.rangs]) {
            if (!tousLesChamps.has(champ)) erreur('jet.coc.voies', `Une Voie COC lit « ${champ} », absent de la fiche.`);
        }
    }
    const encaissement = driver.combat?.encaissement;
    if (encaissement) {
        for (const [ou, champ] of [['sante', encaissement.sante], ['rd', encaissement.rd], ['constitution', encaissement.constitution]] as const) {
            if (champ && !tousLesChamps.has(champ)) erreur(`combat.encaissement.${ou}`, `L'encaissement de COC lit « ${champ} », absent de la fiche.`);
        }
        if (!driver.combat?.casesDeSante) {
            avertir('combat.encaissement', 'L’encaissement de COC noircit les cases de santé (p. 71) : déclarer « combat.casesDeSante ».');
        } else if (driver.combat.casesDeSante.champ !== encaissement.sante) {
            avertir('combat.encaissement.sante', `Les cases suivent « ${driver.combat.casesDeSante.champ ?? '—'} » et l’encaissement lit « ${encaissement.sante} » : la RD et la mort instantanée liraient une autre échelle.`);
        }
    }
    /*
      RuneQuest (2026-10-30) : un d100 sous l'aptitude retenue, gradué sur les chances
      modifiées. Une seule composante, puisque l'aptitude EST le score ; les
      caractéristiques et les localisations nommées doivent exister sur la fiche.
    */
    const rq = driver.jet?.runequest;
    if (rq) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 100) {
            avertir('jet.runequest', 'Le bloc RuneQuest suppose un d100 sous l’aptitude (p. 142) : déclarer « sens: sous-ou-egal », sans cible.');
        }
        if ((driver.jet?.seuil ?? []).length !== 1) {
            avertir('jet.seuil', 'RuneQuest lance une aptitude à la fois — compétence, Rune, Passion ou caractéristique (p. 141) : le seuil doit avoir une seule composante.');
        }
        if (driver.jet?.difficulte) avertir('jet.difficulte', 'RuneQuest ne compte pas de réussites : la difficulté se règle en pourcentage au jet (p. 142).');
        if (driver.jet?.modificateurDuSeuil) avertir('jet.modificateurDuSeuil', 'RuneQuest règle la situation au jet, en pourcentage : ce modificateur est ignoré.');
        for (const champ of rq.caracteristiques ?? []) {
            if (!tousLesChamps.has(champ)) erreur('jet.runequest.caracteristiques', `RuneQuest teste la caractéristique « ${champ} », absente de la fiche.`);
        }
        for (const [zone, champ] of Object.entries(rq.localisations ?? {})) {
            if (champ && !tousLesChamps.has(champ)) erreur('jet.runequest.localisations', `La localisation ${zone} lit ses points de vie dans « ${champ} », absent de la fiche.`);
        }
        // Les armes (RQ-A3, 2026-11-03) : chaque champ nommé doit exister, et le score se lancer.
        for (const arme of rq.armes ?? []) {
            for (const champ of [arme.score, arme.nom, arme.degats, arme.ra, arme.durabilite]) {
                if (champ && !tousLesChamps.has(champ)) erreur('jet.runequest.armes', `L'arme « ${arme.score} » lit « ${champ} », absent de la fiche.`);
            }
        }
        for (const champ of [rq.bonusAuxDegats, rq.con]) {
            if (champ && !tousLesChamps.has(champ)) erreur('jet.runequest', `RuneQuest lit « ${champ} », absent de la fiche.`);
        }
        // Les attributs calculés, la magie et la progression (RQ-A5, RQ-A6, 2026-11-03) : tout champ nommé existe.
        const absent = (chemin: string, champ: string | undefined, quoi: string) => {
            if (champ && !tousLesChamps.has(champ)) erreur(chemin, `${quoi} lit « ${champ} », absent de la fiche.`);
        };
        if (rq.derives) {
            const d = rq.derives;
            for (const [car, champ] of Object.entries(d.caracteristiques ?? {})) absent('jet.runequest.derives.caracteristiques', champ, `Le calcul des attributs (${car.toUpperCase()})`);
            for (const champ of [d.pvMax, d.pv, d.pmMax, d.pm, d.bonusAuxDegats, d.degatsSpirituels, d.vitesseGuerison, d.encMax, d.raDex, d.raTai]) {
                absent('jet.runequest.derives', champ, 'Le calcul des attributs');
            }
            for (const champ of [...Object.values(d.zones ?? {}), ...Object.values(d.modificateurs ?? {}), ...(d.modificateursDArmes ?? []).map(m => m.champ)]) {
                absent('jet.runequest.derives', champ, 'Le calcul des attributs');
            }
        }
        if (rq.magie) {
            for (const champ of [rq.magie.pm, rq.magie.pmMax, rq.magie.pou]) absent('jet.runequest.magie', champ, 'La magie');
            for (const culte of rq.magie.cultes ?? []) {
                for (const champ of [culte.nom, culte.rang, culte.pr, culte.prMax, culte.veneration]) absent('jet.runequest.magie.cultes', champ, 'Un culte');
            }
        }
        if (rq.progression) {
            const p = rq.progression;
            for (const champ of [...(p.runes ?? []), ...(p.passions ?? []), ...(p.opposees ?? []).flat()]) absent('jet.runequest.progression', champ, 'La progression');
            for (const [section, mod] of Object.entries(p.categories ?? {})) {
                if (!sections.some(s => s.id === section)) erreur('jet.runequest.progression.categories', `La progression range la section « ${section} », absente de la fiche.`);
                absent('jet.runequest.progression.categories', mod, `La section « ${section} »`);
            }
        }
        // La saison (pilote 2.6.0, § 320, 05/12/2026) : la richesse où se paie un entraînement, et ce que lira le Temps sacré.
        if (rq.saison) {
            for (const [cle, champ] of Object.entries(rq.saison)) absent(`jet.runequest.saison.${cle}`, champ, 'La saison');
        }
    }
    // Star Trek jusqu'au bout (2026-10-23) : chaque champ que `jet.starTrek` nomme, et le 2d20 qu'il suppose.
    const st = driver.jet?.starTrek;
    if (st) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 20) {
            avertir('jet.starTrek', 'Le bloc Star Trek suppose des d20 sous un attribut + une fonction (p. 257) : il sera ignoré.');
        }
        const nommes: [string, string | undefined][] = [
            ...(st.attributs ?? []).map(c => ['attributs', c] as [string, string]),
            ...(st.fonctions ?? []).map(c => ['fonctions', c] as [string, string]),
            ['forme', st.forme], ['stress.courant', st.stress?.courant], ['stress.maximum', st.stress?.maximum],
            ['protection', st.protection], ['determination', st.determination], ['reputation', st.reputation],
        ];
        for (const [ou, champ] of nommes) {
            if (champ && !tousLesChamps.has(champ)) erreur(`jet.starTrek.${ou}`, `Star Trek lit « ${champ} », absent de la fiche.`);
        }
        if (st.stress && !st.forme && !st.stress.maximum) avertir('jet.starTrek.forme', 'Sans Forme ni maximum écrit, le Stress n’a pas de plafond (p. 277).');
    }
    // Dune, 25/10/2026 : l'export conserve ses clés ; une référence absente ne doit jamais se taire.
    const dune = driver.jet?.dune;
    if (dune) {
        if (driver.jet?.sens !== 'sous-ou-egal' || driver.jet?.cible || facesLancees(driver) !== 20) erreur('jet.dune', 'Dune exige une réserve de d20 sous Compétence + Principe.');
        for (const champ of [...(dune.competences ?? []), ...(dune.principes ?? []), dune.determination, dune.progression, dune.specialisations, dune.talents, dune.traits, dune.atouts]) {
            if (!champ || !tousLesChamps.has(champ)) erreur('jet.dune', `Dune lit « ${champ ?? '(absent)'} », absent de la fiche.`);
        }
        if (dune.competences?.length !== 5 || dune.principes?.length !== 5) erreur('jet.dune', 'Dune doit désigner cinq compétences et cinq principes.');
    }
    // Les départages de l'initiative (Symbaroum, S6) : des formules sur des champs de la fiche.
    for (const formule of driver.combat?.departages ?? []) {
        for (const champ of champsInvoques(formule)) {
            if (!champInvoque(champ)) erreur('combat.departages', `Le départage « ${formule} » invoque « ${champ} », qui n'est un champ d'aucune section.`);
        }
    }
    // Une composante filtrée par un motif : il doit être une expression valable.
    for (const composante of [...(driver.jet?.seuil ?? []), ...(driver.jet?.cible ? [driver.jet.cible.caracteristique, ...(driver.jet.cible.ajustement ?? [])] : [])]) {
        if (!composante?.motif) continue;
        try { new RegExp(composante.motif); } catch {
            erreur(`jet.${composante.id}.motif`, `« ${composante.label} » : le motif « ${composante.motif} » n'est pas une expression valable — le menu resterait vide.`);
        }
    }
    // Le stress subi de Blade Runner : un champ qui encaisse, et des dés lus sur la fiche.
    const stress = driver.jet?.stressSubi;
    if (stress) {
        if (!tousLesChamps.has(stress.champ)) {
            erreur('jet.stressSubi.champ', `Le stress se retire de « ${stress.champ} », absent de la fiche : le geste n'aurait rien à écrire.`);
        }
        if (!stress.jet?.length) {
            erreur('jet.stressSubi.jet', 'Le stress subi nomme les dés de la fiche qui le réduisent (l’Empathie et la Psychologie).');
        }
        for (const champ of stress.jet ?? []) {
            if (!tousLesChamps.has(champ)) avertir('jet.stressSubi.jet', `Le stress se réduit avec « ${champ} », absent de la fiche : ce dé ne sera pas lancé.`);
        }
    }
    // Relancer un D10/D12 à une réussite n'a de sens qu'avec des dés échelonnés.
    if (driver.jet?.forcer?.relancerUneReussite && !driver.jet.desEchelonnes) {
        avertir('jet.forcer.relancerUneReussite', 'Relancer un dé à une seule réussite ne vaut que pour des dés échelonnés (D10, D12) : sans eux, l’option ne paraîtra jamais.');
    }

    // La Fortune de Cthulhu Hack : des jetons placés sur la fiche, jamais plus que le maximum.
    const fortune = driver.jet?.fortune;
    if (fortune) {
        const nom = fortune.label ?? 'Fortune';
        if (!tousLesChamps.has(fortune.champ)) {
            erreur('jet.fortune.champ', `« ${nom} » se place dans « ${fortune.champ} », absent de la fiche : les boutons n'auraient rien à compter.`);
        }
        const entiers = [fortune.max, fortune.relance, fortune.reussite].every(n => Number.isInteger(n) && n > 0);
        if (!entiers) {
            erreur('jet.fortune', `« ${nom} » : le maximum, le prix de la relance et celui de la réussite sont des nombres entiers positifs.`);
        } else if (fortune.relance > fortune.max || fortune.reussite > fortune.max) {
            avertir('jet.fortune', `« ${nom} » coûte plus que son maximum : un des deux boutons ne s'offrira jamais.`);
        }
    }

    if (driver.jet?.cible && !(driver.jet.cible.mecanique in MECANIQUES_DE_CIBLE)) {
        erreur(
            'jet.cible.mecanique',
            `« ${driver.jet.cible.mecanique} » n'est pas une mécanique connue. Les seules ` +
            `admises sont : ${Object.keys(MECANIQUES_DE_CIBLE).join(', ')}. Une mécanique porte ` +
            'une table transcrite d\'un livre ; elle ne s\'invente pas depuis un nom.',
        );
    }

    /*
      **Une cible sans caractéristique ne calcule rien.**

      Relevé le 2026-08-22, à la première dérivation qui ait produit une cible :
      le pilote portait `jet.cible` avec sa mécanique et son ajustement, et
      AUCUNE caractéristique — l'ordonnée de la table. Le panneau aurait lu zéro,
      multiplié zéro, et annoncé 0 % de chances sur chaque jet. *Un pourcentage
      faux ne se plaint de rien.*

      C'est une erreur et non un avertissement : sans ordonnée, la mécanique n'a
      littéralement rien à croiser.
    */
    if (driver.jet?.cible && !driver.jet.cible.caracteristique?.sectionId) {
        erreur(
            'jet.cible.caracteristique',
            'La cible se calcule en croisant une caractéristique et un ajustement, et le pilote '
            + 'ne dit pas où lire la caractéristique. Le jet vaudrait zéro pour cent, quel que '
            + 'soit le personnage.',
        );
    }

    /*
      **Les deux façons de dire la cible ne cohabitent pas.** Elles répondent à
      la même question, et le panneau fait gagner la mécanique — donc un seuil
      déclaré à côté serait un travail perdu, silencieusement. On avertit plutôt
      qu'on interdit : le pilote reste jouable, et c'est la revue qui tranche.
    */
    if (driver.jet?.cible && (driver.jet.seuil ?? []).length > 0) {
        avertir(
            'jet.seuil',
            'Le pilote déclare une cible calculée ET un seuil additionné. C\'est la cible qui ' +
            'décide, et le seuil ne sera jamais lu : si le jeu croise ses valeurs sur une table, ' +
            'vide « jet.seuil » ; s\'il les additionne, retire « jet.cible ».',
        );
    }

    if (driver.dice?.defaultDice && /^0+d/i.test(driver.dice.defaultDice)) {
        erreur('dice.defaultDice', `« ${driver.dice.defaultDice} » ne lance aucun dé.`);
    }

    /*
      **Le moteur de dés, et les deux façons de le manquer.**

      `DiceBoard` et `RemoteDicePad` lisent `dice.engine` pour choisir leur
      mode, et retombent sur `standard` quand il ne dit rien. La dérivation
      d'Alien du 2026-08-13 l'a laissé vide : `DiceEngine.rollYZE`, qui compte
      les six et distingue les dés d'équipement, n'aurait jamais été appelé, et
      la table aurait lancé des dés génériques toute une séance sans un mot.

      L'autre façon est pire, et l'exemple de l'invite la rend probable : y
      recopier le `2d20` de Dune sur un jeu qui lance des d6. Un moteur faux ne
      se signale pas davantage qu'un moteur absent — mais lui, on peut le
      confondre, parce que la famille du moteur dit les faces qu'elle lance.
    */
    const moteur = driver.dice?.engine as string | undefined;
    if (moteur !== undefined && !MOTEURS_CONNUS.includes(moteur as MoteurDeDes)
        && !ALIAS_DE_MOTEUR.includes(moteur)) {
        erreur(
            'dice.engine',
            `« ${moteur} » n'est pas un moteur connu (${MOTEURS_CONNUS.join(', ')}). ` +
            'Le pupitre de dés retombera sur son mode standard.',
        );
    } else if (moteur === undefined && driver.jet?.reserve) {
        /*
          **On n'avertit que là où l'absence est forcément un manque.**

          `standard` est le défaut, et pour un jeu qui lance un d20 contre une
          difficulté, il est juste : un pilote sans `engine` n'est pas un
          pilote fautif. Mais **un jeu qui compose une réserve n'est jamais
          standard** — c'est précisément ce que `standard` ne sait pas faire.
          Le déclencheur est donc la réserve, pas l'absence toute seule.

          La première version avertissait dès que `dice` existait, et deux
          contrôles justes se sont mis à crier sur des pilotes d'essai qui ne
          demandaient rien. Un contrôle qui crie à tort finit ignoré, et
          emporte les vrais avec lui.
        */
        avertir(
            'dice.engine',
            'Le jet compose une réserve de dés, mais aucune famille de moteur n\'est nommée : le ' +
            'pupitre de dés et la tablette retomberont sur leur mode standard, qui ne sait pas ' +
            'lancer de réserve. Un jeu à réserve de d6 dont on compte les six se dit « yze ».',
        );
    }

    /*
      Les dés échelonnés n'ont pas de faces de moteur : chaque dé prend celles
      de sa lettre sur la fiche. Comparer `yze` (d6) à la réserve d'un tel
      pilote reprochait une incohérence qui ne se lance nulle part (2026-10-13).
    */
    const facesAttendues = moteur && !driver.jet?.desEchelonnes ? FACES_DU_MOTEUR[moteur] : undefined;
    const facesObservees = facesLancees(driver);
    if (facesAttendues !== undefined && facesObservees !== undefined
        && facesObservees !== facesAttendues) {
        erreur(
            'dice.engine',
            `Le moteur « ${moteur} » lance des dés à ${facesAttendues} faces, mais le jet en ` +
            `compose à ${facesObservees}. L'un des deux est recopié de l'exemple.`,
        );
    }

    /*
      **Une Sauvegarde se lance SOUS la caractéristique**, par définition
      (2026-09-30). Un pilote qui la dit « supérieur ou égal » se contredit : le
      pupitre suivrait le moteur, la fiche suivrait le sens, et les deux
      rendraient des verdicts inverses sur le même jet.
    */
    if (moteur === 'sauvegarde' && driver.jet?.sens === 'superieur-ou-egal') {
        erreur(
            'jet.sens',
            'Le moteur « sauvegarde » lance un d20 SOUS la caractéristique, mais le jet est déclaré '
            + '« superieur-ou-egal ». Le sens doit valoir « sous-ou-egal ».',
        );
    }

    if (driver.jet?.reserve && driver.jet.reserve.max < 1) {
        /*
          **Une réserve vide ne veut pas dire la même chose partout.**

          *Relevé sur la revue de David le 2026-08-29.* Un jeu à dés échelonnés
          n'a pas de réserve : sa poignée vient des composantes, une par dé. Une
          réserve à zéro y est un **champ mort**, pas une panne — et lui dire
          « le panneau n'aurait rien à lancer » est faux, il a exactement ses
          deux dés. *Un contrôle qui se trompe est pire qu'un contrôle absent* :
          il envoie corriger ce qui marche.
        */
        avertir(
            'jet.reserve',
            driver.jet.desEchelonnes
                ? 'Réserve vide à côté de dés échelonnés : ces jeux n\'ont pas de réserve, leur '
                  + 'poignée vient des composantes. Le jet fonctionne ; retirer « jet.reserve » '
                  + 'évite un champ mort — et un champ mort qu\'on laisse finit par être rempli.'
                : `Réserve de ${driver.jet.reserve.base} à ${driver.jet.reserve.max} dés : le panneau de `
                  + 'jet n\'aurait rien à lancer.',
        );
    }

    /*
      **Aucune voie de résolution : le panneau ne saura pas quoi faire.**

      Les trois voies — additionner un seuil, croiser une table, lancer des dés
      échelonnés — plus la réserve pure d'Alien : un pilote qui n'en déclare
      aucune n'a rien à lancer, et l'écran le montrera vide sans dire pourquoi.
      *C'est le contrôle qui manquait pour répondre « la dérivation a-t-elle
      pris ? » d'un coup d'œil, au lieu d'ouvrir une fiche de personnage.*
    */
    if (driver.jet && !driver.jet.seuil?.length && !driver.jet.cible
        && !driver.jet.desEchelonnes && !driver.jet.reserve) {
        erreur(
            'jet',
            'Ce pilote ne dit pas COMMENT un jet se résout : ni seuil additionné, ni cible '
            + 'calculée, ni dés échelonnés, ni réserve. Le panneau de jet n\'aura rien à composer.',
        );
    }

    if (driver.dice?.logic && !LOGIQUES_CONNUES.includes(driver.dice.logic)) {
        erreur(
            'dice.logic',
            `« ${driver.dice.logic} » n'est pas une logique connue du moteur ` +
            `(${LOGIQUES_CONNUES.join(', ')}).`,
        );
    }

    /*
      **Ce contrôle avait raison et n'avait jamais été lancé sur le bon couple.**

      Relevé le 2026-08-15 sur l'état réel de David : son pilote Dune vise les
      sections `competences` et `principes` — les identifiants du gabarit de
      référence livré dans le code — alors qu'il est attaché à *sa* fiche à lui,
      où elles s'appellent `stats` et `principles`. Les deux menus du panneau de
      jet étaient vides, et l'écran lui reprochait de n'avoir rien choisi.

      Un pilote écrit à la main, importé, ou dont on renomme les sections après
      coup ne repasse jamais devant la Forge : *une vérification qui ne tourne
      qu'à la naissance ne protège que du premier jour.* Le panneau de jet
      résout donc lui aussi, à l'exécution.

      Le message, lui, nomme désormais la section qui répond — corriger un
      pilote suppose de savoir par quoi remplacer, et c'est l'outil qui le sait.
    */
    const composantesDuJet: [string, NonNullable<GameDriver['jet']>['seuil']][] = [
        ['jet.seuil', driver.jet?.seuil],
        /*
          **La cible calculée hérite des deux contrôles, et ce n'est pas un
          hasard.** Son ajustement se lit sur la fiche exactement comme un
          seuil : il peut désigner une section absente, et il peut en désigner
          douze fois la même — ce qui est précisément le défaut sorti de la
          dérivation de Rêves de Dragons, « Compétence 1 » à « Compétence 12 ».
          Verser la liste ici plutôt que d'écrire un contrôle jumeau, c'est
          garantir qu'ils ne divergeront pas.
        */
        ['jet.cible.caracteristique', driver.jet?.cible?.caracteristique ? [driver.jet.cible.caracteristique] : []],
        ['jet.cible.ajustement', driver.jet?.cible?.ajustement],
        // Même contrôle sur la réserve depuis le 2026-08-15 : elle se compose
        // désormais depuis la fiche, donc elle peut la manquer de la même façon.
        ['jet.reserve.composantes', driver.jet?.reserve?.composantes],
        // La seconde poule — les dés de stress d'Alien — se lit sur la fiche
        // comme les autres, donc elle peut la manquer comme les autres.
        ['jet.reserve.secondaire.composantes', driver.jet?.reserve?.secondaire?.composantes],
        // La compétence d'un jet gardé (Crimes) se retient sur la fiche, comme les autres.
        ['jet.garde.competence', driver.jet?.garde?.competence ? [driver.jet.garde.competence] : []],
    ];
    composantesDuJet.forEach(([ou, liste]) => (liste ?? []).forEach((composante, i) => {
        /*
          **Une entrée peut être vide, ou n'être pas une composante du tout.**
          Le type promet un objet avec un `sectionId` ; le pilote vient d'un
          modèle de langage, et le 2026-08-22 il a rendu une cible sans
          caractéristique. `undefined.sectionId` a fait tomber TOUTE la Revue du
          Pilote — *l'écran qui existe pour signaler ce genre de défaut, mis hors
          service par le défaut qu'il devait nommer.*

          On le dit et on continue : les autres constats de la revue valent
          toujours, et c'est justement quand un pilote est mauvais qu'on a le
          plus besoin de les lire.
        */
        if (!composante || typeof composante !== 'object' || !composante.sectionId) {
            erreur(
                `${ou}[${i}]`,
                'Cette entrée ne désigne aucune section de la fiche : le panneau de jet ne pourrait '
                + 'rien proposer au joueur. Elle se retire, ou elle se complète.',
            );
            return;
        }
        /*
          **Chaque section déclarée se vérifie, pas seulement la première.**
          Depuis le 2026-08-23 une composante peut nommer plusieurs sous-groupes
          — chez Rêves de Dragons les compétences y sont découpées. Ne contrôler
          que `sectionId` laisserait un sous-groupe fantôme passer sans un mot :
          le menu serait simplement plus court, et *un menu plus court qu'il ne
          devrait est indiscernable d'un menu complet.*
        */
        (composante.sectionsSupplementaires ?? []).forEach((nom, j) => {
            if (!nom) {
                erreur(
                    `${ou}[${i}].sectionsSupplementaires[${j}]`,
                    "Cette entrée supplémentaire est vide : elle ne désigne aucun sous-groupe. "
                    + 'Elle se retire, ou elle se nomme.',
                );
                return;
            }
            if (idsDeSections.has(nom)) return;
            const trouvee = sectionDeLaComposante(
                sections as SheetSection[], { ...composante, sectionId: nom, label: nom },
            ).section;
            erreur(
                `${ou}[${i}].sectionsSupplementaires[${j}]`,
                `« ${nom} » n'est pas une section de la fiche : ce sous-groupe de `
                + `« ${composante.label} » n'apparaîtra pas dans le menu du joueur.`
                + (trouvee
                    ? ` La fiche nomme « ${trouvee.label || trouvee.id} » (${trouvee.id}) — c'est sans doute elle.`
                    : ' Aucune section ne lui ressemble.'),
            );
        });

        if (idsDeSections.has(composante.sectionId)) return;

        const { section } = sectionDeLaComposante(sections as SheetSection[], composante);
        erreur(
            `${ou}[${i}].sectionId`,
            /*
              **Le label se cite, il ne se décline pas.** Le message écrivait
              « nulle part où choisir sa » suivi du label en minuscules, ce qui
              donnait *« nulle part où choisir sa état général »* sur Rêves de
              Dragons le 2026-08-21. Un accord grammatical demande un genre que
              rien ici ne connaît ; le citer entre guillemets n'en demande aucun,
              et rend au passage le label tel que le pilote le porte.
            */
            `« ${composante.sectionId} » n'est pas une section de la fiche : le joueur n'aurait `
            + `nulle part où choisir « ${composante.label} ».`
            + (section
                ? ` La fiche nomme « ${section.label || section.id} » (${section.id}) — c'est `
                  + 'sans doute elle.'
                /*
                  **Quand RIEN ne ressemble, le remède n'est pas de chercher
                  mieux : c'est souvent qu'il ne fallait pas d'entrée du tout.**

                  Relevé sur Rêves de Dragons le 2026-08-21. Le modèle a créé une
                  composante « Les difficultés » et une « Fonctionnement » —
                  deux titres de chapitre du livre — parce que la règle du jeu
                  fait bel et bien s'ajouter une difficulté et un malus d'état
                  général. Ce sont des valeurs qui s'additionnent, mais **aucune
                  des deux ne se lit sur la fiche du joueur** : la difficulté est
                  fixée par le meneur (`jet.difficulte`), le malus se calcule sur
                  les jauges. Sans cette phrase, le meneur part chercher une
                  section qui n'a aucune raison d'exister.
                */
                : ' Aucune section ne lui ressemble. Si cette valeur ne se lit pas sur la fiche '
                  + "du joueur — une difficulté que le meneur fixe, un malus qui se calcule —, "
                  + "c'est l'entrée elle-même qui est de trop."),
        );
    }));

    /*
      **Plusieurs composantes sur la MÊME section : une somme là où le jeu
      offre un choix.**

      Relevé sur Cthulhu Hack le 2026-08-17, et c'est l'invite qui l'avait
      commandé — elle exigeait que les six Sauvegardes figurent dans
      `jet.seuil`. Or une composante est un TERME D'UNE SOMME, et l'alternative
      se joue dans sa section : *« le joueur retient un champ de cette
      section »*. Les six y étaient donc additionnées — le panneau réclamait les
      six menus, `LANCER` restait mort, et un joueur patient aurait obtenu un
      seuil de 60 pour un d20.

      Deux termes pris sur la même section restent concevables — un jeu peut
      demander la somme de deux attributs — donc on avertit, on n'interdit pas.
      *Un contrôle qui se trompe est pire qu'un contrôle absent.*

      Le vrai signe, c'est la répétition : deux composantes visant la même
      section décrivent presque toujours des valeurs entre lesquelles on
      choisit, jamais des valeurs qu'on ajoute.
    */
    composantesDuJet.forEach(([ou, liste]) => {
        /*
          Vampire (2026-11-17) : le second trait peut être un attribut, et les deux
          s'additionnent bel et bien — « Force + Force pour soulever une lourde poutre »,
          « Résolution + Sang-froid servant à résister à beaucoup de disciplines » (p. 118).
          Le cas que ce contrôle craint est ici la règle du jeu.
        */
        if (ou === 'jet.reserve.composantes' && driver.jet?.vampire) return;
        const parSection = new Map<string, string[]>();
        for (const composante of liste ?? []) {
            // Même garde que la boucle précédente, et pour la même raison : une
            // entrée peut être vide. Elle y est déjà signalée — ici, on passe.
            if (!composante?.sectionId) continue;
            /*
              **Toutes les sections déclarées comptent, pas seulement la
              principale.** Deux composantes qui se recouvrent sur un
              sous-groupe portent exactement le même défaut : le joueur pourrait
              y prendre deux fois la même compétence, et elles s'ADDITIONNENT.
            */
            const declarees = [composante.sectionId, ...(composante.sectionsSupplementaires ?? [])];
            for (const nom of new Set(declarees.filter(Boolean))) {
                parSection.set(nom, [...(parSection.get(nom) ?? []), composante.label || composante.id]);
            }
        }
        for (const [sectionId, labels] of parSection) {
            if (labels.length < 2) continue;
            const nom = sections.find(s => s.id === sectionId)?.label || sectionId;
            avertir(
                ou,
                `${labels.length} composantes lisent la même section « ${nom} » — ` +
                `${labels.join(', ')} — et elles s'ADDITIONNENT. Si le joueur n'en jette qu'une à ` +
                'la fois, il en faut UNE SEULE : c\'est la section qui offre le choix, et le menu ' +
                'proposera tous ses champs. Six Sauvegardes additionnées donneraient un seuil que ' +
                'le jeu n\'a jamais eu, et le panneau exigerait les six avant de lancer.',
            );
        }
    });

    const reserve = driver.jet?.reserve;
    /*
      **Les bornes de la réserve se comptent en nombres ; sa composition, elle,
      a désormais un endroit pour vivre.**

      Relevé sur Alien le 2026-08-12 : `base: "attribut+comp_level"`. Le modèle
      voulait dire « la réserve vaut attribut plus compétence » — la bonne
      mécanique, écrite là où le panneau attendait un entier, faute de champ
      pour l'exprimer. L'invite lui commandait ensuite d'y renoncer : *« en
      NOMBRES et jamais en formule »*. **C'est l'outil qui ordonnait de perdre
      la règle**, comme la consigne du zigzag sur les portées.

      Depuis le 2026-08-15, `jet.reserve.composantes` porte cette composition,
      exactement comme `jet.seuil` porte celle du seuil. Le contrôle reste — une
      formule dans `base` ne lancerait toujours rien — mais son message dit
      maintenant où écrire la règle au lieu de la condamner.
    */
    for (const borne of ['base', 'max', 'faces'] as const) {
        const valeur = reserve?.[borne] as unknown;
        if (reserve && valeur !== undefined && typeof valeur !== 'number') {
            erreur(
                `jet.reserve.${borne}`,
                `« ${String(valeur)} » n'est pas un nombre. Les bornes de la réserve se comptent ` +
                "en dés. Si le jeu compose sa réserve depuis la fiche — « autant de dés que " +
                "l'attribut plus la compétence » —, cela s'écrit dans " +
                '`jet.reserve.composantes`, une par valeur invoquée, comme pour le seuil.',
            );
        }
    }
    if (reserve?.ressource && !ressources.has(reserve.ressource)) {
        erreur(
            'jet.reserve.ressource',
            `« ${reserve.ressource} » paie les dés supplémentaires mais n'est déclarée dans aucune ` +
            'ressource de table : le panneau de jet ne saurait rien débiter.',
        );
    }

    // ---- L'ordre d'action ---------------------------------------------------
    /*
      Relevé sur Alien le 2026-08-12 :

          "initiative": "ordre croissant des numéros", "initiativeSort": "croissant"

      Le premier doit être un **objet** — `OrdreDuTour` y lit un mode, un prix
      de rétention, un plafond d'activations —, et le second n'accepte que deux
      valeurs. Une phrase à la place d'un descripteur ne fait pas planter
      l'écran de combat : elle le fait retomber sur son comportement par
      défaut, sans rien dire. Alien tire des cartes numérotées, et le pilote a
      un `initiativeCards` pour ça.
    */
    if (driver.combat?.initiative !== undefined && typeof driver.combat.initiative !== 'object') {
        erreur(
            'combat.initiative',
            `« ${String(driver.combat.initiative)} » est une phrase, pas un descripteur d'ordre ` +
            "d'action. Un jeu qui tire des cartes numérotées se décrit par `initiativeCards`.",
        );
    }

    const modeDInitiative = typeof driver.combat?.initiative === 'object' ? driver.combat.initiative?.mode : undefined;
    if (modeDInitiative !== undefined && !['formule', 'alternance', 'paquet', 'phases', 'rangs-d-action'].includes(modeDInitiative)) {
        erreur('combat.initiative.mode', `« ${String(modeDInitiative)} » n'est pas un ordre d'action connu : formule, alternance (Dune), paquet (Torg), phases (Rêve de Dragon) ou rangs-d-action (RuneQuest).`);
    }
    // RuneQuest (RQ-A4, 2026-11-03) : les rangs d'action lisent la DEX, les RA de DEX et de TAI, et les armes du jet.
    const rangs = driver.combat?.rangsDAction;
    if (modeDInitiative === 'rangs-d-action' && !rangs) {
        erreur('combat.rangsDAction', "Le mode « rangs-d-action » lit le RA de DEX sur la fiche : déclarer `combat.rangsDAction`.");
    }
    if (rangs) {
        if (rangs.mecanique !== 'runequest') erreur('combat.rangsDAction.mecanique', `« ${String(rangs.mecanique)} » n'est pas une règle de rangs d'action connue. La seule admise est : runequest.`);
        for (const cle of ['dex', 'raDex', 'raTai'] as const) {
            const champ = rangs[cle];
            if (champ && !tousLesChamps.has(champ)) erreur(`combat.rangsDAction.${cle}`, `Les rangs d'action lisent « ${champ} », absent de la fiche.`);
        }
    }
    // Torg : Inspiration et Fatigués de la carte d'Action ajoutent ou retirent du Choc.
    if (modeDInitiative === 'paquet' && !driver.combat?.dommages?.choc) {
        avertir('combat.initiative.mode', "Le Paquet d'Action applique Inspiration et Fatigués au Choc, mais le pilote ne déclare pas où il vit (`combat.dommages.choc`) : ces deux boutons ne feront rien.");
    }

    // Torg : la main de Cartes du Destin que « Fin de scène » complète.
    const mainDuDestin = driver.cartesDuDestin;
    if (driver.torg) {
        for (const [famille, cases] of Object.entries({ atouts: driver.torg.atouts, capacites: driver.torg.capacites, etats: driver.torg.etats })) {
            for (const [nom, champ] of Object.entries(cases ?? {})) {
                const f = sections.flatMap(s => s.fields ?? []).find(f => f.id === champ);
                if (!f || f.type !== 'checkbox') erreur(`torg.${famille}.${nom}`, `« ${String(champ)} » doit désigner une case à cocher de la fiche ; un texte libre n'accorde aucune capacité.`);
            }
        }
        for (const nom of ['raison', 'sciencesHumaines'] as const) {
            if (!tousLesChamps.has(driver.torg[nom])) erreur(`torg.${nom}`, `« ${driver.torg[nom]} » n'est pas un champ de la fiche.`);
        }
    }
    if (mainDuDestin !== undefined && !(Number.isInteger(mainDuDestin?.taille) && mainDuDestin.taille > 0)) {
        erreur('cartesDuDestin.taille', `« ${String(mainDuDestin?.taille)} » n'est pas une taille de main : un entier positif (4 chez Torg, 5 sous la Loi de l'Héroïsme).`);
    }

    /*
      **Les cosms et leurs Lois** (Torg, 2026-10-14). Un identifiant sert de clé
      à la scène et à la campagne : deux pareils, et l'un des deux ne se choisit
      plus. Une mécanique se NOMME dans une liste fermée ; la Loi de la Magie dit
      quelles compétences elle touche, et où s'écrit le Choc.
    */
    const MECANIQUES_DE_LOI = ['heroisme', 'action', 'perseverance', 'magie', 'tenacite', 'souffrance', 'domination'];
    const vus = new Set<string>();
    (driver.cosms ?? []).forEach((cosm, i) => {
        if (!cosm.id || vus.has(cosm.id)) erreur(`cosms[${i}].id`, `« ${cosm.id} » : chaque cosm a un identifiant, et un seul cosm le porte.`);
        vus.add(cosm.id);
        (cosm.lois ?? []).forEach((loi, j) => {
            const ou = `cosms[${i}].lois[${j}]`;
            if (loi.mecanique !== undefined && !MECANIQUES_DE_LOI.includes(loi.mecanique)) {
                erreur(`${ou}.mecanique`, `« ${String(loi.mecanique)} » n'est pas une mécanique connue. Les seules sont : ${MECANIQUES_DE_LOI.join(', ')}.`);
            }
            if (loi.mecanique === 'magie') {
                if (!loi.competences?.length) erreur(`${ou}.competences`, 'La Loi de la Magie doit nommer les compétences magiques de la fiche.');
                for (const champ of loi.competences ?? []) {
                    if (!tousLesChamps.has(champ)) avertir(`${ou}.competences`, `« ${champ} » est absent de la fiche : la Loi ne s'y appliquera jamais.`);
                }
                if (!driver.jet?.torg?.choc) avertir(`${ou}.mecanique`, 'La Loi de la Magie écrit le Choc sur la fiche : « jet.torg.choc » doit dire où.');
            }
        });
    });
    /* Les limites de Blessures des adversaires recoupent les cases du jeu : sans cases, rien à recouper. */
    (driver.combat?.limitesDeBlessures ?? []).forEach((limite, i) => {
        if (!(Number.isInteger(limite.blessures) && limite.blessures >= 0)) {
            erreur(`combat.limitesDeBlessures[${i}].blessures`, `« ${String(limite.blessures)} » n'est pas un nombre de Blessures : un entier, 0 pour un sbire (« — »).`);
        }
    });
    if (driver.combat?.limitesDeBlessures?.length && !driver.combat.casesDeSante) {
        erreur('combat.limitesDeBlessures', 'Les limites de Blessures recoupent « combat.casesDeSante », que le pilote ne déclare pas.');
    }
    if (driver.jet?.torg?.choc && !tousLesChamps.has(driver.jet.torg.choc)) {
        avertir('jet.torg.choc', `Le Choc se lit dans « ${driver.jet.torg.choc} », absent de la fiche.`);
    }

    const tri = driver.combat?.initiativeSort;
    if (tri !== undefined && tri !== 'asc' && tri !== 'desc') {
        erreur('combat.initiativeSort', `« ${String(tri)} » n'est ni « asc » ni « desc ».`);
    }

    /*
      **Une phrase se reproche UNE FOIS.** Sans ce garde, une règle rédigée
      produit un reproche par mot : vingt lignes rouges pour un seul défaut,
      relevé sur Rêves de Dragons le 2026-08-21. Et le reproche par mot est
      trompeur autant que long — il envoie chercher un champ nommé « une »,
      alors que le défaut est que rien ici n'est une formule.
    */
    const formule = driver.combat?.initiativeFormula ?? '';
    if (formule.trim() && estUnePhrase(formule)) {
        erreur(
            'combat.initiativeFormula',
            `« ${formule} » est une phrase, pas une formule. Attendu une expression sur les `
            + 'identifiants de champs de la fiche — « agilite / 2 + melee + 1d6 ». Telle quelle, le '
            + "bouton « Jet Système » s'affiche et le jet part quand même, sur des valeurs que "
            + 'personne ne peut fournir.',
        );
    } else {
        for (const champ of champsInvoques(formule)) {
            if (champInvoque(champ)) continue;
            erreur(
                'combat.initiativeFormula',
                `La formule « ${formule} » invoque « ${champ} », qui n'est un champ d'aucune `
                + `section.${suggestionDeChamp(champ)}`,
            );
        }
    }

    /*
      **La santé de départ se lit sur la fiche, donc elle peut la manquer.**
      Une formule qui invoque un champ inexistant vaut zéro à l'évaluation, et
      chaque personnage naîtrait avec le minimum — un mourant à la création,
      sans qu'aucun écran ne le signale. Même contrôle que pour l'initiative,
      et pour la même raison.
    */
    const formuleDeSante = driver.combat?.santeDeDepart ?? '';
    // Même garde que l'initiative : une règle rédigée crierait ici autant de
    // fois qu'elle a de mots, et pour la même raison inutile.
    const santeEstUnePhrase = !!formuleDeSante.trim() && estUnePhrase(formuleDeSante);
    if (santeEstUnePhrase) {
        erreur(
            'combat.santeDeDepart',
            `« ${formuleDeSante} » est une phrase, pas une formule. Attendu une expression sur `
            + "les identifiants de champs de la fiche — « (taille + constitution) / 2 ». Telle "
            + "quelle, elle ne s'évaluera jamais et la santé de départ restera sans effet.",
        );
    }
    for (const champ of santeEstUnePhrase ? [] : champsInvoques(formuleDeSante)) {
        const reel = champInvoque(champ);
        if (!reel) {
            erreur(
                'combat.santeDeDepart',
                `La santé de départ « ${formuleDeSante} » invoque « ${champ} », qui n'est un champ `
                + "d'aucune section de la fiche : chaque personnage naîtrait au minimum."
                + suggestionDeChamp(champ),
            );
            continue;
        }
        /*
          **Un champ existant ne suffit pas : il faut qu'il porte un NOMBRE.**

          Relevé sur Cthulhu Hack le 2026-08-17. La dérivation a proposé
          `santeDeDepart: "dé_de_vie + 8"` — et le « dé de vie » de ce jeu est
          une taille de dé, `d6` ou `d8`, pas un entier. `"d8" + 8` n'est pas une
          addition.

          Ce que ça coûte : rien de visible. `santeDeDepart` refuse un champ
          illisible et rend `null`, l'appelant garde son comportement — donc la
          santé de départ ne s'applique **jamais**, sans un mot. C'est le pire
          endroit où poser une valeur fausse : celui où elle ne fait rien.

          Le type se lit sur la fiche, donc le contrôle peut trancher ici plutôt
          que d'attendre la première création de personnage.
        */
        const type = typeDuChamp.get(reel);
        if (type && !TYPES_NUMERIQUES.has(type)) {
            erreur(
                'combat.santeDeDepart',
                `La santé de départ « ${formuleDeSante} » invoque « ${champ} », qui est un champ ` +
                `« ${type} » et non un nombre. La formule ne s'évaluera jamais, et la santé de ` +
                'départ restera sans effet — silencieusement.',
            );
        }
    }

    // ---- La mise hors de combat --------------------------------------------
    const modele = driver.combat?.defaultHealthType as string | undefined;
    if (modele !== undefined && !MODELES_DE_SANTE.includes(modele as HealthSystemType)) {
        erreur(
            'combat.defaultHealthType',
            `« ${modele} » n'est pas un modèle de santé connu (${MODELES_DE_SANTE.join(', ')}). ` +
            "Le nom que la fiche donne à sa section de santé n'en est pas un : c'est la façon dont " +
            'les dégâts se comptent qu\'il faut nommer ici — des points, une horloge, des cases, ' +
            'des blessures, une anatomie.',
        );
    }

    const tache = driver.combat?.tacheDeDefaite;
    if (tache) {
        /*
          **La tâche de défaite l'emporte en séance, quoi que dise le modèle de
          santé.** `santeSelonLeSysteme` la consulte dès qu'un combattant a une
          fiche et rend alors `horlogeDeDefaite`, c'est-à-dire une horloge —
          `type: 'clocks'` en dur. Un pilote qui déclare `hp` *et* une tâche ne
          fait donc pas ce qu'il annonce : la jauge de la fiche n'est jamais
          lue, et personne ne le dit.

          Relevé sur Alien le 2026-08-14 : `defaultHealthType: "hp"` avec
          `tacheDeDefaite: {seuil:{min:0,max:0}}`, un objet croupion sans
          section ni progression. Chaque personnage serait entré en combat avec
          une horloge à **zéro segment**.

          La tâche est le mécanisme des jeux qui n'ont PAS de points de vie —
          Dune remplace sa jauge par une tâche étendue, et déclare `clocks` en
          conséquence. Un jeu qui compte des points de vie l'omet.
        */
        const modeleDeSante = driver.combat?.defaultHealthType;
        if (modeleDeSante && modeleDeSante !== 'clocks') {
            erreur(
                'combat.tacheDeDefaite',
                `Le pilote déclare le modèle de santé « ${modeleDeSante} » mais porte aussi une ` +
                "tâche de défaite, qui impose une horloge dès qu'un combattant a une fiche. C'est " +
                "la tâche qui l'emportera, et la jauge de la fiche ne sera jamais lue. La tâche de " +
                "défaite est le mécanisme des jeux SANS points de vie : un jeu qui en compte " +
                "l'omet entièrement.",
            );
        }

        /*
          **Ce que la séance lit, c'est le champ par défaut — pas la section.**

          `seuilDeDefaite` lit `champChoisi || champParDefaut`, et aucun écran
          ne propose encore de choisir : `sectionDuSeuil` n'est lue **nulle
          part** en séance. Le contrôle en faisait pourtant une erreur, et
          laissait passer le seul vrai défaut — un champ par défaut absent ou
          introuvable, qui met le seuil au minimum pour tout le monde. Relevé
          le 2026-10-13 : Dune, le pilote de référence, recevait une fausse
          erreur (`competences` au lieu de `stats`) alors que son champ
          `combat` se lit très bien.
        */
        const champDuSeuil = tache.champParDefaut;
        if (!champDuSeuil) {
            erreur(
                'combat.tacheDeDefaite.champParDefaut',
                'La tâche de défaite ne nomme pas le champ où lire son seuil : aucun écran ne propose ' +
                'encore de le choisir en séance, il retomberait donc sur son minimum pour tout le ' +
                "monde. Si le jeu n'a pas de tâche étendue de défaite, il faut l'omettre.",
            );
        } else if (!tousLesChamps.has(champDuSeuil)) {
            erreur(
                'combat.tacheDeDefaite.champParDefaut',
                `« ${champDuSeuil} » n'est un champ d'aucune section : le seuil de défaite retomberait ` +
                'sur son minimum pour tout le monde.',
            );
        }
        if (tache.sectionDuSeuil && !idsDeSections.has(tache.sectionDuSeuil)) {
            avertir(
                'combat.tacheDeDefaite.sectionDuSeuil',
                `« ${tache.sectionDuSeuil} » n'est pas une section de la fiche. Sans effet aujourd'hui ` +
                '— la séance lit le champ par défaut —, mais c\'est là que le meneur choisira la ' +
                'compétence défensive quand l\'écran le proposera.',
            );
        }
        // Un seuil de 0 à 0 met tout le monde hors de combat au premier coup.
        if (tache.seuil && tache.seuil.max < 1) {
            avertir(
                'combat.tacheDeDefaite.seuil',
                `Seuil de défaite de ${tache.seuil.min} à ${tache.seuil.max} : toute attaque ` +
                'réussie mettrait sa cible hors de combat.',
            );
        }
        if (champDuSeuil && tousLesChamps.has(champDuSeuil) && idsDeSections.has(tache.sectionDuSeuil)
            && !champsParSection.get(tache.sectionDuSeuil)?.has(champDuSeuil)) {
            // Même raison : la section ne servira qu'au choix à venir.
            avertir(
                'combat.tacheDeDefaite.champParDefaut',
                `« ${tache.champParDefaut} » n'appartient pas à la section « ${tache.sectionDuSeuil} ».`,
            );
        }
    }

    // ---- Les portées --------------------------------------------------------
    /*
      **Ce qu'on contrôle, et surtout ce qu'on ne contrôle pas.**

      Le signe du modificateur n'est pas arbitrable : Dune fait *monter* une
      difficulté avec la distance (0 → 4), Alien fait *descendre* un bonus de
      tir (0 → −3). Les deux sont justes, et l'outil suit l'état, il n'arbitre
      pas. On ne surveille donc ni le sens, ni les valeurs.

      **Et pas davantage la monotonie — c'est une erreur qu'on a faite.** Un
      contrôle posé le 2026-08-13 criait au « zigzag » sur `contact −3,
      courte 0, moyenne −1, longue −2, extreme −3`, en y voyant la signature
      d'un décalage d'un rang entre les bandes. Deux dérivations d'Alien ont été
      accusées ainsi. **Elles avaient raison toutes les deux** : la fiche des
      portées écrit exactement ces cinq valeurs, et le livre les justifie —
      tirer sur une cible collée à soi est difficile, tirer à un kilomètre
      aussi. La courbe en U est une forme de règle parfaitement ordinaire.

      Le contrôle a donc été retiré. Il condamnait un pilote juste, et la
      consigne jumelle ajoutée à l'invite aurait poussé le modèle à falsifier le
      jeu pour satisfaire l'outil. *Un contrôle qui crie à tort ne coûte pas
      seulement sa propre crédibilité : ici, il commandait de casser la règle.*

      Reste ce qui est vraiment invariant : une bande plus lointaine ne peut pas
      porter moins loin qu'une plus proche. Celui-là ne dépend d'aucun jeu.
    */
    const portees = driver.tactical?.ranges;
    if (portees) {
        const bandes = ORDRE_DES_PORTEES
            .map(nom => ({ nom, bande: portees[nom] }))
            .filter((b): b is { nom: typeof ORDRE_DES_PORTEES[number]; bande: NonNullable<typeof b.bande> } => !!b.bande);

        controlerLaFaconDeCompter(driver, bandes, tousLesChamps, erreur, avertir);

        // Dans un jeu à portée d'arme, les seuils des bandes à facteur ne servent pas : leur
        // ordre se contrôle sur les multiples et les rangs (`controlerLaFaconDeCompter`).
        if (driver.tactical?.mesure !== 'arme') for (let i = 1; i < bandes.length; i++) {
            const avant = bandes[i - 1];
            const apres = bandes[i];
            if (typeof avant.bande.maxUnits === 'number' && typeof apres.bande.maxUnits === 'number'
                && apres.bande.maxUnits < avant.bande.maxUnits) {
                erreur(
                    `tactical.ranges.${apres.nom}.maxUnits`,
                    `« ${apres.nom} » couvre ${apres.bande.maxUnits} unités quand « ${avant.nom} », ` +
                    `plus proche, en couvre ${avant.bande.maxUnits} : une bande plus lointaine ne ` +
                    'peut pas porter moins loin.',
                );
            }
        }

    }

    // ---- Les dommages selon la règle du jeu (Torg) --------------------------
    const dommages = driver.combat?.dommages;
    if (dommages) {
        if (dommages.mecanique !== 'torg') {
            erreur('combat.dommages.mecanique', `« ${String(dommages.mecanique)} » n'est pas une règle de dommages connue. La seule admise est : torg.`);
        }
        for (const [cle, quoi] of [['resistance', 'la Résistance'], ['choc', 'le Choc']] as const) {
            if (!tousLesChamps.has(dommages[cle])) {
                erreur(`combat.dommages.${cle}`, `Les dommages lisent ${quoi} dans « ${dommages[cle]} », absent de la fiche : chaque coup partirait de zéro.`);
            }
        }
    }

    // ---- Les coups localisés (RuneQuest, 2026-10-30) ------------------------
    const localises = driver.combat?.coupsLocalises;
    if (localises) {
        if (localises.mecanique !== 'runequest') {
            erreur('combat.coupsLocalises.mecanique', `« ${String(localises.mecanique)} » n'est pas une règle de coups localisés connue. La seule admise est : runequest.`);
        }
        const zones = Object.entries(localises.zones ?? {});
        if (zones.length === 0) erreur('combat.coupsLocalises.zones', "Aucune zone n'est déclarée : le panneau des coups localisés ne paraîtrait pas.");
        for (const [zone, champs] of zones) {
            if (!LOCALISATIONS.some(l => l.cle === zone)) {
                erreur(`combat.coupsLocalises.zones.${zone}`, `« ${zone} » n'est pas une localisation de la table du livre (${LOCALISATIONS.map(l => l.cle).join(', ')}).`);
            }
            for (const [cle, quoi] of [['pv', 'ses points de vie'], ['armure', 'son armure'], ['degats', 'ses dégâts reçus']] as const) {
                const champ = champs?.[cle];
                if (champ === undefined) {
                    if (cle !== 'armure') erreur(`combat.coupsLocalises.zones.${zone}.${cle}`, `La zone « ${zone} » ne dit pas où vivent ${quoi}.`);
                } else if (!tousLesChamps.has(champ)) {
                    erreur(`combat.coupsLocalises.zones.${zone}.${cle}`, `La zone « ${zone} » lit ${quoi} dans « ${champ} », absent de la fiche.`);
                }
            }
        }
    }

    // ---- Le combat spirituel (RuneQuest, pilote 2.4.0, 04/12/2026, § 315) ----
    const spirituel = driver.combat?.combatSpirituel;
    if (spirituel) {
        if (spirituel.mecanique !== 'runequest') {
            erreur('combat.combatSpirituel.mecanique', `« ${String(spirituel.mecanique)} » n'est pas une règle de combat spirituel connue. La seule admise est : runequest.`);
        }
        const lus = [['competence', 'la compétence de Combat spirituel'], ['pou', 'le POU'], ['cha', 'le CHA'], ['pm', 'les points de magie'],
            ['pmMax', 'le maximum de points de magie'], ['degats', 'les dégâts de combat spirituel'], ['danse', 'la Danse spirituelle'],
            // Pilote 2.5.0 (§ 316) : la Magie spirituelle où s'ajoute le sort appris, et sa limite (CHA).
            ['sorts', 'les sorts de magie spirituelle'], ['limite', 'la limite de magie spirituelle']] as const;
        for (const [cle, quoi] of lus) {
            const champ = spirituel[cle];
            if (champ === undefined) {
                if (['competence', 'pou', 'cha', 'pm'].includes(cle)) erreur(`combat.combatSpirituel.${cle}`, `Le combat spirituel ne dit pas où lire ${quoi}.`);
            } else if (!tousLesChamps.has(champ)) {
                erreur(`combat.combatSpirituel.${cle}`, `Le combat spirituel lit ${quoi} dans « ${champ} », absent de la fiche.`);
            }
        }
        // Pilote 2.7.0 (§ 325, 06/12/2026) : les esprits du Bestiaire de Glorantha.
        constats.push(...controlerLesEsprits(spirituel.esprits));
    }

    // ---- Degenesis : deux pistes de santé, l'initiative en succès (2026-10-30) ----
    const pistes = driver.combat?.pistesDeSante;
    if (pistes) {
        if (pistes.mecanique !== 'degenesis') {
            erreur('combat.pistesDeSante.mecanique', `« ${String(pistes.mecanique)} » n'est pas une règle de pistes de santé connue. La seule admise est : degenesis.`);
        }
        for (const [cle, quoi] of [['blessures', 'les Blessures superficielles'], ['traumatismes', 'les Traumatismes'], ['ego', "l'Égo"]] as const) {
            const champ = pistes[cle];
            if (champ !== undefined && !tousLesChamps.has(champ)) {
                erreur(`combat.pistesDeSante.${cle}`, `Les pistes de santé lisent ${quoi} dans « ${champ} », absent de la fiche.`);
            }
        }
        for (const cle of ['blessures', 'traumatismes'] as const) {
            if (!driver.combat?.statsToTrack?.find(s => s.fieldId === pistes[cle])?.max) {
                avertir(`combat.pistesDeSante.${cle}`, `« ${pistes[cle]} » n'a pas de maximum (statsToTrack[].max) : sans lui, la frontière entre les pistes ne se lit pas, et les dégâts suivent la jauge seule.`);
            }
        }
    }
    if (driver.combat?.initiativeEnReserve && !driver.combat.initiativeFormula?.trim()) {
        erreur('combat.initiativeEnReserve', "L'initiative en réserve lance autant de d6 que la formule d'initiative : elle est vide.");
    }
    /*
      Vampire V5 (2026-11-17) : le pilote forgé faisait de l'attribut et de la compétence un
      SEUIL par dé, sur une réserve de base à zéro — aucun dé lancé, et rien ne le disait.
      Le livre : un d10 par point de l'attribut et de la compétence, chaque 6 réussit, la
      Soif lue sur la fiche remplace des dés ordinaires (p. 118-120, 205).
    */
    const vamp = driver.jet?.vampire;
    if (vamp) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || !driver.jet?.reserve?.composantes?.length || facesLancees(driver) !== 10 || (driver.jet?.seuil ?? []).length) {
            avertir('jet.vampire', "Le bloc Vampire suppose une réserve de d10 composée de l'attribut et de la compétence, sans seuil composé (p. 118) : déclarer « reserve.composantes », « faces: 10 » et « sens: superieur-ou-egal ».");
        }
        if (driver.dice?.successThreshold !== undefined && driver.dice.successThreshold !== 6) {
            avertir('dice.successThreshold', 'Chaque d10 de Vampire réussit sur 6 ou plus (p. 119) : `dice.successThreshold` doit valoir 6.');
        }
        if (!vamp.soif || !tousLesChamps.has(vamp.soif)) erreur('jet.vampire.soif', `Vampire lit la Soif dans « ${vamp.soif ?? ''} », absent de la fiche : aucun dé de Soif ne serait lancé (p. 205).`);
        if (vamp.volonte && !tousLesChamps.has(vamp.volonte)) erreur('jet.vampire.volonte', `Vampire dépense la Volonté dans « ${vamp.volonte} », absent de la fiche.`);
        for (const j of vamp.jauges ?? []) {
            if (!tousLesChamps.has(j)) erreur('jet.vampire.jauges', `Le jet de jauge « ${j} » n'est pas un champ de la fiche.`);
        }
        if (driver.jet?.reserve?.cout?.length) {
            avertir('jet.reserve.cout', "Vampire n'achète pas de dés : la Volonté relance jusqu'à trois dés ordinaires après le jet (p. 122).");
        }
        /*
          Les dégâts case par case (17/11/2026, p. 126-127) : les champs des marques et les deux
          jauges doivent exister, et les jauges avoir leur maximum — sans lui, la porte des dégâts
          ne sait pas quand une jauge est pleine, et le coup suit la jauge seule.
        */
        if (vamp.degats) {
            const d = vamp.degats;
            for (const [cle, champ] of [['sante', d.sante], ['volonte', d.volonte], ['jaugeDeSante', d.jaugeDeSante]] as const) {
                if (!champ || !tousLesChamps.has(champ)) erreur(`jet.vampire.degats.${cle}`, `Les dégâts de Vampire lisent « ${champ ?? ''} », absent de la fiche (p. 126).`);
            }
            if (!vamp.volonte) erreur('jet.vampire.volonte', 'Les dégâts de Vampire tiennent aussi la Volonté : nommer `jet.vampire.volonte` (p. 126).');
            const principale = driver.combat?.statsToTrack?.find(s => s.isMainHP)?.fieldId;
            if (principale && principale !== d.jaugeDeSante) {
                avertir('jet.vampire.degats.jaugeDeSante', `La santé principale est « ${principale} », mais les dégâts de Vampire tiennent « ${d.jaugeDeSante} » : la jauge et les marques ne diraient pas la même chose.`);
            }
            for (const jauge of [d.jaugeDeSante, vamp.volonte].filter(Boolean) as string[]) {
                if (!driver.combat?.statsToTrack?.find(s => s.fieldId === jauge)?.max) {
                    avertir('combat.statsToTrack', `« ${jauge} » n'a pas de maximum (statsToTrack[].max) : sans lui, la jauge pleine ne se lit pas, et les dégâts suivent la jauge seule (p. 126).`);
                }
            }
            for (const champ of [vamp.puissance, ...(vamp.recuperationDeVolonte ?? []), ...Object.values(vamp.groupes ?? {}).flat()]) {
                if (champ && !tousLesChamps.has(champ)) erreur('jet.vampire', `Le bloc Vampire nomme « ${champ} », absent de la fiche.`);
            }
        }
    }
    const deg = driver.jet?.degenesis;
    if (deg) {
        if (driver.jet?.sens !== 'superieur-ou-egal' || !driver.jet?.reserve || facesLancees(driver) !== 6 || (driver.jet?.seuil ?? []).length) {
            avertir('jet.degenesis', 'Le bloc Degenesis suppose une réserve de d6 (attribut + compétence) réussis sur 4 ou plus, sans seuil composé (p. 18) : déclarer « reserve.composantes » et « sens: superieur-ou-egal ».');
        }
        if (driver.dice?.successThreshold !== 4) {
            avertir('dice.successThreshold', 'Chaque d6 de Degenesis réussit sur 4, 5 ou 6 (p. 18) : `dice.successThreshold` doit valoir 4.');
        }
        for (const [cle, quoi] of [['traumatismes', 'les Traumatismes'], ['ego', "l'Égo"]] as const) {
            const champ = deg[cle];
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`jet.degenesis.${cle}`, `Degenesis lit ${quoi} dans « ${champ} », absent de la fiche.`);
        }
        // DEG-A2 (2026-11-03) : l'attaque lit F, les armes, les armures et les défenses sur la fiche.
        const cbt = deg.combat;
        if (cbt) {
            const absent = (chemin: string, champ: string | undefined) => {
                if (champ && !tousLesChamps.has(champ)) erreur(`jet.degenesis.combat.${chemin}`, `L'attaque de Degenesis lit « ${champ} », absent de la fiche.`);
            };
            if (!cbt.force?.length) erreur('jet.degenesis.combat.force', 'F vaut PHY + Force (p. 103) : nommer ces deux champs.');
            cbt.force?.forEach((c, i) => absent(`force[${i}]`, c));
            if (!cbt.attaques?.length) erreur('jet.degenesis.combat.attaques', "Aucune compétence d'attaque : Corps à corps, Lutte, Armes à projectiles (p. 102).");
            cbt.attaques?.forEach((c, i) => absent(`attaques[${i}]`, c));
            cbt.aDistance?.forEach((c, i) => {
                if (!cbt.attaques?.includes(c)) erreur(`jet.degenesis.combat.aDistance[${i}]`, `« ${c} » tire, mais n'est pas une compétence d'attaque.`);
            });
            cbt.armes?.forEach((a, i) => (['nom', 'degats', 'maniabilite', 'proprietes'] as const).forEach(k => absent(`armes[${i}].${k}`, a[k])));
            cbt.armures?.forEach((a, i) => (['nom', 'valeur'] as const).forEach(k => absent(`armures[${i}].${k}`, a[k])));
            for (const [genre, champs] of Object.entries(cbt.defenses ?? {})) champs?.forEach((c, i) => absent(`defenses.${genre}[${i}]`, c));
            if (!cbt.defenses?.esquive?.length) erreur('jet.degenesis.combat.defenses.esquive', "L'esquive (AGI + Mobilité) est la défense contre toute attaque (p. 102) : la nommer.");
        }
        // DEG-A3 (2026-11-04) : la carte « Maxima » lit les branches et écrit l'Égo maximal.
        const max = deg.maxima;
        if (max) {
            const absent = (chemin: string, champ: string | undefined) => {
                if (champ && !tousLesChamps.has(champ)) erreur(`jet.degenesis.maxima.${chemin}`, `Les maxima de Degenesis lisent « ${champ} », absent de la fiche.`);
            };
            absent('ego.champ', max.ego?.champ);
            absent('ego.jauge', max.ego?.jauge);
            for (const [paire, bloc] of [['ego', max.ego], ['sporulations', max.sporulations]] as const) {
                if (!bloc) continue;
                if ((bloc.branches?.length ?? 0) < 2) erreur(`jet.degenesis.maxima.${paire}.branches`, `${paire === 'ego' ? 'Concentration ou Pulsions' : 'Foi ou Volonté'} : deux branches exclusives (p. 26).`);
                bloc.branches?.forEach((b, i) => { absent(`${paire}.branches[${i}].attribut`, b.attribut); absent(`${paire}.branches[${i}].competence`, b.competence); });
            }
            for (const [cle, bloc] of [['sporulations', max.sporulations], ['blessures', max.blessures], ['traumatismes', max.traumatismes]] as const) {
                if (!bloc) continue;
                if (!(driver.combat?.statsToTrack ?? []).some(s => s.fieldId === bloc.jauge)) {
                    avertir(`jet.degenesis.maxima.${cle}.jauge`, `« ${bloc.jauge} » n'est pas une jauge suivie (combat.statsToTrack) : la carte ne peut pas comparer son maximum.`);
                }
                if ('champs' in bloc) bloc.champs?.forEach((c, i) => absent(`${cle}.champs[${i}]`, c));
            }
        }
        // DEG-A5 (2026-11-04) : Sporulation, Brûlure et Potentiels lisent ces champs.
        const con = deg.contamination;
        if (con) {
            const absent = (chemin: string, champ: string | undefined) => {
                if (champ && !tousLesChamps.has(champ)) erreur(`jet.degenesis.contamination.${chemin}`, `La Sporulation et la Brûlure lisent « ${champ} », absent de la fiche.`);
            };
            absent('sporulations', con.sporulations);
            absent('ego', con.ego);
            absent('egoMax', con.egoMax);
            absent('physique', con.physique);
            con.resistance?.forEach((c, i) => absent(`resistance[${i}]`, c));
            con.attributs?.forEach((c, i) => absent(`attributs[${i}]`, c));
            for (const cle of ['mental', 'social', 'sens'] as const) con[cle]?.forEach((p, i) => p.forEach((c, j) => absent(`${cle}[${i}][${j}]`, c)));
            con.potentiels?.forEach((p, i) => { absent(`potentiels[${i}].nom`, p.nom); absent(`potentiels[${i}].niveau`, p.niveau); });
            if ((con.attributs?.length ?? 0) !== 6) avertir('jet.degenesis.contamination.attributs', 'La Discordia tire l’attribut au d6 (p. 190) : en nommer six.');
            if (!(driver.combat?.statsToTrack ?? []).some(s => s.fieldId === con.sporulations && s.max)) {
                avertir('jet.degenesis.contamination.sporulations', `« ${con.sporulations} » n'a pas de maximum (statsToTrack[].max) : les seuils et le test du Germe ne se calculent pas.`);
            }
        }
        // DEG-A4 (2026-11-04) : la réserve d'un adversaire en confrontation, attribut + une de ses compétences.
        deg.reserves?.forEach((r, i) => {
            if (!tousLesChamps.has(r.attribut)) erreur(`jet.degenesis.reserves[${i}].attribut`, `La confrontation lit « ${r.attribut} », absent de la fiche.`);
            r.competences?.forEach((c, j) => {
                if (!tousLesChamps.has(c)) erreur(`jet.degenesis.reserves[${i}].competences[${j}]`, `La confrontation lit « ${c} », absent de la fiche.`);
            });
        });
    }
    // ---- Shadowrun : Anarchy 2.0 : réserve, dés de risque, moniteur d'état (2026-10-31) ----
    const sr = driver.jet?.shadowrun;
    if (sr) {
        if (sr.table) for (const [cle, id] of Object.entries(sr.table)) {
            if (!driver.ressourcesDeTable?.some(r => r.id === id)) erreur(`jet.shadowrun.table.${cle}`, `Réserve Shadowrun « ${id} » absente du pilote.`);
        }
        if (sr.rigging && sr.rigging.resistance !== 'tableau-blessures') erreur('jet.shadowrun.rigging.resistance', 'La référence retenue est le tableau des blessures p. 69 : Structure ×1/×2/×3 + Blindage.');
        if (driver.jet?.sens !== 'superieur-ou-egal' || !driver.jet?.reserve || facesLancees(driver) !== 6 || (driver.jet?.seuil ?? []).length) {
            avertir('jet.shadowrun', 'Le bloc Shadowrun suppose une réserve de d6 (compétence + attribut), sans seuil composé (p. 64) : déclarer « reserve.composantes » et « sens: superieur-ou-egal ».');
        }
        if (driver.dice?.successThreshold !== 5) {
            avertir('dice.successThreshold', 'Chaque d6 de Shadowrun réussit sur 5 ou 6 (p. 64) : `dice.successThreshold` doit valoir 5.');
        }
        if ((driver.jet?.reserve?.cout ?? []).length) {
            avertir('jet.reserve.cout', 'Shadowrun ne vend pas de dés : la réserve ne change jamais (p. 64), et la réserve de planification paie des bonus (p. 78).');
        }
        const lus: [string, string | undefined][] = [
            ['anarchy', sr.anarchy], ['essence', sr.essence],
            ...Object.entries(sr.matrice ?? {}).map(([cle, champ]) => [`matrice.${cle}`, champ] as [string, string]),
            ...(sr.derives?.attributs ?? []).map(champ => ['derives.attributs', champ] as [string, string]),
            ...(sr.derives?.competences ?? []).flatMap(c => Object.entries(c).map(([cle, champ]) => [`derives.competences.${cle}`, champ] as [string, string])),
            ...(sr.derives?.seuils ?? []).flatMap(c => Object.entries(c).map(([cle, champ]) => [`derives.seuils.${cle}`, champ] as [string, string])),
            ...Object.entries(sr.blessures ?? {}).map(([cle, champ]) => [`blessures.${cle}`, champ] as [string, string]),
            ...Object.entries(sr.rrDesCompetences ?? {}).flatMap(([competence, rr]) => [
                [`rrDesCompetences.${competence}`, competence], [`rrDesCompetences.${competence}`, rr],
            ] as [string, string][]),
        ];
        for (const [ou, champ] of lus) {
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`jet.shadowrun.${ou}`, `Shadowrun lit « ${champ} », absent de la fiche.`);
        }
        if (sr.suivi && (!driver.combat?.moniteurDEtat?.suivi || JSON.stringify(sr.suivi) !== JSON.stringify(driver.combat.moniteurDEtat)))
            erreur('jet.shadowrun.suivi', 'Le suivi du jet et le moniteur du combat doivent désigner les mêmes compteurs et capacités.');
    }
    const moniteurSR = driver.combat?.moniteurDEtat;
    if (moniteurSR) {
        if (moniteurSR.mecanique !== 'shadowrun') {
            erreur('combat.moniteurDEtat.mecanique', `« ${String(moniteurSR.mecanique)} » n'est pas une règle de moniteur d'état connue. La seule admise est : shadowrun.`);
        }
        const champs: [string, string | undefined][] = [
            ['legeres', moniteurSR.legeres], ['graves', moniteurSR.graves], ['incapacitantes', moniteurSR.incapacitantes],
            ['sante', moniteurSR.sante], ['force', moniteurSR.force], ['volonte', moniteurSR.volonte],
            ['capacites.legeres', moniteurSR.capacites?.legeres], ['capacites.graves', moniteurSR.capacites?.graves],
            ...Object.entries(moniteurSR.seuils ?? {}).flatMap(([famille, g]) => Object.entries(g ?? {}).map(([gravite, champ]) => [`seuils.${famille}.${gravite}`, champ] as [string, string])),
        ];
        for (const [ou, champ] of champs) {
            if (champ !== undefined && !tousLesChamps.has(champ)) erreur(`combat.moniteurDEtat.${ou}`, `Le moniteur d'état lit « ${champ} », absent de la fiche.`);
        }
        if (!driver.combat?.casesDeSante) {
            avertir('combat.moniteurDEtat', 'Le moniteur d’état coche des cases (p. 68) : déclarer « combat.casesDeSante ».');
        } else if (moniteurSR.sante && driver.combat.casesDeSante.champ !== moniteurSR.sante) {
            avertir('combat.moniteurDEtat.sante', `Les cases suivent « ${driver.combat.casesDeSante.champ ?? '—'} » et le moniteur lit « ${moniteurSR.sante} » : les deux diraient deux blessures différentes.`);
        }
    }
    (driver.combat?.statsToTrack ?? []).forEach((stat, i) => {
        // Les gestes de la règle (le Choc de Torg) : un nom, et un effet chiffré.
        (stat.gestes ?? []).forEach((geste, j) => {
            const ou = `combat.statsToTrack[${i}].gestes[${j}]`;
            if (!geste.libelle?.trim()) erreur(ou, `Un geste de « ${stat.label} » n'a pas de nom : son bouton serait vide.`);
            const aUnEffet = (geste.valeur !== undefined && Number.isFinite(geste.valeur))
                || (geste.delta !== undefined && Number.isFinite(geste.delta) && geste.delta !== 0);
            if (!aUnEffet) erreur(ou, `Le geste « ${geste.libelle ?? '?'} » de « ${stat.label} » ne dit ni ce qu'il ajoute (delta) ni ce qu'il pose (valeur) : le bouton ne ferait rien.`);
        });
        if (!stat.max) return;
        const absents = champsDUneFormule(stat.max).filter(c => !tousLesChamps.has(c));
        if (absents.length > 0) {
            avertir(`combat.statsToTrack[${i}].max`, `Le maximum de « ${stat.label} » lit ${absents.map(c => `« ${c} »`).join(', ')}, absent de la fiche.`);
        }
    });

    // ---- Les cases de santé (NOC : dix cases Blessures) ----------------------
    const cases = driver.combat?.casesDeSante;
    if (cases) {
        if (!(Number.isInteger(cases.nombre) && cases.nombre > 0)) {
            erreur('combat.casesDeSante.nombre', 'Les cases de santé doivent être un nombre entier positif.');
        }
        (cases.seuils ?? []).forEach((s, i) => {
            if (!(Number.isInteger(s.aPartirDe) && s.aPartirDe >= 1 && s.aPartirDe <= cases.nombre)) {
                erreur(`combat.casesDeSante.seuils[${i}].aPartirDe`, `Le seuil « ${s.label} » doit tomber sur une case, de 1 à ${cases.nombre}.`);
            }
        });
        if (driver.combat?.defaultHealthType !== 'boxes') {
            avertir('combat.casesDeSante', 'Des cases de santé sont déclarées, mais le modèle de santé n’est pas « boxes » : elles ne serviront qu’en changeant de moteur sur la fiche.');
        }
        if (cases.champ && !tousLesChamps.has(cases.champ)) {
            avertir('combat.casesDeSante.champ', `Les cases doivent suivre le champ « ${cases.champ} », absent de la fiche : la jauge de la fiche ne bougera pas.`);
        }
    }

    // ---- La fiche du groupe (la Cabale de NOC) ------------------------------
    const groupe = driver.ficheDeGroupe;
    if (groupe) {
        if (!groupe.libelle?.trim()) {
            erreur('ficheDeGroupe.libelle', 'La fiche de groupe doit dire comment le jeu appelle son groupe (« Cabale »).');
        }
        if (!groupe.gabaritDeLaFiche?.trim()) {
            erreur('ficheDeGroupe.gabaritDeLaFiche', 'La fiche de groupe doit nommer son gabarit dans le moteur de fiches (« noc-cabale »).');
        } else if (groupe.gabaritDeLaFiche === driver.templateId) {
            avertir(
                'ficheDeGroupe.gabaritDeLaFiche',
                'La fiche de groupe vise le gabarit des personnages : le groupe porterait la feuille d’un Héros.',
            );
        }

        // Ce que le groupe apporte aux jets — les dés, l'Espoir, les Atouts de la Cabale.
        const composantesDuJet = new Set([
            ...(driver.jet?.seuil ?? []),
            ...(driver.jet?.reserve?.composantes ?? []),
        ].map(c => c.id));
        (groupe.apports ?? []).forEach((apport, i) => {
            const ou = `ficheDeGroupe.apports[${i}]`;
            const nom = apport.label || apport.id || `n° ${i + 1}`;
            if (apport.effet !== 'des' && apport.effet !== 'bonus' && apport.effet !== 'annuleLesUns' && apport.effet !== 'degres') {
                erreur(`${ou}.effet`, `« ${nom} » doit donner des dés (« des »), un bonus (« bonus »), des degrés à la cible (« degres ») ou annuler des 1 (« annuleLesUns »).`);
            }
            if (!(Number.isInteger(apport.parPoint) && apport.parPoint > 0)) {
                erreur(`${ou}.parPoint`, `« ${nom} » doit rapporter un nombre entier positif par point.`);
            }
            if (apport.epuisement !== 'piste' && apport.epuisement !== 'scenario') {
                erreur(`${ou}.epuisement`, `« ${nom} » s'épuise sur sa piste (« piste ») ou par scénario (« scenario »).`);
            }
            if (!apport.stocks?.length) {
                erreur(`${ou}.stocks`, `« ${nom} » ne dit pas où se lit son stock.`);
                return;
            }
            if (apport.composante) {
                if (!composantesDuJet.has(apport.composante)) {
                    erreur(`${ou}.composante`, `« ${nom} » suit la composante « ${apport.composante} », que le jet ne déclare pas.`);
                }
                if (apport.stocks.some(s => !s.pour)) {
                    avertir(`${ou}.stocks`, `« ${nom} » suit une composante, mais certains stocks ne disent pas pour quel champ : ils ne seront jamais retenus.`);
                }
            }
            // L'Atout Capital : libéré du plafond par un champ que le jet doit pouvoir retenir.
            apport.stocks.forEach((stock, j) => {
                const libere = stock.horsPlafondSi;
                if (!libere) return;
                if (!composantesDuJet.has(libere.composante)) {
                    erreur(`${ou}.stocks[${j}].horsPlafondSi`, `« ${stock.label} » est libéré par la composante « ${libere.composante} », que le jet ne déclare pas.`);
                } else if (!tousLesChamps.has(libere.champ)) {
                    avertir(`${ou}.stocks[${j}].horsPlafondSi`, `« ${stock.label} » est libéré par « ${libere.champ} », absent de la fiche : il restera plafonné.`);
                }
                if (apport.maxParJet === undefined) {
                    avertir(`${ou}.stocks[${j}].horsPlafondSi`, `« ${nom} » n'a pas de plafond par jet : libérer « ${stock.label} » ne change rien.`);
                }
            });
        });
    }

    // Ce que la feuille du groupe regagne au nouveau scénario — les pistes de la Cabale.
    (driver.ficheDeGroupe?.nouveauScenario ?? []).forEach((m, i) => {
        const ou = `ficheDeGroupe.nouveauScenario[${i}]`;
        const nom = m.label ?? m.champ;
        if (!m.champ?.trim()) erreur(`${ou}.champ`, 'Une recharge du groupe nomme la piste qu’elle remplit.');
        if (m.delta !== 'plein' && !(Number.isInteger(m.delta) && m.delta !== 0)) {
            erreur(`${ou}.delta`, `« ${nom} » doit bouger d'un nombre entier non nul, ou revenir « plein ».`);
        }
        if (m.delta === 'plein' && m.max === undefined) {
            erreur(`${ou}.max`, `« ${nom} » revient « plein » sans plafond : elle ne bougerait jamais.`);
        }
    });

    // ---- Les réserves de table ---------------------------------------------
    (driver.ressourcesDeTable ?? []).forEach((ressource, i) => {
        // Le départ par personnage joueur (Star Trek, 2026-10-23) : un nombre, et lu seulement à « Nouveau scénario ».
        if (ressource.departParPersonnage !== undefined) {
            if (!Number.isFinite(ressource.departParPersonnage) || ressource.departParPersonnage < 0) {
                erreur(`ressourcesDeTable[${i}].departParPersonnage`, `« ${ressource.label} » : le départ par personnage est un nombre positif — 2 pour la Menace de Star Trek.`);
            } else if (!ressource.remiseAuDepartParScenario) {
                avertir(`ressourcesDeTable[${i}].departParPersonnage`, `« ${ressource.label} » : le départ par personnage ne sert qu'avec « Nouveau scénario » (remiseAuDepartParScenario).`);
            }
        }
        // Une réserve qui se lit par son nom (Nephilim, 2026-10-23) : un libellé par valeur, de min à max.
        if (ressource.libelles && (ressource.max === undefined || ressource.libelles.length !== ressource.max - ressource.min + 1)) {
            avertir(`ressourcesDeTable[${i}].libelles`, `« ${ressource.label} » a ${ressource.libelles.length} libellés pour ${ressource.max === undefined ? 'aucun plafond' : `${ressource.max - ressource.min + 1} valeurs`} : une valeur sans nom s'affichera en chiffre.`);
        }
        const report = ressource.reportSurEpuisement;
        if (report && !ressources.has(report)) {
            erreur(
                `ressourcesDeTable[${i}].reportSurEpuisement`,
                `« ${ressource.label} » reporte son manque sur « ${report} », qui n'existe pas.`,
            );
        }
        if (report && report === ressource.id) {
            erreur(
                `ressourcesDeTable[${i}].reportSurEpuisement`,
                `« ${ressource.label} » se déverse dans elle-même.`,
            );
        }
        // Payer sur le report par choix (Dune, 2026-10-22) suppose un report.
        if (ressource.paiementAuChoix && !report) {
            avertir(
                `ressourcesDeTable[${i}].paiementAuChoix`,
                `« ${ressource.label} » laisse choisir de payer sur son report, mais n'en déclare aucun : il n'y a rien à choisir.`,
            );
        }

        /*
          **Un plafond est un nombre** (Nephilim, 2026-10-17) : le pilote livré
          portait `max: "Seuil RK"`. Comparé à un nombre, un texte rend toujours
          faux — la jauge n'aurait jamais débordé, sans un mot.
        */
        if (ressource.max !== undefined && !(typeof ressource.max === 'number' && Number.isFinite(ressource.max))) {
            erreur(
                `ressourcesDeTable[${i}].max`,
                `Le plafond de « ${ressource.label} » vaut « ${String(ressource.max)} », qui n'est pas un nombre. `
                + "Un plafond qui dépend d'une autre réserve se déclare par « maxSur ».",
            );
        }
        // Le plafond lu sur une autre réserve — la Traque de Nephilim, au Seuil RK du lieu.
        if (ressource.maxSur !== undefined) {
            if (ressource.maxSur === ressource.id) {
                erreur(`ressourcesDeTable[${i}].maxSur`, `« ${ressource.label} » prend son plafond sur elle-même.`);
            } else if (!ressources.has(ressource.maxSur)) {
                erreur(`ressourcesDeTable[${i}].maxSur`, `« ${ressource.label} » prend son plafond sur « ${ressource.maxSur} », qui n'est pas une réserve de table du jeu.`);
            }
        }

        // Le débordement — le Fiel de NOC qui, à cinq, se vide en Menace.
        const debordement = ressource.debordement;
        if (debordement) {
            const ou = `ressourcesDeTable[${i}].debordement`;
            if (!debordement.vers || !ressources.has(debordement.vers)) {
                erreur(ou, `« ${ressource.label} » déborde dans « ${debordement.vers ?? ''} », qui n'existe pas.`);
            } else if (debordement.vers === ressource.id) {
                erreur(ou, `« ${ressource.label} » déborde dans elle-même.`);
            }
            if (!ressource.maxSur && (ressource.max === undefined || ressource.max <= ressource.min)) {
                // Ignoré à l'exécution, pas refusé : la réserve plafonne simplement.
                avertir(
                    ou,
                    `« ${ressource.label} » déclare un débordement sans plafond au-dessus de son plancher : `
                    + "sans seuil, elle ne débordera jamais.",
                );
            }
            if (debordement.gain !== undefined && !(Number.isInteger(debordement.gain) && debordement.gain > 0)) {
                erreur(`${ou}.gain`, `Le débordement de « ${ressource.label} » doit faire gagner un nombre entier positif.`);
            }
        }
        if (ressource.erosionDebutDeSeance !== undefined
            && !(Number.isInteger(ressource.erosionDebutDeSeance) && ressource.erosionDebutDeSeance > 0)) {
            erreur(
                `ressourcesDeTable[${i}].erosionDebutDeSeance`,
                `L'érosion de début de séance de « ${ressource.label} » doit être un nombre entier positif.`,
            );
        }
    });

    // ---- Les gestes qui touchent chaque Héros (NOC, 2026-10-16) ------------
    /*
      Un geste qui vise un champ absent ne fait rien en silence : le meneur
      croit avoir rendu l'Espoir, aucune fiche n'a bougé. Un champ manquant est
      donc dit ; une réserve de table manquante est une erreur.
    */
    const gestes = driver.gestesDesHeros;
    const controlerLesMouvements = (mouvements: MouvementDeFiche[] | undefined, ou: string) => {
        (mouvements ?? []).forEach((m, i) => {
            const ici = `${ou}[${i}]`;
            const nom = m.label ?? m.champ;
            if (m.delta !== 'plein' && m.delta !== 'vide' && m.delta !== 'moitie' && !(Number.isInteger(m.delta) && m.delta !== 0)) {
                erreur(`${ici}.delta`, `« ${nom} » doit bouger d'un nombre entier non nul, ou revenir « plein », « vide » ou à la « moitie ».`);
            }
            if (m.delta === 'plein' && m.max === undefined) {
                erreur(`${ici}.max`, `« ${nom} » revient « plein » sans plafond : il ne bougerait jamais.`);
            }
            const lus = [m.champ, m.plus, m.resistance, m.plancher, m.aVideCoche,
                ...(typeof m.max === 'object' ? [m.max.champ, m.max.plusChamp] : [])].filter((c): c is string => !!c);
            for (const champ of lus) {
                if (!tousLesChamps.has(champ)) avertir(ici, `« ${nom} » lit ou écrit « ${champ} », absent de la fiche.`);
            }
        });
    };
    if (gestes) {
        const calme = gestes.momentDeCalme;
        if (calme) {
            controlerLesMouvements(calme.heros, 'gestesDesHeros.momentDeCalme.heros');
            (calme.table ?? []).forEach((t, i) => {
                if (!ressources.has(t.ressource)) {
                    erreur(`gestesDesHeros.momentDeCalme.table[${i}]`, `Le moment de calme fait bouger « ${t.ressource} », qui n'est pas une réserve de table du jeu.`);
                }
            });
            for (const champ of [...(calme.leve ?? []), ...(calme.amputation ? [calme.amputation.champ] : [])]) {
                if (!tousLesChamps.has(champ)) avertir('gestesDesHeros.momentDeCalme', `Le moment de calme lit « ${champ} », absent de la fiche.`);
            }
        }
        controlerLesMouvements(gestes.finDeScene, 'gestesDesHeros.finDeScene');
        controlerLesMouvements(gestes.bonneNuit, 'gestesDesHeros.bonneNuit');
        controlerLesMouvements(gestes.debutDeSeance, 'gestesDesHeros.debutDeSeance');
        controlerLesMouvements(gestes.nouveauScenario, 'gestesDesHeros.nouveauScenario');
        const effets = gestes.effetsDuDebordement;
        if (effets) {
            const ou = 'gestesDesHeros.effetsDuDebordement';
            const source = (driver.ressourcesDeTable ?? []).find(r => r.id === effets.ressource);
            if (!source) {
                erreur(`${ou}.ressource`, `Les effets suivent « ${effets.ressource} », qui n'est pas une réserve de table du jeu.`);
            } else if (!source.debordement) {
                avertir(`${ou}.ressource`, `« ${source.label} » ne déclare pas de débordement : ses effets n'auront jamais de moment.`);
            }
            if (!ressources.has(effets.nombreSelon)) {
                erreur(`${ou}.nombreSelon`, `Le nombre d'effets se lit dans « ${effets.nombreSelon} », qui n'est pas une réserve de table du jeu.`);
            }
            const ids = new Set<string>();
            effets.effets.forEach((e, i) => {
                if (ids.has(e.id)) erreur(`${ou}.effets[${i}].id`, `Deux effets portent l'identifiant « ${e.id} ».`);
                ids.add(e.id);
                controlerLesMouvements(e.heros, `${ou}.effets[${i}].heros`);
                if (e.coche && !tousLesChamps.has(e.coche)) avertir(`${ou}.effets[${i}].coche`, `« ${e.label} » coche « ${e.coche} », absent de la fiche.`);
                if (!e.heros?.length && !e.coche && !e.aDire) avertir(`${ou}.effets[${i}]`, `« ${e.label} » ne fait rien aux Héros et ne dit rien.`);
            });
        }
    }

    /*
      **Une santé en points de vie que la fiche ne porte pas** (S2 de l'audit de
      Symbaroum, 2026-10-22). Le pilote dit d'où part la santé (`santeDeDepart`)
      mais ne désigne aucun champ pour sa valeur courante (`isMainHP`) : le coup
      porté au combat ne s'écrit pas sur la fiche, et une fiche blessée se lit
      pleine au combat. Avertissement : le jeu se joue, la santé vit à part.
    */
    const combatDuPilote = driver.combat;
    // Une santé de départ rédigée en phrase est déjà reprochée plus haut : un constat suffit.
    if (combatDuPilote?.santeDeDepart && !estUnePhrase(combatDuPilote.santeDeDepart)
        && (combatDuPilote.defaultHealthType ?? 'hp') === 'hp'
        && !combatDuPilote.tacheDeDefaite && !combatDuPilote.casesDeSante
        && !(combatDuPilote.statsToTrack ?? []).some(s => s.isMainHP)) {
        avertir(
            'combat.statsToTrack',
            `La santé part de « ${combatDuPilote.santeDeDepart} », mais aucun champ de la fiche n'en porte la valeur ` +
            'courante (« isMainHP ») : les coups du combat ne s’écrivent pas sur la fiche. Marquer le champ ' +
            'de santé actuelle comme jauge principale.',
        );
    }

    /*
      **Les seuils qui laissent une trace** (la Séquelle de NOC, 2026-10-22). Un
      identifiant en double ferait traiter deux seuils d'un seul geste ; une jauge
      absente ne franchirait jamais rien.
    */
    const seuilsVus = new Set<string>();
    (driver.franchissements ?? []).forEach((f, i) => {
        const ou = `franchissements[${i}]`;
        if (!f.id || seuilsVus.has(f.id)) erreur(`${ou}.id`, `Chaque seuil porte un identifiant unique (« ${f.id ?? ''} »).`);
        seuilsVus.add(f.id);
        const seuil = f.aPartirDe;
        if (typeof seuil === 'object' && seuil !== null) {
            if (!tousLesChamps.has(seuil.champ)) avertir(`${ou}.aPartirDe`, `Le seuil de « ${f.label ?? f.champ} » se lit dans « ${seuil.champ} », absent de la fiche : il ne sera jamais franchi.`);
        } else if (!(typeof seuil === 'number' && Number.isFinite(seuil))) {
            erreur(`${ou}.aPartirDe`, `Le seuil de « ${f.label ?? f.champ} » doit être un nombre, ou un champ de la fiche.`);
        }
        for (const champ of [f.champ, ...(f.ajouter ?? [])]) {
            if (!tousLesChamps.has(champ)) avertir(`${ou}.champ`, `Le seuil surveille « ${champ} », absent de la fiche : il ne sera jamais franchi.`);
        }
        if (f.jet && !(Number.isInteger(f.jet.faces) && f.jet.faces > 1)) erreur(`${ou}.jet`, `Le dé de « ${f.label ?? f.champ} » doit avoir un nombre de faces.`);
        if (f.jet && !tousLesChamps.has(f.jet.champ)) avertir(`${ou}.jet`, `Le dé de « ${f.label ?? f.champ} » s'ajoute à « ${f.jet.champ} », absent de la fiche.`);
        // « Noter » sans mouvement consigne le rappel (l'Abomination) : il lui faut au moins de quoi dire.
        if (!f.mouvements?.length && !f.jet && !f.rappel && !f.variantes?.length) erreur(`${ou}.mouvements`, `« ${f.label ?? f.champ} » ne propose rien à noter ni à dire.`);
        controlerLesMouvements(f.mouvements, `${ou}.mouvements`);
        // Les issues au choix (Crimes, C4) : un identifiant, un libellé, des mouvements contrôlés comme les autres.
        (f.variantes ?? []).forEach((v, j) => {
            if (!v.id || !v.label) erreur(`${ou}.variantes[${j}]`, `Chaque issue de « ${f.label ?? f.champ} » porte un identifiant et un libellé.`);
            controlerLesMouvements(v.mouvements, `${ou}.variantes[${j}].mouvements`);
        });
    });

    // Le catalogue d'équipement (§ 203) : son contrôle vit avec lui, dans `equipement/catalogue.ts`.
    constats.push(...controlerLeCatalogue(driver.catalogue));
    // Le bestiaire du pilote (§ 210) : son contrôle vit avec lui, dans `bestiaire/bestiaire.ts`.
    constats.push(...controlerLeBestiaire(driver.bestiaire, tousLesChamps));
    /*
      **Une créature du livre doit entrer avec SA santé** — 17/11/2026, bestiaire de Vampire relu
      contre le livre : aucune colonne ne remplissait de champ, et un lieutenant de police (Santé 6,
      p. 371) entrait au combat à 10 / 10, la santé par défaut, sans que rien ne le dise. La santé
      d'une créature vient d'une colonne qui remplit la santé principale, ou de la formule de départ
      quand des colonnes en remplissent tous les champs, ou du rôle « santé » (Alien).
    */
    const bestiaire = driver.bestiaire;
    const principale = driver.combat?.statsToTrack?.find(s => s.isMainHP)?.fieldId;
    if (bestiaire?.creatures?.length && principale) {
        const remplis = new Set(bestiaire.colonnes.map(c => c.champ).filter(Boolean) as string[]);
        const formule = driver.combat?.santeDeDepart?.trim();
        const parLaFormule = !!formule && champsDUneFormule(formule).length > 0 && champsDUneFormule(formule).every(c => remplis.has(c));
        if (!remplis.has(principale) && !parLaFormule && !bestiaire.colonnes.some(c => c.role === 'sante')) {
            avertir('bestiaire.colonnes', `Aucune colonne du bestiaire ne remplit la santé principale « ${principale} »${formule ? ` ni les champs de « ${formule} »` : ''} : une créature invoquée au combat entrerait avec la santé par défaut, pas celle du livre.`);
        }
    }

    return constats;
}

type BandeDuPilote = { nom: typeof ORDRE_DES_PORTEES[number]; bande: NonNullable<GameDriver['tactical']>['ranges'][typeof ORDRE_DES_PORTEES[number]] };
const FACONS_DE_COMPTER = ['distance', 'arme', 'zones', 'abstraite'] as const;
const estUnNombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * **C16 — la façon de compter, et ce que le calcul de la portée ne sait pas lire** (chantier
 * « L'échelle des cartes et les portées des pilotes », T10, 12/12/2026).
 *
 * Les exports de David portaient des modificateurs `undefined` ou en toutes lettres, des seuils
 * `null` et des unités qu'on ne sait pas convertir : chacun fausse la portée — ou la tait — sans
 * rien dire. On ne contrôle que ce que `porteeEntre` lit vraiment :
 *  - la façon de compter (`tactical.mesure`) : refusée si elle n'est pas l'une des quatre
 *    (son absence n'est pas un constat — la consigne la demande, la règle le signale) ;
 *  - un modificateur qui n'est pas un nombre, quelle que soit la façon de compter ;
 *  - à distance fixe : un seuil vide, une unité absente ou qu'on ne sait pas convertir ;
 *  - à portée d'arme : une bande à la fois à multiple et à rang, des multiples ou des rangs
 *    qui ne sont pas des nombres valides ou qui reculent, aucune bande qui dépende de l'arme,
 *    une bande sans facteur sans seuil fixe, une unité écrite illisible, des champs d'armes
 *    absents de la fiche (et un avertissement quand la fiche n'en dit aucun).
 * Les zones et l'abstraite n'ont besoin ni de seuils, ni d'unité convertible.
 */
function controlerLaFaconDeCompter(
    driver: Partial<GameDriver>,
    bandes: BandeDuPilote[],
    tousLesChamps: Set<string>,
    erreur: (ou: string, message: string) => void,
    avertir: (ou: string, message: string) => void,
): void {
    const tactical = driver.tactical!;
    const mesure = tactical.mesure as string | undefined;
    /*
      Une façon de compter ABSENTE n'est pas un constat : c'est la consigne de la Forge qui la
      demande (groupe « portees »), et c'est la règle, à l'écran, qui signale le calcul d'avant
      (C14). Un avertissement ici frapperait les 25 pilotes de David avant leur correction
      (T21), dont ceux que fabriquent les scripts de `outils/`.
    */
    if (mesure !== undefined && !(FACONS_DE_COMPTER as readonly string[]).includes(mesure)) {
        erreur('tactical.mesure', `« ${mesure} » n'est pas une façon de compter : distance, arme, zones ou abstraite.`);
    }

    for (const { nom, bande } of bandes) {
        if (!estUnNombre(bande.modifier)) {
            erreur(`tactical.ranges.${nom}.modifier`, `Le modificateur de « ${nom} » vaut « ${String(bande.modifier)} » : `
                + 'il doit être un nombre (0 s\'il n\'y en a pas), sinon le pupitre ne peut pas l\'appliquer.');
        }
    }

    const unite = tactical.uniteDeDistance;
    if (mesure === 'distance') {
        for (const { nom, bande } of bandes) {
            if (!estUnNombre(bande.maxUnits)) {
                erreur(`tactical.ranges.${nom}.maxUnits`, `« ${nom} » n'a pas de seuil : un jeu à distance fixe compare `
                    + 'chaque distance au seuil de chaque bande.');
            }
        }
        if (!lireUniteDuJeu(unite)) {
            erreur('tactical.uniteDeDistance', unite
                ? `« ${unite} » n'est pas une longueur que la carte sait convertir (mètres, km, pieds, yards, cases).`
                : 'Un jeu à distance fixe doit dire l\'unité de ses seuils (mètres, km, pieds, yards, cases).');
        }
        return;
    }
    if (mesure !== 'arme') return;

    let auMoinsUnFacteur = false;
    let multiplePrecedent = 0;
    let rangPrecedent = 0;
    for (const { nom, bande } of bandes) {
        const aMultiple = bande.multipleDeLaPortee !== undefined;
        const aRang = bande.rangDansLaPortee !== undefined;
        if (aMultiple && aRang) {
            erreur(`tactical.ranges.${nom}`, `« ${nom} » porte à la fois un multiple et un rang : une bande vaut l'un ou l'autre.`);
            auMoinsUnFacteur = true;
            continue;
        }
        if (aMultiple) {
            auMoinsUnFacteur = true;
            const m = bande.multipleDeLaPortee;
            if (!estUnNombre(m) || m <= 0 || m < multiplePrecedent) {
                erreur(`tactical.ranges.${nom}.multipleDeLaPortee`, `Le multiple de « ${nom} » vaut « ${String(m)} » : `
                    + 'un nombre positif, qui ne recule pas d\'une bande à la suivante.');
            } else multiplePrecedent = m;
        } else if (aRang) {
            auMoinsUnFacteur = true;
            const r = bande.rangDansLaPortee;
            if (!estUnNombre(r) || !Number.isInteger(r) || r < 1 || r < rangPrecedent) {
                erreur(`tactical.ranges.${nom}.rangDansLaPortee`, `Le rang de « ${nom} » vaut « ${String(r)} » : `
                    + 'un entier à partir de 1 (le premier segment de la portée écrite), qui ne recule pas.');
            } else rangPrecedent = r;
        } else if (!estUnNombre(bande.maxUnits)) {
            erreur(`tactical.ranges.${nom}.maxUnits`, `« ${nom} » ne dépend pas de l'arme et n'a pas de seuil fixe : `
                + 'donne-lui un multiple de la portée, un rang, ou un seuil (le corps à corps).');
        }
    }
    if (!auMoinsUnFacteur) {
        erreur('tactical.mesure', 'Ce jeu compte « arme », mais aucune bande ne dépend de l\'arme : donne aux bandes un '
            + '"multipleDeLaPortee" ou un "rangDansLaPortee".');
    }

    if (unite && !lireUniteDuJeu(unite)) {
        erreur('tactical.uniteDeDistance', `« ${unite} » n'est pas une longueur que la carte sait convertir : écris l'unité `
            + 'des portées des armes (mètres, km, pieds, yards, cases), ou omets-la si chaque arme écrit la sienne.');
    }

    const armes = tactical.armes;
    if (armes && estUnMotifDArmes(armes.noms) !== estUnMotifDArmes(armes.portees)) {
        /* T21 (12/12) : un motif d'un côté et un champ de l'autre n'apparie rien. */
        erreur('tactical.armes', `« ${armes.noms} » et « ${armes.portees} » : les deux s'écrivent avec « {n} » `
            + '(une arme par champ numéroté), ou aucun (une arme par ligne).');
    } else if (armes) {
        for (const cle of ['noms', 'portees'] as const) {
            const trouve = estUnMotifDArmes(armes[cle])
                ? numerosDuMotif(armes[cle], tousLesChamps).length > 0
                : tousLesChamps.has(armes[cle]);
            if (!trouve) {
                erreur(`tactical.armes.${cle}`, `« ${armes[cle]} » n'est pas un champ de la fiche : le pupitre ne trouverait `
                    + 'pas les armes du tireur.');
            }
        }
    } else if (!champsDesArmes(driver)) {
        avertir('tactical.armes', 'La fiche ne dit pas où sont les armes et leur portée ("tactical.armes") : le meneur '
            + 'devra taper la portée de chaque tir.');
    }
}
