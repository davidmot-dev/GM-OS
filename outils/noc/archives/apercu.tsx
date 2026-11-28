/** Vrais composants et moteur, fichier local, données fictives, aucune campagne de David. */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PupitreArchivesNoc, VueJoueurArchivesNoc } from '../../../src/modules/modulesDuJeu/archivesNoc/VuesArchivesNoc';
import { creerRecette, contexte } from './recette.mjs';
import { appliquerCommande, vuePour, type VueArchivesMJ, type VueArchivesJoueur } from './moteur.mjs';
export function Banc() {
    const [e, changer] = useState(creerRecette), courant = useRef(e), [role, choisir] = useState('mj');
    return <><nav className="banc-navigation"><button onClick={() => choisir('mj')}>La Loi</button><button onClick={() => choisir('ilya')}>Joueur Ilya</button><button onClick={() => choisir('mara')}>Joueur Mara</button></nav>
        {role === 'mj' ? <PupitreArchivesNoc vue={vuePour(e, { role: 'mj' }, contexte) as VueArchivesMJ} envoyerCommande={async c => {
            try { const n = appliquerCommande(courant.current, c, { role: 'mj' }, contexte); courant.current = n; changer(n); return { ok: true }; }
            catch (err) { return { ok: false, erreur: String(err) }; }
        }} /> : <VueJoueurArchivesNoc key={role} vue={vuePour(e, { role: 'joueur', personnageId: role }) as VueArchivesJoueur} />}</>;
}
createRoot(document.getElementById('root')!).render(<Banc />);
