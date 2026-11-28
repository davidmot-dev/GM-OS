/** NOC-M3 : validation des documents, pas de mécanique d’exposition inventée. */
export const copier = v => JSON.parse(JSON.stringify(v));
export const exiger = (ok, message = 'Données des archives invalides.') => { if (!ok) throw new Error(message); };
export const champs = (v, noms) => !!v && typeof v === 'object' && !Array.isArray(v)
    && [Object.prototype, null].includes(Object.getPrototypeOf(v)) && Object.keys(v).length === noms.length && noms.every(n => Object.hasOwn(v, n));
export const idValide = v => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(v) && !Object.hasOwn(Object.prototype, v) && v !== 'prototype';
export const texte = (v, max, vide = false) => typeof v === 'string' && v.length <= max && (vide || !!v.trim());
export const entier = v => Number.isSafeInteger(v) && v >= 0 && v <= 1_000_000_000;
export const identifiants = v => Array.isArray(v) && v.length <= 100 && v.every(idValide) && new Set(v).size === v.length;
export const GENRES = { document: 'Document', cladogramme: 'Cladogramme' };
export const MAX_IMAGE = 4 * 1024 * 1024;
export const MAX_ETAT = 24 * 1024 * 1024;
export const CADRE_CLADOGRAMMES = 'Les cladogrammes relèvent ici de la mise en scène. Le livre de base (p. 161–162, 164, 214) ne donne pas de barème générique d’exposition à appliquer ; les conséquences restent à la Loi.';
export function validerImage(media) {
    exiger(champs(media, ['type', 'nom', 'source']) && media.type === 'image' && texte(media.nom, 120), 'Image invalide.');
    exiger(typeof media.source === 'string' && media.source.length <= 6 * 1024 * 1024, 'Image supérieure à 4 Mo.');
    const m = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(media.source);
    exiger(m && m[1].length % 4 === 0, 'Joindre une image PNG, JPEG ou WebP ; aucun chemin, SVG ou lien distant.');
    const octets = m[1].length * 3 / 4 - (m[1].endsWith('==') ? 2 : m[1].endsWith('=') ? 1 : 0);
    exiger(octets > 0 && octets <= MAX_IMAGE, 'Image supérieure à 4 Mo.');
    exiger(btoa(atob(m[1])) === m[1], 'Encodage de l’image invalide.');
}
export function validerPiece(p) {
    exiger(champs(p, ['id', 'titre', 'genre', 'texte', 'legende', 'reference', 'noteLoi', 'imageId', 'version']) && idValide(p.id)
        && texte(p.titre, 160) && Object.hasOwn(GENRES, p.genre) && texte(p.texte, 12000, true) && texte(p.legende, 1000, true)
        && texte(p.reference, 300, true) && texte(p.noteLoi, 4000, true) && (p.imageId === null || idValide(p.imageId))
        && entier(p.version) && p.version > 0, 'Pièce des archives invalide.');
}
