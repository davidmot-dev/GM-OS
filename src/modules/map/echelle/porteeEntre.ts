/**
 * **La seule fonction qui dit la portée entre deux points de la carte** — chantier
 * « L'échelle des cartes et les portées des pilotes », T8, critères C11 à C14
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Avant, trois lecteurs (le pupitre, l'orchestrateur du Cortex, le rapport du Cortex)
 * divisaient chacun des pixels par la taille de la grille et comparaient le résultat aux
 * seuils du pilote : « ≤ 50 m » était lu comme 50 **cases**, et un jeu à zones se voyait
 * attribuer une bande par la distance. Ils passent tous ici, pour dire la même chose que la
 * règle de mesure.
 *
 * Le pilote dit comment son jeu compte (`tactical.mesure`) :
 *  - `distance` : des mètres, des pieds, des kilomètres… ou des cases. La carte convertit ;
 *    sans valeur d'une case, on mesure en cases et on ne prétend aucune portée ;
 *  - `arme` : les seuils viennent de l'arme choisie (`porteeDeLArme.ts`, T9) — sans arme,
 *    pas de bande ; une portée illisible fait demander la portée de base au meneur ;
 *  - `zones`, `abstraite` : la carte ne calcule pas la bande, le meneur la choisit parmi
 *    celles du jeu ;
 *  - rien : le calcul d'avant le chantier, inchangé, et signalé (C14).
 *
 * Pur : on lui donne deux points, l'échelle de la carte (ou rien), la grille affichée, le
 * bloc tactique du pilote et, dans un jeu à portée d'arme, l'arme choisie.
 */
import { GridEngine, type RangeInfo, type RangeCategory } from '../../tactical-ai/logic/GridEngine';
import type { TacticalConfig } from '../../../types/drivers';
import {
    distanceEntre, echelleDUnAncienPreset, lireUniteDuJeu,
    type DistanceMesuree, type EchelleDeCarte, type PointDeCarte,
} from './echelle';
import { lireLaPorteeDeLArme, seuilsDeLArme, type ArmeChoisie, type PorteeDeLArme } from './porteeDeLArme';

export type FaconDeCompter = NonNullable<TacticalConfig['mesure']>;

/** Pourquoi aucune bande n'est calculée. */
export type RaisonSansBande =
    | 'zones' | 'abstraite'
    /** Jeu à portée d'arme, aucune arme choisie. */
    | 'arme'
    /** L'arme choisie a une portée qui ne se lit pas : demander la portée de base au meneur. */
    | 'portee-illisible'
    /** Au-delà de la dernière bande de l'arme : elle ne porte plus. */
    | 'hors-de-portee'
    | 'sans-valeur' | 'unite-inconnue';

export interface BandeAuChoix {
    category: RangeCategory;
    label: string;
    modifier: number;
}

export interface PorteeEntre {
    /** Comment le pilote dit compter ; `null` s'il ne le dit pas. */
    facon: FaconDeCompter | null;
    distance: DistanceMesuree;
    /** La distance que les seuils comparent, dans l'unité qu'ils comptent ; `null` sans bande calculée. */
    unitesComparees: number | null;
    bande: RangeInfo | null;
    /** `null` quand une bande est calculée. */
    raison: RaisonSansBande | null;
    /** Les bandes du jeu, à choisir par le meneur quand la carte ne calcule pas (C13). */
    aChoisir: BandeAuChoix[];
    /** Le pilote ne dit pas comment il compte : le calcul d'avant le chantier s'applique (C14). */
    faconNonDite: boolean;
    /** Jeu à portée d'arme : la portée lue (ou tapée) de l'arme choisie ; `null` sinon. */
    porteeDeLArme: PorteeDeLArme | null;
}

export interface ContexteDeLaPortee {
    /** L'échelle de la carte chargée ; `null` pour une carte jamais réglée. */
    echelle: EchelleDeCarte | null;
    /** La taille de case affichée, quand la carte n'a pas d'échelle. */
    gridSize: number;
    tactical?: TacticalConfig;
    /** Jeu à portée d'arme : l'arme choisie au pupitre ; rien ou `null` tant qu'aucune ne l'est. */
    arme?: ArmeChoisie | null;
}

const BANDES: [keyof TacticalConfig['ranges'], RangeCategory][] = [
    ['contact', 'Contact'], ['courte', 'Courte'], ['moyenne', 'Moyenne'],
    ['longue', 'Longue'], ['extreme', 'Extrême'],
];

/** Arrondi au dixième, comme la distance affichée : la bande et l'affichage s'accordent. */
const auDixieme = (v: number) => Math.round(v * 10) / 10;

/** Les bandes que le jeu déclare, dans l'ordre, pour que le meneur choisisse. */
function bandesDuJeu(tactical: TacticalConfig | undefined): BandeAuChoix[] {
    const ranges = tactical?.ranges;
    if (!ranges) return [];
    return BANDES.flatMap(([cle, category]) => {
        const bande = ranges[cle];
        if (!bande) return [];
        return [{ category, label: bande.label || category, modifier: bande.modifier }];
    });
}

export function porteeEntre(a: PointDeCarte, b: PointDeCarte, contexte: ContexteDeLaPortee): PorteeEntre {
    const { tactical } = contexte;
    const echelle = contexte.echelle ?? echelleDUnAncienPreset(contexte.gridSize > 0 ? contexte.gridSize : 50);
    const facon = tactical?.mesure ?? null;

    const sansBande = (distance: DistanceMesuree, raison: RaisonSansBande, aChoisir: BandeAuChoix[] = []): PorteeEntre => ({
        facon, distance, unitesComparees: null, bande: null, raison, aChoisir, faconNonDite: false, porteeDeLArme: null,
    });

    // C14 : le calcul d'avant le chantier — des cases comparées aux seuils, plancher compris.
    if (facon === null) {
        const distance = distanceEntre(a, b, echelle, 'cases');
        const unites = auDixieme(distance.cases);
        return {
            facon, distance, unitesComparees: unites,
            bande: GridEngine.getRangeInfo(unites, tactical),
            raison: null, aChoisir: [], faconNonDite: true, porteeDeLArme: null,
        };
    }

    if (facon === 'arme') return porteeDeLArmeChoisie(a, b, echelle, tactical, contexte.arme ?? null, sansBande);

    if (facon !== 'distance') {
        // La distance se montre (dans l'unité de la carte), la bande se choisit.
        return sansBande(distanceEntre(a, b, echelle, null), facon, bandesDuJeu(tactical));
    }

    const uniteDuJeu = lireUniteDuJeu(tactical?.uniteDeDistance);
    if (uniteDuJeu === null) return sansBande(distanceEntre(a, b, echelle, null), 'unite-inconnue');

    const distance = distanceEntre(a, b, echelle, uniteDuJeu);
    if (distance.valeur === null) return sansBande(distance, 'sans-valeur');

    const unites = auDixieme(distance.valeur);
    return {
        facon, distance, unitesComparees: unites,
        // Le plancher « au moins une unité pour le contact » n'a de sens qu'en cases.
        bande: GridEngine.getRangeInfo(unites, tactical, { plancherDeContact: uniteDuJeu === 'cases' }),
        raison: null, aChoisir: [], faconNonDite: false, porteeDeLArme: null,
    };
}

/**
 * C20 — un jeu à portée relative à l'arme. La distance se compare dans l'unité écrite sur
 * l'arme, sinon dans celle du pilote ; les seuils viennent de l'arme (`seuilsDeLArme`).
 */
function porteeDeLArmeChoisie(
    a: PointDeCarte,
    b: PointDeCarte,
    echelle: EchelleDeCarte,
    tactical: TacticalConfig | undefined,
    arme: ArmeChoisie | null,
    sansBande: (d: DistanceMesuree, r: RaisonSansBande, aChoisir?: BandeAuChoix[]) => PorteeEntre,
): PorteeEntre {
    if (!arme) return sansBande(distanceEntre(a, b, echelle, null), 'arme', bandesDuJeu(tactical));

    // La saisie du meneur, quand il en a tapé une, l'emporte sur la fiche : c'est lui qui tranche.
    const texte = arme.porteeSaisie?.trim() ? arme.porteeSaisie : arme.portee;
    const lue = lireLaPorteeDeLArme(texte);
    if (!lue) return sansBande(distanceEntre(a, b, echelle, null), 'portee-illisible');

    const unite = lue.unite ?? lireUniteDuJeu(tactical?.uniteDeDistance);
    if (unite === null) return { ...sansBande(distanceEntre(a, b, echelle, null), 'unite-inconnue'), porteeDeLArme: lue };

    const distance = distanceEntre(a, b, echelle, unite);
    if (distance.valeur === null) return { ...sansBande(distance, 'sans-valeur'), porteeDeLArme: lue };

    const unites = auDixieme(distance.valeur);
    const seuils = seuilsDeLArme(tactical, lue);
    if (seuils.horsDePorteeAuDela !== null && unites > seuils.horsDePorteeAuDela) {
        return { ...sansBande(distance, 'hors-de-portee'), unitesComparees: unites, porteeDeLArme: lue };
    }
    return {
        facon: 'arme', distance, unitesComparees: unites,
        bande: GridEngine.getRangeInfo(unites, { useTacticalAI: tactical?.useTacticalAI ?? true, ranges: seuils.ranges }, {
            plancherDeContact: unite === 'cases',
        }),
        raison: null, aChoisir: [], faconNonDite: false, porteeDeLArme: lue,
    };
}
