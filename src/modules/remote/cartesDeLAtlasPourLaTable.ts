import type { AtlasMap } from '../../types/chronicle.types';
import { echelleDeLaCarte, type RegistreDesEchelles } from '../map/echelle/registreDesEchelles';

/**
 * **Les cartes de l'Atlas telles qu'elles partent vers les tablettes.**
 *
 * L'image devient une adresse que la tablette peut ouvrir, et l'échelle que le meneur a rangée
 * pour cette carte part avec elle (chantier des échelles, T19, C21) : la règle de la tablette
 * en a besoin. ⚠️ L'échelle se lit sous l'adresse **d'origine**, avant qu'elle soit remplacée :
 * le registre du meneur ne connaît pas l'adresse envoyable.
 */
export function cartesDeLAtlasPourLaTable(
    cartes: readonly AtlasMap[],
    registre: RegistreDesEchelles,
    adresseEnvoyable: (adresse: string) => Promise<string>,
): Promise<AtlasMap[]> {
    return Promise.all(cartes.map(async (carte) => ({
        ...carte,
        fileUrl: carte.fileUrl ? await adresseEnvoyable(carte.fileUrl) : '',
        echelle: echelleDeLaCarte(registre, carte.fileUrl),
    })));
}
