import { createRoot } from 'react-dom/client';
import { VuesPendragon, type VuePendragon } from '../../../src/modules/modulesDuJeu/pendragon/VuesPendragon';
import vues from '../../../output/pendragon-m4-m6/recette/vues.json';
const vue = (vues as unknown as Record<string, VuePendragon>)[new URLSearchParams(location.search).get('vue') ?? 'ecurie-mj']!;
createRoot(document.getElementById('root')!).render(<VuesPendragon vue={vue} actif="alice" choisir={() => {}} transmettre={async () => {}} surLePoste={vue.role === 'mj'} />);
