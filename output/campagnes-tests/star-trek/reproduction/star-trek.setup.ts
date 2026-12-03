import {Buffer} from 'node:buffer';
import {vi} from 'vitest';
// AdmZip exige l'identité Uint8Array de Node pour décompresser ses Buffer.
// jsdom expose une autre classe ; appliquer le même contexte à tous les fichiers de la recette.
vi.stubGlobal('Uint8Array',Object.getPrototypeOf(Buffer.prototype).constructor);
