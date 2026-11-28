/** Données entièrement fictives. Aucune fiche ou campagne personnelle n’est lue. */
import media from './recette-image.json' with { type: 'json' };
import { creerEtat, appliquerCommande } from './moteur.mjs';
export const contexte = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }] };
export const imageDeRecette = { id: 'image-recette', media };
export const pieceDeRecette = { id: 'avis', titre: 'Avis de transfert', genre: 'document', texte: 'Le détenu sera transféré au prochain quart.\nPrésenter le visa au poste de contrôle.',
    legende: 'Pièce fictive de recette GM-OS.', reference: 'CT-14/07', noteLoi: 'SECRET-PIECE : le registre réel demeure caché.', imageId: null };
export function creerRecette() {
    const agir = (e, id, charge) => appliquerCommande(e, { id, charge }, { role: 'mj' }, contexte);
    let e = agir(creerEtat(), 'enregistrer-dossier', { dossier: { id: 'citadelle', titre: 'Citadelle — registre 14', cote: 'CT-14', classement: 'Transferts', noteLoi: 'SECRET-DOSSIER' }, versionAttendue: 0 });
    e = agir(e, 'enregistrer-piece', { dossierId: 'citadelle', piece: { ...pieceDeRecette, texte: 'Ancienne version : transfert au prochain cycle.' }, versionAttendue: 0, image: imageDeRecette });
    e = agir(e, 'reveler', { id: 'transmission-v1', dossierId: 'citadelle', pieceId: 'avis', versionAttendue: 1, destinataires: ['ilya'] });
    e = agir(e, 'enregistrer-piece', { dossierId: 'citadelle', piece: { ...pieceDeRecette, imageId: imageDeRecette.id }, versionAttendue: 1, image: null });
    e = agir(e, 'enregistrer-piece', { dossierId: 'citadelle', piece: { ...pieceDeRecette, id: 'cladogramme', titre: 'SECRET-CARTE', genre: 'cladogramme', imageId: imageDeRecette.id }, versionAttendue: 0, image: null });
    return e;
}
