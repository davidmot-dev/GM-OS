import { resoudreCorpus, slug } from '../../../electron/corpusSysteme';
import { validerLeManifeste, validerLesReferences } from '../../../outils/modules-du-jeu/contrat.mjs';
import manifesteMuthur from '../../../outils/alien/modules/muthur/manifeste.json';
import manifesteHiverPendragon from '../../../outils/pendragon/modules/hiver/manifeste.json';
import manifestePassionsPendragon from '../../../outils/pendragon/modules/passions/manifeste.json';
import manifesteHonneurPendragon from '../../../outils/pendragon/modules/honneur/manifeste.json';
import manifesteEcuriePendragon from '../../../outils/pendragon/modules/ecurie/manifeste.json';
import manifesteFamillePendragon from '../../../outils/pendragon/modules/famille/manifeste.json';
import manifesteCourPendragon from '../../../outils/pendragon/modules/cour/manifeste.json';
import manifesteDetecteur from '../../../outils/alien/modules/detecteur/manifeste.json';
import manifesteCombatSpatial from '../../../outils/alien/modules/combat-spatial/manifeste.json';
import manifesteColonie from '../../../outils/alien/modules/colonie/manifeste.json';
import manifesteLcars from '../../../outils/star-trek/lcars/manifeste.json';
import manifesteOperations from '../../../outils/star-trek/operations/manifeste.json';
import manifesteTmr from '../../../outils/reve-de-dragon/tmr/manifeste.json';
import manifesteDune from '../../../outils/dune/conflits/manifeste.json';
import manifesteVaisseauTraveller from '../../../outils/traveller/vaisseau/manifeste.json';
import manifesteAdministrationNoc from '../../../outils/noc/administration/manifeste.json';
import manifesteSourcesNoc from '../../../outils/noc/sources/manifeste.json';
import manifesteArchivesNoc from '../../../outils/noc/archives/manifeste.json';
import manifesteEveilNoc from '../../../outils/noc/eveil/manifeste.json';
import type { ModuleDuCatalogue, ModuleDuPilote, ReferenceDeModuleDuJeu } from './types';

// Registre explicite : aucun chemin, script ou URL fourni par un pilote n'est exécuté.
if (validerLeManifeste(manifesteMuthur).length) throw new Error('Manifeste MU/TH/UR invalide.');
if (validerLeManifeste(manifesteDetecteur).length) throw new Error('Manifeste du détecteur invalide.');
if (validerLeManifeste(manifesteCombatSpatial).length) throw new Error('Manifeste du combat spatial invalide.');
if (validerLeManifeste(manifesteColonie).length) throw new Error('Manifeste de la colonie invalide.');
if (validerLeManifeste(manifesteLcars).length) throw new Error('Manifeste LCARS invalide.');
if (validerLeManifeste(manifesteOperations).length) throw new Error('Manifeste des opérations Star Trek invalide.');
if (validerLeManifeste(manifesteTmr).length) throw new Error('Manifeste TMR invalide.');
if (validerLeManifeste(manifesteDune).length) throw new Error('Manifeste Dune invalide.');
if (validerLeManifeste(manifesteVaisseauTraveller).length) throw new Error('Manifeste du vaisseau de Traveller invalide.');
if (validerLeManifeste(manifesteAdministrationNoc).length) throw new Error('Manifeste du Bureau NOC invalide.');
if (validerLeManifeste(manifesteArchivesNoc).length) throw new Error('Manifeste des archives NOC invalide.');
if (validerLeManifeste(manifesteEveilNoc).length) throw new Error('Manifeste Éveil et Transcendance NOC invalide.');
export const CATALOGUE_DES_MODULES: readonly ModuleDuCatalogue[] = [
    ...[manifesteHiverPendragon, manifestePassionsPendragon, manifesteHonneurPendragon, manifesteEcuriePendragon, manifesteFamillePendragon, manifesteCourPendragon].map(m => {
        if (validerLeManifeste(m).length) throw new Error('Manifeste Pendragon invalide.');
        return { id: m.id, libelle: m.libelle, description: m.description, corpusCompatibles: m.corpusCompatibles, adaptation: 'prete' as const };
    }),
    { id: manifesteEveilNoc.id, libelle: manifesteEveilNoc.libelle, description: manifesteEveilNoc.description,
        corpusCompatibles: manifesteEveilNoc.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteArchivesNoc.id, libelle: manifesteArchivesNoc.libelle, description: manifesteArchivesNoc.description,
        corpusCompatibles: manifesteArchivesNoc.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteSourcesNoc.id, libelle: manifesteSourcesNoc.libelle, description: manifesteSourcesNoc.description,
        corpusCompatibles: manifesteSourcesNoc.corpusCompatibles, adaptation: 'prete' },
    // NOC-M1, David le 28/11/2026 : les formulaires du Bureau, sans doublonner les réserves de Cabale.
    { id: manifesteAdministrationNoc.id, libelle: manifesteAdministrationNoc.libelle, description: manifesteAdministrationNoc.description,
        corpusCompatibles: manifesteAdministrationNoc.corpusCompatibles, adaptation: 'prete' },
    // TRV-M1 (27/11/2026) : le vaisseau de l'équipage, le saut, le carburant et la période de maintenance.
    { id: manifesteVaisseauTraveller.id, libelle: manifesteVaisseauTraveller.libelle, description: manifesteVaisseauTraveller.description,
        corpusCompatibles: manifesteVaisseauTraveller.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteDune.id, libelle: manifesteDune.libelle, description: manifesteDune.description, corpusCompatibles: manifesteDune.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteTmr.id, libelle: manifesteTmr.libelle, description: manifesteTmr.description,
        corpusCompatibles: manifesteTmr.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteLcars.id, libelle: manifesteLcars.libelle,
        description: 'Sept consoles de passerelle pilotées par le MJ : interventions, ordres, rapports et médias privés, alertes et diffuseur sonore.',
        corpusCompatibles: manifesteLcars.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteOperations.id, libelle: manifesteOperations.libelle, description: manifesteOperations.description,
        corpusCompatibles: manifesteOperations.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteMuthur.id, libelle: manifesteMuthur.libelle, description: manifesteMuthur.description,
        corpusCompatibles: manifesteMuthur.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteDetecteur.id, libelle: manifesteDetecteur.libelle, description: manifesteDetecteur.description,
        corpusCompatibles: manifesteDetecteur.corpusCompatibles, adaptation: 'prete' },
    { id: manifesteCombatSpatial.id, libelle: manifesteCombatSpatial.libelle, description: manifesteCombatSpatial.description,
        corpusCompatibles: manifesteCombatSpatial.corpusCompatibles, adaptation: 'prete' },
    // § 326 (06/12/2026) : la colonie de Building Better Worlds, fiche et fin de Cycle.
    { id: manifesteColonie.id, libelle: manifesteColonie.libelle, description: manifesteColonie.description,
        corpusCompatibles: manifesteColonie.corpusCompatibles, adaptation: 'prete' },
];

export { validerLesReferences };
/** Les anciens noms de dossiers restent tels quels ; seul le rapprochement emploie leur slug. */
export const moduleCompatible = (module: ModuleDuCatalogue, corpus: string | null) => !!corpus && module.corpusCompatibles.includes(slug(corpus));
export function exigerReferencesDeModules(references: unknown): void {
    const erreurs = validerLesReferences(references);
    if (erreurs.length) throw new Error(`Modules du jeu invalides : ${erreurs.join(' ')}`);
}

type IdentiteDuPilote = { id: string; name: string; corpusId?: string; ragPath?: string; modulesDuJeu?: ReferenceDeModuleDuJeu[] };
export function modulesDuPilote(pilote: IdentiteDuPilote | null | undefined, systemPath?: string) {
    if (!pilote) return { corpusId: null, implicite: false, references: [] as ReferenceDeModuleDuJeu[], modules: [] as ModuleDuPilote[], erreurs: [] as string[] };
    const corpusId = resoudreCorpus({ systemId: pilote.id, systemName: pilote.name, corpusId: pilote.corpusId,
        ragPath: pilote.ragPath, systemPath, dossiersConnus: [...new Set(CATALOGUE_DES_MODULES.flatMap(m => m.corpusCompatibles))] }).id;
    const implicite = pilote.modulesDuJeu === undefined;
    const erreurs = validerLesReferences(pilote.modulesDuJeu);
    const references: ReferenceDeModuleDuJeu[] = erreurs.length ? [] : implicite
        ? (corpusId === 'alien' ? CATALOGUE_DES_MODULES.filter(m => m.corpusCompatibles.includes(corpusId)).map(m => ({ id: m.id })) : [])
        : pilote.modulesDuJeu!.map(reference => ({ ...reference }));
    const modules: ModuleDuPilote[] = references.map(reference => {
        const connu = CATALOGUE_DES_MODULES.find(m => m.id === reference.id);
        return { reference, libelle: reference.libelle || connu?.libelle || reference.id,
            description: connu?.description || 'Ce module est absent du catalogue de cette version.',
            // Le manifeste utilise des identifiants ; les anciens dossiers peuvent porter des espaces.
            // Comparer leur slug ne renomme ni le corpus ni son chemin (RdD, 18/10/2026).
            disponibilite: !connu ? 'inconnu' : !moduleCompatible(connu, corpusId) ? 'incompatible'
                : connu.adaptation === 'prete' ? 'pret' : 'a-adapter' };
    });
    return { corpusId, implicite, references, modules, erreurs };
}
