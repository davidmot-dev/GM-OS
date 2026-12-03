import { createRoot } from 'react-dom/client';
import { VuesPendragon, type VuePendragon } from '../../../src/modules/modulesDuJeu/pendragon/VuesPendragon';
import vues from '../../../output/pendragon-modules/recette/vues.json';
const choix = new URLSearchParams(location.search).get('vue') ?? 'hiver-mj';
const vue = (vues as unknown as Record<string, VuePendragon>)[choix];
createRoot(document.getElementById('root')!).render(<VuesPendragon vue={vue} actif="alice" choisir={() => {}} transmettre={async () => {}} surLePoste={vue.role === 'mj'} />);
