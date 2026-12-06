import { lazy, Suspense, Component, type ReactNode } from 'react';
import type { CommandeDeModule, ResultatDeModule } from './protocole';
import type { VueMuthurMJ, VueMuthurJoueur } from '../../../outils/alien/modules/muthur/moteur.mjs';
import type { EtatDetecteur } from '../../../outils/alien/modules/detecteur/moteur.mjs';
import '../../../outils/alien/modules/muthur/style.css';
import '../../../outils/alien/modules/detecteur/style.css';
import '../../../outils/star-trek/lcars/style.css';
import type { VueLcarsMJ, VueLcarsJoueur } from '../../../outils/star-trek/lcars/moteur.mjs';

/**
 * `lieu` : le poste MJ ou la tablette du meneur (07/11/2026). Deux pupitres touchent aux données
 * du poste — l'écriture du coût des TMR sur la fiche, la fiche de Maison et la Menace de Dune — :
 * sur la tablette, ces gestes restent au poste et le pupitre le dit.
 */
type Props = { vue: unknown; horloge?: () => number; envoyerCommande: (commande: CommandeDeModule) => Promise<ResultatDeModule>; lieu?: 'poste' | 'tablette' };
const vueTmr = lazy(async () => {
    const { VuesTMR } = await import('./tmr/VuesTMR');
    return { default: (props: Props) => <VuesTMR {...props} vue={props.vue as import('../../../outils/reve-de-dragon/tmr/moteur.mjs').VueTMRMJ | import('../../../outils/reve-de-dragon/tmr/moteur.mjs').VueTMRJoueur} /> };
});
const mjTmr = lazy(async () => {
    const { PupitreTMR } = await import('./tmr/PupitreTMR');
    return { default: (props: Props) => <PupitreTMR {...props} surLePoste={props.lieu !== 'tablette'} vue={props.vue as import('../../../outils/reve-de-dragon/tmr/moteur.mjs').VueTMRMJ} /> };
});
const joueurLcars = lazy(async () => {
    const { VueJoueur } = await import('../../../outils/star-trek/lcars/vues.mjs');
    return { default: (props: Props) => <VueJoueur {...props} vue={props.vue as VueLcarsJoueur} /> };
});
const mjLcars = lazy(async () => {
    const { PupitreMJ } = await import('../../../outils/star-trek/lcars/vues.mjs');
    return { default: (props: Props) => <PupitreMJ {...props} vue={props.vue as VueLcarsMJ} /> };
});
const joueurMuthur = lazy(async () => {
    const { VueJoueur } = await import('../../../outils/alien/modules/muthur/vues.mjs');
    return { default: (props: Props) => <VueJoueur vue={props.vue as VueMuthurJoueur} horloge={props.horloge} envoyerCommande={props.envoyerCommande} /> };
});
const mjMuthur = lazy(async () => {
    const { PupitreMJ } = await import('../../../outils/alien/modules/muthur/vues.mjs');
    return { default: (props: Props) => <PupitreMJ vue={props.vue as VueMuthurMJ} envoyerCommande={props.envoyerCommande} /> };
});
const joueurDetecteur = lazy(async () => {
    const { VueJoueur } = await import('../../../outils/alien/modules/detecteur/vues.mjs');
    return { default: (props: Props) => <VueJoueur vue={props.vue as EtatDetecteur} horloge={props.horloge} envoyerCommande={props.envoyerCommande} /> };
});
const mjDetecteur = lazy(async () => {
    const { PupitreMJ } = await import('../../../outils/alien/modules/detecteur/vues.mjs');
    return { default: (props: Props) => <PupitreMJ vue={props.vue as EtatDetecteur} envoyerCommande={props.envoyerCommande} /> };
});
const joueurCombatSpatial = lazy(async () => {
    const { VueEquipage } = await import('./combatSpatial/VuesCombatSpatial');
    return { default: (props: Props) => <VueEquipage vue={props.vue as import('../../../outils/alien/modules/combat-spatial/moteur.mjs').VueCombatSpatial} envoyerCommande={props.envoyerCommande} /> };
});
const joueurColonie = lazy(async () => {
    const { VueColonieJoueur } = await import('./colonieAlien/VuesColonie');
    return { default: (props: Props) => <VueColonieJoueur vue={props.vue as import('../../../outils/alien/modules/colonie/moteur.mjs').VueColonie} envoyerCommande={props.envoyerCommande} /> };
});
const mjColonie = lazy(async () => {
    const { PupitreColonie } = await import('./colonieAlien/VuesColonie');
    return { default: (props: Props) => <PupitreColonie vue={props.vue as import('../../../outils/alien/modules/colonie/moteur.mjs').VueColonie} envoyerCommande={props.envoyerCommande} /> };
});
const mjCombatSpatial = lazy(async () => {
    const { PupitreCombatSpatial } = await import('./combatSpatial/VuesCombatSpatial');
    return { default: (props: Props) => <PupitreCombatSpatial vue={props.vue as import('../../../outils/alien/modules/combat-spatial/moteur.mjs').VueCombatSpatial} envoyerCommande={props.envoyerCommande} /> };
});
const joueurOperations = lazy(async () => {
    const { VueEquipageOperations } = await import('./operationsStarTrek/VuesOperations');
    return { default: (props: Props) => <VueEquipageOperations vue={props.vue as import('../../../outils/star-trek/operations/moteur.mjs').VueOperations} envoyerCommande={props.envoyerCommande} /> };
});
const mjOperations = lazy(async () => {
    const { PupitreOperations } = await import('./operationsStarTrek/VuesOperations');
    return { default: (props: Props) => <PupitreOperations vue={props.vue as import('../../../outils/star-trek/operations/moteur.mjs').VueOperations} envoyerCommande={props.envoyerCommande} /> };
});
// TRV-M1 (27/11/2026) : le vaisseau de Traveller — pupitre à trois colonnes, vue de l'équipage en lecture seule.
const joueurVaisseauTraveller = lazy(async () => {
    const { VueEquipageVaisseauTraveller } = await import('./vaisseauTraveller/VuesVaisseauTraveller');
    return { default: (props: Props) => <VueEquipageVaisseauTraveller vue={props.vue as import('../../../outils/traveller/vaisseau/moteur.mjs').VueVaisseau} /> };
});
const mjVaisseauTraveller = lazy(async () => {
    const { PupitreVaisseauTraveller } = await import('./vaisseauTraveller/VuesVaisseauTraveller');
    return { default: (props: Props) => <PupitreVaisseauTraveller vue={props.vue as import('../../../outils/traveller/vaisseau/moteur.mjs').VueVaisseau} envoyerCommande={props.envoyerCommande} /> };
});
// NOC-M1, David le 28/11/2026 : maquettes retenues avec les rappels de l’identité du thème NOC.
const joueurAdministrationNoc = lazy(async () => {
    const { VueDocumentsAdministration } = await import('./administrationNoc/VuesAdministrationNoc');
    return { default: (props: Props) => <VueDocumentsAdministration vue={props.vue as import('../../../outils/noc/administration/moteur.mjs').VueDocumentsJoueur} /> };
});
const mjAdministrationNoc = lazy(async () => {
    const { PupitreAdministrationNoc } = await import('./administrationNoc/VuesAdministrationNoc');
    return { default: (props: Props) => <PupitreAdministrationNoc vue={props.vue as import('../../../outils/noc/administration/moteur.mjs').VueAdministrationMJ} envoyerCommande={props.envoyerCommande} /> };
});
const REGISTRE_DES_VUES = new Map([
    ...['pendragon-hiver', 'pendragon-passions', 'pendragon-honneur', 'pendragon-ecurie', 'pendragon-famille', 'pendragon-cour'].map(id => [id, {
        joueur: lazy(async () => { const { JoueurPendragon } = await import('./pendragon/PupitrePendragon'); return { default: (p: Props) => <JoueurPendragon vue={p.vue} envoyerCommande={p.envoyerCommande} /> }; }),
        mj: lazy(async () => { const { PupitrePendragon } = await import('./pendragon/PupitrePendragon'); return { default: (p: Props) => <PupitrePendragon vue={p.vue} envoyerCommande={p.envoyerCommande} surLePoste={p.lieu !== 'tablette'} /> }; }),
    }] as const),
    ['noc-eveil-transcendance', {
        joueur: lazy(async () => { const { VueJoueurEveilNoc } = await import('./eveilNoc/VuesEveilNoc'); return { default: (p: Props) => <VueJoueurEveilNoc vue={p.vue as import('../../../outils/noc/eveil/moteur.mjs').VueEveilJoueur} /> }; }),
        mj: lazy(async () => { const { PupitreEveilNoc } = await import('./eveilNoc/VuesEveilNoc'); return { default: (p: Props) => <PupitreEveilNoc vue={p.vue as import('../../../outils/noc/eveil/moteur.mjs').VueEveilMJ} envoyerCommande={p.envoyerCommande} surLePoste={p.lieu !== 'tablette'} /> }; }),
    }],
    ['noc-archives-cladogrammes', {
        joueur: lazy(async () => { const { VueJoueurArchivesNoc } = await import('./archivesNoc/VuesArchivesNoc'); return { default: (p: Props) => <VueJoueurArchivesNoc vue={p.vue as import('../../../outils/noc/archives/moteur.mjs').VueArchivesJoueur} /> }; }),
        mj: lazy(async () => { const { PupitreArchivesNoc } = await import('./archivesNoc/VuesArchivesNoc'); return { default: (p: Props) => <PupitreArchivesNoc vue={p.vue as import('../../../outils/noc/archives/moteur.mjs').VueArchivesMJ} envoyerCommande={p.envoyerCommande} /> }; }),
    }],
    ['noc-sources-factions', {
        joueur: lazy(async () => { const { VueJoueurSourcesNoc } = await import('./sourcesNoc/VuesSourcesNoc'); return { default: (p: Props) => <VueJoueurSourcesNoc vue={p.vue as import('../../../outils/noc/sources/moteur.mjs').VueSourcesJoueur} /> }; }),
        mj: lazy(async () => { const { PupitreSourcesNatif } = await import('./sourcesNoc/PupitreSourcesNatif'); return { default: (p: Props) => <PupitreSourcesNatif vue={p.vue as import('../../../outils/noc/sources/moteur.mjs').VueSourcesMJ} envoyerCommande={p.envoyerCommande} surLePoste={p.lieu !== 'tablette'} /> }; }),
    }],
    ['noc-administration', { joueur: joueurAdministrationNoc, mj: mjAdministrationNoc }],
    ['traveller-vaisseau', { joueur: joueurVaisseauTraveller, mj: mjVaisseauTraveller }],
    ['dune-conflits', {
        joueur: lazy(async () => { const { PlateauDune } = await import('./dune/VuesDune'); return { default: (p: Props) => <PlateauDune vue={p.vue as import('../dice/systemes/conflitsDeDune').ConflitDune} /> }; }),
        mj: lazy(async () => { const { PupitreDune } = await import('./dune/VuesDune'); return { default: (p: Props) => <PupitreDune surLePoste={p.lieu !== 'tablette'} vue={p.vue as import('../dice/systemes/conflitsDeDune').ConflitDune} envoyerCommande={p.envoyerCommande} /> }; }),
    }],
    ['star-trek-operations', { joueur: joueurOperations, mj: mjOperations }],
    ['rdd-tmr', { joueur: vueTmr, mj: mjTmr }],
    ['star-trek-lcars', { joueur: joueurLcars, mj: mjLcars }],
    ['alien-muthur', { joueur: joueurMuthur, mj: mjMuthur }],
    ['alien-detecteur', { joueur: joueurDetecteur, mj: mjDetecteur }],
    ['alien-combat-spatial', { joueur: joueurCombatSpatial, mj: mjCombatSpatial }],
    ['alien-colonie', { joueur: joueurColonie, mj: mjColonie }],
]);
class GardeDuModule extends Component<{ children: ReactNode }, { echec: boolean }> {
    state = { echec: false };
    static getDerivedStateFromError() { return { echec: true }; }
    render() { return this.state.echec ? <p role="alert" className="p-4 text-etat-danger">Le module n’a pas pu s’afficher. Reviens à la liste pour le rouvrir.</p> : this.props.children; }
}
export function VueDeModule({ id, role, ...props }: Props & { id: string; role: 'mj' | 'joueur' }) {
    const Vue = REGISTRE_DES_VUES.get(id)?.[role];
    return Vue ? <GardeDuModule><Suspense fallback={<p className="p-4 text-app-muted">Ouverture du module…</p>}><Vue {...props} /></Suspense></GardeDuModule>
        : <p className="text-app-muted">Ce module est indisponible dans cette version.</p>;
}
