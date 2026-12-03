import { useState } from 'react';
import type { VueHiver } from '../../../../outils/pendragon/modules/hiver';
import type { VuePassions } from '../../../../outils/pendragon/modules/passions';
import type { VueHonneur } from '../../../../outils/pendragon/modules/honneur';
import type { VueEcurie } from '../../../../outils/pendragon/modules/ecurie';
import type { VueFamille } from '../../../../outils/pendragon/modules/famille';
import type { VueCour } from '../../../../outils/pendragon/modules/cour';
import { Bilan, CadrePendragon, Rubrique, Formulaire, type Transmettre } from './ElementsPendragon';
import { b } from './champsPendragon';
import { VueHiverPendragon } from './VueHiver';
import { VuePassionsPendragon } from './VuePassions';
import { VueHonneurPendragon } from './VueHonneur';
import { VueEcuriePendragon } from './VueEcurie';
import { VueFamillePendragon } from './VueFamille';
import { VueCourPendragon } from './VueCour';
import './pendragon.css';
export type VuePendragon = VueHiver | VuePassions | VueHonneur | VueEcurie | VueFamille | VueCour;
export function VuesPendragon({ vue, actif, choisir, transmettre, confirmer, confirmerCreation, surLePoste = false, occupe = false, erreur = '' }: { vue: VuePendragon; actif: string; choisir: (id: string) => void; transmettre: Transmettre; confirmer?: (annuler: boolean) => Promise<void>; confirmerCreation?: (annuler: boolean) => Promise<void>; surLePoste?: boolean; occupe?: boolean; erreur?: string }) {
    const dossier = vue.type === 'hiver' ? vue.dossiers.filter(d => d.personnageId === actif).at(-1) : null;
    const r = vue.reflets.find(r => r.personnageId === actif), bilanReflet = vue.ecriture ? vue.reflets.find(r => r.personnageId === vue.ecriture!.personnageId) ?? (vue.type === 'hiver' ? vue.dossiers.find(d => d.personnageId === vue.ecriture!.personnageId && d.statut === 'propose')?.base : undefined) : r;
    const creation = vue.type === 'famille' ? vue.creation : null;
    const titres = { hiver: 'Les chroniques de l’hiver', passions: 'Passions et afflictions', honneur: 'Honneur et faveurs', ecurie: 'Écurie et combat monté', famille: 'Famille et succession', cour: 'Tournois et vie de cour' };
    const sousTitres = { hiver: dossier ? `Phase d’hiver · Année ${dossier.annee}` : 'Phase d’hiver · Registre annuel', passions: 'Invocations, Crises et temps de la fiction', honneur: 'Services rendus, parole donnée et réputation', ecurie: 'Les cinq montures du chevalier', famille: 'La mémoire des lignées et des héritiers', cour: 'Les lices, le festin et la faveur du seigneur' };
    return <CadrePendragon titre={titres[vue.type]} role={vue.role} sousTitre={sousTitres[vue.type]} personnages={vue.personnages} actif={actif} choisir={choisir}
        gauche={vue.type === 'hiver' && <Rubrique titre={`Progression annuelle · ${Math.min(11, dossier?.etape ?? 0)}/11`}><ol className="pdr-progression">{vue.etapes.map((e, i) => <li key={e} className={dossier?.etape === i ? 'pdr-courant' : dossier && dossier.etape > i ? 'pdr-fait' : ''} aria-current={dossier?.etape === i ? 'step' : undefined}>{e}</li>)}</ol></Rubrique>}
        centre={<>{erreur && <p role="alert" className="pdr-erreur">{erreur}</p>}{occupe && <p role="status">Enregistrement en cours…</p>}{actif ? <fieldset disabled={occupe || !!vue.ecriture || !!creation}>
            {vue.type === 'hiver' ? <VueHiverPendragon key={actif} vue={vue} personnageId={actif} transmettre={transmettre} /> : vue.type === 'passions' ? <VuePassionsPendragon vue={vue} personnageId={actif} transmettre={transmettre} /> : vue.type === 'honneur' ? <VueHonneurPendragon vue={vue} personnageId={actif} transmettre={transmettre} /> : vue.type === 'ecurie' ? <VueEcuriePendragon vue={vue} personnageId={actif} transmettre={transmettre} /> : vue.type === 'famille' ? <VueFamillePendragon vue={vue} personnageId={actif} transmettre={transmettre} /> : <VueCourPendragon vue={vue} personnageId={actif} transmettre={transmettre} />}
        </fieldset> : <p>Ajouter un chevalier à la campagne pour ouvrir son registre.</p>}</>}
        droite={<>{vue.role === 'mj' && (creation ? <Rubrique titre="Nouvelle fiche à examiner"><p>{creation.nom} · Naissance {creation.naissance} · Gloire parentale {creation.gloire}</p><p>Référence historique {creation.dateReference} · {creation.parents.map(p => `${p.nom} : ${p.gloire}${p.chevalier ? ' (chevalier)' : ''}`).join(' ; ')}</p><p>Particularité : {creation.particularite || 'À compléter'}</p><p>{creation.decisions}</p><p>Nouvelle fiche sous le joueur du prédécesseur, à compléter. Le prédécesseur reste intact.</p>{surLePoste && confirmerCreation ? <Formulaire titre="Confirmer la succession" bouton="Confirmer la décision" champs={[{ nom: 'annuler', libelle: 'Annuler la création préparée', type: 'checkbox' }]} soumettre={f => confirmerCreation(b(f, 'annuler'))} /> : <p>Confirmer au poste MJ.</p>}</Rubrique> : <Bilan w={vue.ecriture} reflet={bilanReflet} confirmer={confirmer} surLePoste={surLePoste} />)}<Rubrique titre="À la table"><p>{vue.role === 'mj' ? 'Les décisions sont enregistrées dans la campagne. Seul le poste MJ confirme les changements sur une fiche.' : 'Ce dossier appartient à ton chevalier. Le MJ conduit les calculs et valide les conséquences.'}</p><p className="pdr-source">Fermer ce registre conserve les préparations. Le temps réel ne fait avancer aucune durée.</p></Rubrique></>} />;
}
/** Version sans raccord natif pour la tablette du joueur et les essais de composants. */
export function VueJoueurPendragon({ vue, transmettre }: { vue: VuePendragon; transmettre: Transmettre }) {
    const [choisi, choisir] = useState(''), actif = vue.personnages.some(p => p.id === choisi) ? choisi : vue.personnages[0]?.id ?? '';
    return <VuesPendragon vue={vue} actif={actif} choisir={choisir} transmettre={transmettre} />;
}
