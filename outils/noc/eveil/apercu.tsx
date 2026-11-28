/** Vrais composants, moteur et raccord ; fiche et persistance de recette en mémoire. */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PupitreEveilNoc, VueJoueurEveilNoc } from '../../../src/modules/modulesDuJeu/eveilNoc/VuesEveilNoc';
import { executerRaccordEveil } from '../../../src/modules/modulesDuJeu/eveilNoc/raccordEveilNoc';
import { refletEveil } from '../../../src/modules/session/logic/recusEveilNoc';
import { appliquerCommande, terminerEcriture, vuePour, type VueEveilMJ, type VueEveilJoueur } from './moteur.mjs';
import { contexteRecette, etatRecette, ficheRecette } from './recette.mjs';
export function Banc() {
    const [etat, montrer] = useState(etatRecette), actuel = useRef(etat), fiche = useRef(structuredClone(ficheRecette)), [role, choisir] = useState('mj');
    const ecrire = (e: typeof etat) => { actuel.current = e; montrer(e); };
    return <><nav className="banc-navigation"><button onClick={() => choisir('mj')}>La Loi</button><button onClick={() => choisir('ilya')}>Joueur Ilya</button><button onClick={() => choisir('nina')}>Joueur Nina</button></nav>
        {role === 'mj' ? <PupitreEveilNoc vue={vuePour(etat, { role: 'mj' }, contexteRecette) as VueEveilMJ}
            envoyerCommande={async c => { try { ecrire(appliquerCommande(actuel.current, c, { role: 'mj' }, contexteRecette)); return { ok: true }; } catch (e) { return { ok: false, erreur: String(e) }; } }}
            lireReflet={id => refletEveil('noc-recette', id, fiche.current)}
            terminer={async (_campagne, id, annuler) => { const w = actuel.current.ecriture; if (!w || w.id !== id) throw new Error('Intention absente du banc.');
                await executerRaccordEveil(w, { lire: () => fiche.current, ecrire: d => { fiche.current = d; }, confirmer: async () => {},
                    terminer: async recu => ecrire(terminerEcriture(actuel.current, w.personnageId, id, !!recu, false, 'Recette en mémoire')) }, annuler);
            }} /> : <VueJoueurEveilNoc vue={vuePour(etat, { role: 'joueur', personnageId: role }) as VueEveilJoueur} />}
    </>;
}
createRoot(document.getElementById('root')!).render(<Banc />);
