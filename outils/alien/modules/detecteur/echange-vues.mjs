/**
 * **Échanger un préréglage** — 22/12/2026, demande de David. Exporter un préréglage en fichier
 * `.m314.json`, ou en importer un : l'import crée toujours un NOUVEAU préréglage, le plan en cours ne
 * bouge pas (décision de David). Le moteur refait tous les contrôles à la commande.
 * Section propre au détecteur : le composant commun des préréglages n'est pas modifié.
 */
import { createElement as h, useRef, useState } from 'react';
import { depuisFichier, nomDeFichier, resumeDuFichier, versFichier, TAILLE_MAX_DU_FICHIER, EXTENSION_DU_FICHIER } from './fichier.mjs';
import { LIMITE_DES_PREREGLAGES } from '../prereglages.mjs';

const bouton = (texte, props = {}) => h('button', { type: 'button', ...props }, texte);
const memeNom = (a, b) => a.trim().toLocaleLowerCase('fr') === b.trim().toLocaleLowerCase('fr');

function lireLeFichier(fichier) {
  return new Promise((resolve, reject) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resolve(String(lecteur.result));
    lecteur.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    lecteur.readAsText(fichier, 'utf-8');
  });
}

function telecharger(texte, nom) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'application/json;charset=utf-8' }));
  const lien = document.createElement('a'); lien.href = url; lien.download = nom;
  document.body.append(lien); lien.click(); lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function EchangeDePrereglages({ prereglages, envoyer, occupe }) {
  const exportables = prereglages.filter(p => p.discret);
  const [aExporter, choisirExport] = useState(''), [enAttente, attendre] = useState(null), [nom, nommer] = useState('');
  const [statut, annoncer] = useState(''), [refus, refuser] = useState('');
  const numero = useRef(0), champ = useRef(null);
  const choisi = exportables.find(p => p.id === aExporter) ?? exportables[0];
  const nomPris = enAttente && prereglages.some(p => memeNom(p.nom, nom));
  const plein = prereglages.length >= LIMITE_DES_PREREGLAGES;
  const nomValide = nom.trim().length > 0 && nom.trim().length <= 80;

  function exporter() {
    refuser(''); annoncer('');
    try { telecharger(versFichier(choisi), nomDeFichier(choisi.nom)); annoncer(`Préréglage « ${choisi.nom} » exporté.`); }
    catch (e) { refuser(`Export impossible. ${e.message}`); }
  }
  async function lire(evenement) {
    const n = ++numero.current, fichier = evenement.target.files?.[0];
    evenement.target.value = ''; attendre(null); refuser(''); annoncer('');
    if (!fichier) return;
    try {
      if (fichier.size > TAILLE_MAX_DU_FICHIER) throw new Error('Le fichier dépasse 1 Mio.');
      const lu = depuisFichier(await lireLeFichier(fichier));
      if (n !== numero.current) return;
      attendre(lu); nommer(lu.nom);
    } catch (e) {
      if (n !== numero.current) return;
      refuser(`Import refusé. ${e.message} Rien n’a changé.`);
    }
  }
  async function confirmer() {
    if (!enAttente || nomPris || plein || !nomValide) return;
    const nomFinal = nom.trim();
    if (await envoyer('importer-prereglage', { prereglageId: 'prereglage-' + crypto.randomUUID(), nom: nomFinal, contenu: enAttente.contenu })) {
      numero.current++; attendre(null);
      annoncer(`Préréglage « ${nomFinal} » importé. Rappelle-le depuis la liste des préréglages pour le jouer.`);
    }
  }
  function annuler() { numero.current++; attendre(null); refuser(''); annoncer(''); }

  return h('section', { className: 'detecteur-carte', 'aria-label': 'Échanger un préréglage' },
    h('h3', null, 'Échanger un préréglage'),
    h('p', null, `Un fichier ${EXTENSION_DU_FICHIER} garde tout un préréglage : réglages, effets, plan, pions, porteur et batterie. L’import crée un nouveau préréglage ; le plan en cours ne change pas. Le joueur qui oriente le M314 n’est pas transporté.`),
    exportables.length > 0 && h('div', null,
      h('label', null, 'Préréglage à exporter', h('select', { 'aria-label': 'Préréglage à exporter', value: choisi?.id ?? '', disabled: occupe, onChange: e => choisirExport(e.target.value) },
        exportables.map(p => h('option', { key: p.id, value: p.id }, p.nom)))),
      bouton('Exporter ce préréglage', { disabled: occupe || !choisi, onClick: exporter })),
    h('input', { ref: champ, type: 'file', accept: `${EXTENSION_DU_FICHIER},.json,application/json`, hidden: true, 'aria-label': 'Fichier du préréglage à importer', onChange: lire }),
    bouton('Importer un préréglage', { disabled: occupe || plein, onClick: () => champ.current?.click() }),
    plein && h('p', null, `Limite de ${LIMITE_DES_PREREGLAGES} préréglages atteinte : supprimes-en un pour importer.`),
    enAttente && h('div', { role: 'group', 'aria-label': 'Confirmer l’import' },
      h('p', null, resumeDuFichier(enAttente)),
      h('label', null, 'Nom du nouveau préréglage', h('input', { value: nom, maxLength: 80, disabled: occupe, onChange: e => nommer(e.target.value) })),
      nomPris && h('p', { role: 'alert' }, 'Ce nom est déjà pris par un préréglage : choisis-en un autre.'),
      bouton('Confirmer l’import', { disabled: occupe || nomPris || plein || !nomValide, onClick: confirmer }),
      bouton('Annuler', { disabled: occupe, onClick: annuler })),
    refus && h('p', { role: 'alert' }, refus),
    statut && h('p', { role: 'status' }, statut));
}
