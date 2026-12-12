/**
 * **Le registre des échelles : une par carte, rangée sous l'adresse de la carte** — chantier
 * « L'échelle des cartes et les portées des pilotes », T6, critères C7 et C8
 * (`documentation/Planning/2026-12-12-echelle-des-cartes-et-portees.md`).
 *
 * Même modèle que le brouillard, rangé par adresse de carte (`fogDB`) : charger A, calée,
 * puis B, puis A, retrouve celle de A ; B, jamais vue, n'a rien. Le registre ne contient que
 * ce que David a décidé (accepté, calé, réglé au curseur, « sans échelle ») ; une proposition
 * en attente n'y entre pas.
 *
 * Pur : le magasin de Map-OS (`useMapStore`) s'en sert pour lire, écrire, reprendre l'état
 * d'avant les échelles et restaurer une sauvegarde.
 */
import { echelleDUnAncienPreset, lireEchelle, type EchelleDeCarte } from './echelle';

export type RegistreDesEchelles = Record<string, EchelleDeCarte>;

/** Au-delà, l'adresse est une image entière (« data: ») : on range son empreinte. */
const ADRESSE_MAX = 512;

/** FNV-1a sur 32 bits, avec une graine : deux passages font une empreinte de 64 bits. */
function fnv1a(texte: string, graine: number): string {
    let h = graine >>> 0;
    for (let i = 0; i < texte.length; i++) {
        h ^= texte.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(16).padStart(8, '0');
}

/**
 * La clé d'une carte dans le registre : son adresse, ou l'empreinte d'une adresse démesurée.
 * ⚠️ Le registre est persisté dans le `localStorage` du meneur, limité à quelques
 * mégaoctets : une carte de l'Atlas rangée en « data: » y aurait mis toute son image.
 */
export function cleDeLaCarte(adresse: string): string {
    if (adresse.length <= ADRESSE_MAX) return adresse;
    return `empreinte:${adresse.length}:${fnv1a(adresse, 0x811c9dc5)}${fnv1a(adresse, 0x01000193)}`;
}

function estObjet(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Lecture défensive : ce qui vient du disque, d'une sauvegarde ou d'un import. */
export function lireLeRegistre(v: unknown): RegistreDesEchelles {
    if (!estObjet(v)) return {};
    const registre: RegistreDesEchelles = {};
    for (const [cle, valeur] of Object.entries(v)) {
        const echelle = lireEchelle(valeur);
        if (echelle) registre[cle] = echelle;
    }
    return registre;
}

export function echelleDeLaCarte(registre: RegistreDesEchelles, adresse: string | null): EchelleDeCarte | null {
    if (!adresse) return null;
    return registre[cleDeLaCarte(adresse)] ?? null;
}

/** Un nouveau registre, avec l'échelle de cette carte : l'ancien n'est pas touché. */
export function avecLEchelle(
    registre: RegistreDesEchelles,
    adresse: string,
    echelle: EchelleDeCarte,
): RegistreDesEchelles {
    return { ...registre, [cleDeLaCarte(adresse)]: echelle };
}

/**
 * La taille de case réglée à la main (le curseur de Map-OS) : la valeur déjà connue reste,
 * le décalage aussi.
 */
export function echelleALaMain(caseEnPixels: number, avant: EchelleDeCarte | null): EchelleDeCarte {
    return {
        caseEnPixels,
        decalage: avant ? { ...avant.decalage } : { x: 0, y: 0 },
        valeurDUneCase: avant ? avant.valeurDUneCase : null,
        unite: avant ? avant.unite : 'm',
        provenance: { taille: 'a-la-main', valeur: avant ? avant.provenance.valeur : 'inconnue' },
        acceptee: true,
    };
}

/**
 * « Carte sans échelle » : la grille reste (on mesure en cases), la valeur d'une case est
 * oubliée (aucune portée). Rangée comme une décision, elle empêche la proposition de revenir.
 *
 * La taille d'un ancien preset devient « à la main » : le meneur l'a vue et gardée. Restée
 * « ancien preset », elle aurait fait revenir la proposition (T12, `doitProposer`).
 */
export function echelleSansValeur(caseEnPixels: number, avant: EchelleDeCarte | null): EchelleDeCarte {
    return {
        caseEnPixels: avant ? avant.caseEnPixels : caseEnPixels,
        decalage: avant ? { ...avant.decalage } : { x: 0, y: 0 },
        valeurDUneCase: null,
        unite: avant ? avant.unite : 'm',
        provenance: {
            taille: avant && avant.provenance.taille !== 'ancien-preset' ? avant.provenance.taille : 'a-la-main',
            valeur: 'inconnue',
        },
        acceptee: true,
    };
}

interface EtatDAvant {
    mapUrl?: unknown;
    gridSize?: unknown;
    mapPresets?: unknown;
}

function tailleLisible(v: unknown): number | null {
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
}

/**
 * **Ce qui existait avant les échelles ne se perd pas.** Un magasin persisté sans registre
 * reçoit, pour la carte en cours puis pour chaque preset, sa taille de grille d'alors —
 * « ancien preset », valeur d'une case inconnue (C8). La carte en cours passe d'abord : c'est
 * la dernière taille que David a réglée.
 */
export function graineDuRegistre(etat: EtatDAvant): RegistreDesEchelles {
    let registre: RegistreDesEchelles = {};
    const taille = tailleLisible(etat.gridSize);
    if (typeof etat.mapUrl === 'string' && etat.mapUrl && taille !== null) {
        registre = avecLEchelle(registre, etat.mapUrl, echelleDUnAncienPreset(taille));
    }
    if (Array.isArray(etat.mapPresets)) {
        for (const preset of etat.mapPresets) {
            if (!estObjet(preset) || typeof preset.mapUrl !== 'string' || !preset.mapUrl) continue;
            if (echelleDeLaCarte(registre, preset.mapUrl)) continue;
            const echelle = lireEchelle(preset.echelle);
            const tailleDuPreset = tailleLisible(preset.gridSize);
            if (echelle) registre = avecLEchelle(registre, preset.mapUrl, echelle);
            else if (tailleDuPreset !== null) {
                registre = avecLEchelle(registre, preset.mapUrl, echelleDUnAncienPreset(tailleDuPreset));
            }
        }
    }
    return registre;
}

/**
 * Une restauration : l'échelle restaurée d'une carte remplace l'actuelle, les autres cartes
 * gardent la leur. Un registre restauré vide ou illisible ne vide rien.
 */
export function fusionnerLesRegistres(actuel: RegistreDesEchelles, restaure: unknown): RegistreDesEchelles {
    return { ...actuel, ...lireLeRegistre(restaure) };
}

/** Une carte de l'Atlas, réduite à ce qui sert ici. */
interface CarteDeLAtlas {
    id: string;
    fileUrl: string;
}

/**
 * **Ce qui part dans l'archive `.gmos`** (T7, C8) : l'échelle de chaque carte de l'Atlas qui
 * en a une, rangée sous l'**identifiant** de la carte. Dans le magasin, elle l'est sous
 * l'adresse de l'image ; mais l'adresse change à l'import (les médias sont recopiés), alors
 * que l'identifiant ne change qu'au clonage, qui réécrit les clés. `undefined` quand aucune
 * carte n'a d'échelle : l'archive ne gagne pas de champ vide.
 */
export function echellesAEmporter(
    cartes: readonly CarteDeLAtlas[],
    registre: RegistreDesEchelles,
): Record<string, EchelleDeCarte> | undefined {
    const emportees: Record<string, EchelleDeCarte> = {};
    for (const carte of cartes) {
        const echelle = echelleDeLaCarte(registre, carte.fileUrl);
        if (echelle) emportees[carte.id] = echelle;
    }
    return Object.keys(emportees).length > 0 ? emportees : undefined;
}

/**
 * **Ce que l'import range** : pour chaque carte importée dont l'archive porte une échelle
 * lisible, cette échelle, sous l'adresse (déjà recopiée) de son image. Elle remplace celle de
 * la même image ; les autres images gardent la leur. Rend le registre d'origine, inchangé,
 * quand l'archive n'apporte rien (une archive d'avant le 12/12/2026).
 */
export function registreApresImport(
    registre: RegistreDesEchelles,
    cartes: readonly CarteDeLAtlas[],
    archivees: unknown,
): RegistreDesEchelles {
    const lues = lireLeRegistre(archivees);
    let resultat = registre;
    for (const carte of cartes) {
        const echelle = lues[carte.id];
        if (echelle && carte.fileUrl) resultat = avecLEchelle(resultat, carte.fileUrl, echelle);
    }
    return resultat;
}
