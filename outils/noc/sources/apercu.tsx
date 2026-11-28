/** Recette hors ligne : composants, règles et protocole réels, fiche fictive en mémoire. */
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { PupitreSourcesNoc, VueJoueurSourcesNoc } from '../../../src/modules/modulesDuJeu/sourcesNoc/VuesSourcesNoc';
import { executerRaccordSources, refletDeCabale } from '../../../src/modules/modulesDuJeu/sourcesNoc/raccordDesSourcesNoc';
import { creerEtat, appliquerCommande, terminerEcriture, vuePour, type EtatSources, type VueSourcesMJ, type VueSourcesJoueur } from './moteur.mjs';
import { EXEMPLES } from './regles.mjs';
const contexte = { personnages: [{ id: 'ilya', nom: 'Ilya Vorn' }, { id: 'mara', nom: 'Mara Kest' }] }, campagneId = 'noc-recette';
const ficheInitiale: Record<string, unknown> = { 'identity.name': 'L’Aiguille', 'assets.erudition.files': 2, 'assets.erudition.library': 1,
    'assets.social.false_identities': 1, 'assets.status.network': 2, 'network.contacts.0.name': 'Lora', 'network.contacts.1.name': 'Marin' };
const cmd = (e: EtatSources, id: string, charge: unknown) => appliquerCommande(e, { id, charge }, { role: 'mj' }, contexte);
function initial() {
    let e = cmd(creerEtat(), 'reflet', refletDeCabale(campagneId, ficheInitiale, 2));
    for (const s of [EXEMPLES[0], EXEMPLES[1], EXEMPLES[3]]) {
        const r = e.reflet!; e = cmd(e, 'source', { transactionId: `initial-${s.id}`, source: { ...s, controle: true, visible: true, noteLoi: 'SECRET-CUBE' }, dejaInclus: true });
        e = terminerEcriture(e, `groupe:${campagneId}`, e.ecriture!.id, true, false, ''); e = cmd(e, 'reflet', r);
    }
    for (const i of [0, 1]) e = cmd(e, 'affecter', { i, faction: 'goran' });
    e.factions.find(f => f.id === 'dragomir')!.cabale.traque = 5;
    e.factions.find(f => f.id === 'administration')!.cabale.traque = 1;
    e.factions[0].cabale = { traque: 4, sequelles: 1 };
    e.factions[0].membres = [{ id: 'ilya', traque: 3, sequelles: 1 }, { id: 'mara', traque: 4, sequelles: 1 }];
    e.factions.push({ id: 'faction-cachee', nom: 'SECRET-FACTION', visible: false, noteLoi: '', cabale: { traque: 0, sequelles: 0 }, membres: [] });
    // La fiche fictive représente déjà l’exclusion de l’Imprimerie au démarrage.
    return cmd(e, 'reflet', refletDeCabale(campagneId, { ...ficheInitiale, 'assets.social.false_identities': 0 }, 2));
}
export function Banc() {
    const [etat, changer] = useState(initial), courant = useRef(etat), fiche = useRef({ ...ficheInitiale, 'assets.social.false_identities': 0 });
    const [role, choisir] = useState('mj');
    const ecrire = (e: EtatSources) => { courant.current = e; changer(e); };
    return <><nav className="banc-navigation"><button onClick={() => choisir('mj')}>La Loi</button><button onClick={() => choisir('ilya')}>Joueur Ilya</button><button onClick={() => choisir('mara')}>Joueur Mara</button></nav>
        {role === 'mj' ? <PupitreSourcesNoc vue={vuePour(etat, { role: 'mj' }, contexte) as VueSourcesMJ}
            envoyerCommande={async c => { try { ecrire(appliquerCommande(courant.current, c, { role: 'mj' }, contexte)); return { ok: true }; } catch (e) { return { ok: false, erreur: String(e) }; } }}
            confirmer={async annuler => { const w = courant.current.ecriture!;
                await executerRaccordSources(w, { lire: () => ({ sheetData: fiche.current, menace: 2 }), ecrire: d => { fiche.current = d as typeof fiche.current; },
                    confirmer: async () => {}, terminer: async recu => { let e = terminerEcriture(courant.current, `groupe:${campagneId}`, w.id, !!recu, false, 'Banc hors ligne');
                        e = cmd(e, 'reflet', refletDeCabale(campagneId, fiche.current, 2)); ecrire(e); } }, annuler);
            }} /> : <VueJoueurSourcesNoc vue={vuePour(etat, { role: 'joueur', personnageId: role }) as VueSourcesJoueur} />}
    </>;
}
createRoot(document.getElementById('root')!).render(<Banc />);
