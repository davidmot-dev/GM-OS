/** Banc hors ligne : vrais composants et moteur, personnages fictifs, aucun magasin de David. */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PupitreAdministrationNoc, VueDocumentsAdministration } from '../../../src/modules/modulesDuJeu/administrationNoc/VuesAdministrationNoc';
import { appliquerCommande, creerEtat, vuePour } from './moteur.mjs';
import type { VueAdministrationMJ, VueDocumentsJoueur } from './moteur.mjs';
import type { Formulaire } from './regles.mjs';

const contexte = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }, { id: 'kaspar', nom: 'Kaspar Sell' }] };
const formulaire: Formulaire = { id: 'av-42', reference: 'AV-0042', type: 'acces', demandeur: { id: 'ilya', nom: 'Ilya Vorn', rang: 2, bureau: 3 },
    beneficiaires: contexte.personnages, objet: 'Archives confidentielles', motif: 'Vérification des registres du palier', noteLoi: 'SECRET-ARCHIVISTE : le dossier du relais doit rester caché.',
    parametres: { zone: 2 }, effets: [{ id: 'surveillance', quantite: 1 }, { id: 'beneficiaire', quantite: 1 }] };
const commande = (e: ReturnType<typeof creerEtat>, id: string, charge: unknown) => appliquerCommande(e, { id, charge }, { role: 'mj' }, contexte);
function initial() {
    let e = commande(creerEtat(), 'brouillon', { formulaire });
    e = commande(e, 'brouillon', { formulaire: { ...formulaire, id: 'pt-39', reference: 'PT-0039', type: 'port', beneficiaires: [contexte.personnages[0]],
        objet: 'Revolver', effets: [], parametres: {}, noteLoi: 'SECRET-PORT' } });
    e = commande(e, 'deposer', { id: 'pt-39' }); e = commande(e, 'avancer', { heure: 3 }); e = commande(e, 'delivrer', { id: 'pt-39' });
    return commande(e, 'brouillon', { formulaire: { ...formulaire, id: 'prive', reference: 'SECRET-REGISTRE', beneficiaires: [contexte.personnages[2]] } });
}
export function Banc() {
    const [etat, ecrire] = useState(initial), courant = useRef(etat);
    const [role, choisir] = useState('mj');
    return <><nav className="banc-navigation" aria-label="Banc de recette"><button onClick={() => choisir('mj')}>La Loi</button>
        <button onClick={() => choisir('ilya')}>Joueur Ilya</button><button onClick={() => choisir('mara')}>Joueur Mara</button></nav>
        {role === 'mj' ? <PupitreAdministrationNoc vue={vuePour(etat, { role: 'mj' }, contexte) as VueAdministrationMJ} envoyerCommande={async c => {
            try { const suivant = appliquerCommande(courant.current, c, { role: 'mj' }, contexte); courant.current = suivant; ecrire(suivant); return { ok: true }; }
            catch (e) { return { ok: false, erreur: String(e) }; }
        }} /> : <VueDocumentsAdministration key={role} vue={vuePour(etat, { role: 'joueur', personnageId: role }, contexte) as VueDocumentsJoueur} />}
    </>;
}
createRoot(document.getElementById('root')!).render(<Banc />);
