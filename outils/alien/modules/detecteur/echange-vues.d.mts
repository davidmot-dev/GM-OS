import type { ReactElement } from 'react';
import type { EtatDetecteur } from './moteur.mjs';
/** Exporter un préréglage en fichier `.m314.json` ou en importer un, toujours comme nouveau préréglage. */
export function EchangeDePrereglages(props: {
  prereglages: EtatDetecteur['prereglages'];
  envoyer: (id: string, charge: unknown) => Promise<boolean>;
  occupe: boolean;
}): ReactElement;
