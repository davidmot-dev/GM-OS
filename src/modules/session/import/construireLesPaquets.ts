import type { CardFormat, CardOrientation } from '../../../types/deck.types';

/**
 * **Des pages lues aux paquets de Deck-OS** — registre § 381, tâche T1.
 *
 * Repris de `construireDeck.ts` de Pioche MJ (copié, pas partagé : David la veut
 * indépendante). Tout est pur ici : ni disque, ni magasin, ni écran.
 *
 * ⛔ Le texte des cartes reste au poste du meneur. Il ne doit jamais entrer dans
 * `DeckManifest` : les fiches de tous les paquets partent aux tablettes.
 */

export interface PageLue {
    /** À partir de 1, dans l'ordre du PDF ou du choix des images. */
    page: number;
    image: Blob;
    largeur: number;
    hauteur: number;
    /** Le texte de la page, ligne à ligne ; vide pour une image. */
    lignes: string[];
}

export interface ChoixDImport {
    nom: string;
    ecartees: ReadonlySet<number>;
    /** Une page du document, une image à part, ou `null` : à l'appelant de fournir un dos neutre. */
    dos: { page: number } | { image: Blob } | null;
    /** Une catégorie court de sa page jusqu'au début de la suivante. */
    debutsDeCategorie: { page: number; nom: string }[];
}

export interface PaquetAImporter {
    nom: string;
    /** `null` : les cartes placées avant la première catégorie. */
    categorie: string | null;
    dos: Blob | null;
    format: CardFormat;
    orientation: CardOrientation;
    cartes: { page: number; image: Blob; texte: string }[];
}

/**
 * Retire les lignes présentes sur au moins `seuil` des pages (marquage d'achat,
 * en-tête commun) : elles ne disent rien de la carte.
 */
export function retirerLesLignesRepetees(lignesParPage: string[][], seuil = 0.8): string[] {
    const propres = lignesParPage.map(lignes => lignes.map(l => l.trim()).filter(Boolean));
    const compte = new Map<string, number>();
    // Sur une ou deux pages, « répété » ne veut rien dire.
    if (propres.length >= 3) {
        for (const lignes of propres) for (const l of new Set(lignes)) compte.set(l, (compte.get(l) ?? 0) + 1);
    }
    return propres.map(lignes => lignes.filter(l => (compte.get(l) ?? 0) / propres.length < seuil).join('\n'));
}

/** Le format de Deck-OS le plus proche des proportions de l'image. */
function formeDe({ largeur, hauteur }: PageLue): { format: CardFormat; orientation: CardOrientation } {
    const ratio = Math.min(largeur, hauteur) / Math.max(largeur, hauteur);
    const ecart = (cote: number) => Math.abs(ratio - cote);
    return {
        format: ecart(2.5 / 3.5) <= ecart(2.75 / 4.75) ? 'poker' : 'tarot',
        orientation: largeur > hauteur ? 'landscape' : 'portrait',
    };
}

/** Un paquet par catégorie, dans l'ordre où elles paraissent ; aucun paquet vide. */
export function construireLesPaquets(pages: PageLue[], choix: ChoixDImport): PaquetAImporter[] {
    const { dos } = choix;
    const pageDuDos = dos && 'page' in dos ? dos.page : null;
    const imageDuDos = dos && 'image' in dos ? dos.image : pages.find(p => p.page === pageDuDos)?.image ?? null;

    const textes = retirerLesLignesRepetees(pages.map(p => p.lignes));
    const debuts = choix.debutsDeCategorie
        .map(d => ({ page: d.page, nom: d.nom.trim() }))
        .filter(d => d.nom)
        .sort((a, b) => a.page - b.page);
    const categorieDe = (n: number) => debuts.filter(d => d.page <= n).at(-1)?.nom ?? null;

    const paquets = new Map<string | null, PaquetAImporter>();
    pages.forEach((p, i) => {
        if (choix.ecartees.has(p.page) || p.page === pageDuDos) return;
        const categorie = categorieDe(p.page);
        let paquet = paquets.get(categorie);
        if (!paquet) {
            paquet = {
                nom: categorie === null ? choix.nom : `${choix.nom} · ${categorie}`,
                categorie,
                dos: imageDuDos, ...formeDe(p), cartes: [],
            };
            paquets.set(categorie, paquet);
        }
        paquet.cartes.push({ page: p.page, image: p.image, texte: textes[i] });
    });
    return [...paquets.values()];
}
