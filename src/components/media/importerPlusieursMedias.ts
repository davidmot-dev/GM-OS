/**
 * **Ranger plusieurs fichiers d'un coup dans le Media Hub.**
 *
 * Point H8 du § 12c, corrigé le 2026-09-05. Le Hub ne lisait que
 * `files?.[0]` : ranger une sonothèque se faisait fichier par fichier, avec une
 * fenêtre de sélection à rouvrir entre chaque.
 *
 * La règle vit ici plutôt que dans `MediaBrowser` parce qu'elle porte deux
 * décisions qu'on ne veut pas voir se perdre — *une logique cachée dans un
 * composant n'est couverte par rien*, la leçon de `horlogesPourLaTable`.
 *
 * **Un export pour table virtuelle** (`.dd2vtt`, `.df2vtt`, `.uvtt`) entre comme l'image qu'il
 * contient, et son échelle se range sous l'identifiant du nouveau média — chantier « L'échelle
 * des cartes et les portées des pilotes », T20, critère C19.
 */
import type { EchelleDeCarte } from '../../modules/map/echelle/echelle';
import { estUnFichierVtt, lireUnFichierVtt, versUnFichierImage } from '../../modules/map/echelle/fichierVtt';
import { composerLaProposition } from '../../modules/map/echelle/propositionsDEchelle';

/** Ce dont l'import a besoin, sans rien savoir de l'écran ni du magasin. */
export interface ContexteDImport {
    /** Les médias déjà rangés, pour reconnaître un doublon. */
    existants: { name: string; size: number }[];
    /** Range un fichier et rend l'identifiant du média. Peut échouer. */
    ajouter: (fichier: File) => Promise<unknown>;
    /** Demande au meneur s'il veut le doublon. `true` = on l'importe quand même. */
    demanderPourLeDoublon: (nom: string) => boolean;
    /**
     * Range l'échelle d'une carte importée d'un export VTT, sous l'identifiant que `ajouter`
     * a rendu. Absent : l'image entre sans son échelle.
     */
    rangerLEchelle?: (adresse: string, echelle: EchelleDeCarte) => void;
}

/** Les extensions des exports pour table virtuelle, pour le sélecteur de fichiers. */
const EXTENSIONS_VTT = ['.dd2vtt', '.df2vtt', '.uvtt'];

/**
 * Le filtre du sélecteur, élargi aux exports VTT quand il prend des images : sans cela, la
 * fenêtre de Windows cache les `.dd2vtt`. Un filtre ouvert à tout (`*\/*`) les montre déjà.
 */
export function filtreAvecLesCartesVtt(filtre: string): string {
    if (!filtre.split(',').includes('image/*')) return filtre;
    return [filtre, ...EXTENSIONS_VTT].join(',');
}

interface FichierPrepare {
    /** Ce qui entre dans la médiathèque : le fichier lui-même, ou l'image de l'export. */
    aRanger: File;
    /** L'échelle de l'export VTT, `null` pour un fichier ordinaire. */
    echelle: EchelleDeCarte | null;
}

/**
 * Un export VTT devient son image et son échelle ; un fichier ordinaire passe tel quel.
 * `null` : l'export est illisible (pas du JSON, pas d'image, pas de taille de case).
 *
 * L'échelle est **acceptée** : importer l'export est le geste du meneur, et la taille de case
 * y est exacte. La valeur d'une case (5 pieds, convention des exports) reste « supposée » :
 * la règle et le Cortex diront « environ ».
 */
async function preparer(fichier: File): Promise<FichierPrepare | null> {
    if (!estUnFichierVtt(fichier.name)) return { aRanger: fichier, echelle: null };
    const lue = lireUnFichierVtt(await fichier.text());
    if (!lue) return null;
    const proposition = composerLaProposition({ fichierVtt: lue.echelle });
    if (!proposition) return null;
    return { aRanger: versUnFichierImage(lue, fichier.name), echelle: { ...proposition, acceptee: true } };
}

export interface ResultatDImport {
    /** Combien sont entrés. */
    ranges: number;
    /** Les noms qui ont échoué, dans l'ordre. */
    echecs: string[];
    /** Combien le meneur a écartés lui-même. */
    ecartes: number;
}

/**
 * @param fichiers Ce que le sélecteur a rendu.
 *
 * Deux règles, et ce sont elles que les tests gardent :
 *
 * 1. **La question du doublon se pose par fichier**, et un refus ne saute que
 *    celui-là. Refuser le troisième d'une série de trente ne doit pas annuler
 *    les vingt-neuf autres.
 * 2. **Un échec n'arrête pas les suivants.** Un fichier refusé par la base est
 *    consigné, et on continue — *un import qui abandonne au premier problème
 *    oblige à tout recommencer en devinant où il s'est arrêté.*
 *
 * L'import est **en série et non en parallèle** : `addMedia` écrit dans
 * IndexedDB, et trente écritures lancées ensemble sur une base fraîchement
 * réhydratée sont exactement la course qu'on a déjà payée ici.
 *
 * Un export VTT se lit **juste avant d'être rangé**, pas tous d'abord : une carte
 * Dungeondraft pèse souvent des dizaines de mégaoctets, et on n'en garde qu'une
 * en mémoire à la fois. Le doublon se juge sur l'image qui entrerait. Un export
 * illisible est un échec nommé, comme un refus de la base.
 */
export async function importerPlusieursMedias(
    fichiers: File[],
    contexte: ContexteDImport,
): Promise<ResultatDImport> {
    const echecs: string[] = [];
    let ranges = 0;
    let ecartes = 0;

    for (const fichier of fichiers) {
        try {
            const prepare = await preparer(fichier);
            if (!prepare) {
                console.error('[MediaHub] Export VTT illisible', fichier.name);
                echecs.push(fichier.name);
                continue;
            }
            const { aRanger, echelle } = prepare;
            const doublon = contexte.existants.some(
                (m) => m.name === aRanger.name && m.size === aRanger.size,
            );
            if (doublon && !contexte.demanderPourLeDoublon(aRanger.name)) {
                ecartes += 1;
                continue;
            }
            const id = await contexte.ajouter(aRanger);
            ranges += 1;
            if (echelle && typeof id === 'string' && id) contexte.rangerLEchelle?.(id, echelle);
        } catch (erreur) {
            console.error('[MediaHub] Import refusé', fichier.name, erreur);
            echecs.push(fichier.name);
        }
    }

    return { ranges, echecs, ecartes };
}
