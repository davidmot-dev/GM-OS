/**
 * **L'image d'un paquet importé dans Deck-OS** — registre § 381.
 *
 * Sa fiche porte `paquets-importes/<dossier>/card_1.webp`, une adresse et non un
 * chemin : le vrai dossier est dans les données de GM-OS, et le processus principal
 * est seul à le connaître (`cheminServable`, `electron/paquetsImportes.ts`).
 *
 * Rend cette adresse sans la barre de tête que certains écrans ajoutent, ou `null`
 * pour toute autre image.
 */
export function adresseDUnPaquetImporte(source: string): string | null {
    const nette = source.replace(/^\//, '');
    return nette.startsWith('paquets-importes/') ? nette : null;
}
