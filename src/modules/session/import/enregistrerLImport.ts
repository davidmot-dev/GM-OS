import type { DeckManifest } from '../../../types/deck.types';
import type { PaquetAImporter } from './construireLesPaquets';
import { dosNeutre } from './rendu';

type Pont = Pick<NonNullable<NonNullable<Window['appBridge']>['paquets']>, 'ouvrir' | 'ecrireImage' | 'clore' | 'abandonner'>;

export interface Enregistrement {
    pont: Pont;
    ajouterLePaquet: (paquet: Omit<DeckManifest, 'id'>) => void;
    systemId: string;
    signal?: AbortSignal;
}

/**
 * **Des paquets construits à la bibliothèque** — registre § 381, C5.
 *
 * Les images d'abord, toutes ; les fiches ensuite seulement. Un échec ou une
 * annulation en route ne laisse ni paquet ni image. `copie: false` : la copie de
 * sauvegarde n'a pas pu se faire, à dire au meneur.
 */
export async function enregistrerLImport(
    paquets: PaquetAImporter[],
    { pont, ajouterLePaquet, systemId, signal }: Enregistrement,
): Promise<{ copie: boolean }> {
    const dossiers: string[] = [];
    let copie: boolean;
    try {
        for (const paquet of paquets) {
            signal?.throwIfAborted();
            const dossierId = await pont.ouvrir();
            dossiers.push(dossierId);
            const ecrire = async (nom: string, image: Blob) => {
                signal?.throwIfAborted();
                await pont.ecrireImage(dossierId, nom, new Uint8Array(await image.arrayBuffer()));
            };
            await ecrire('back.webp', paquet.dos ?? await dosNeutre(paquet.format, paquet.orientation));
            for (const [i, carte] of paquet.cartes.entries()) await ecrire(`card_${i + 1}.webp`, carte.image);
        }
        signal?.throwIfAborted();
        ({ copie } = await pont.clore(paquets.map((p, i) => ({ dossierId: dossiers[i], textes: p.cartes.map(c => c.texte) }))));
    } catch (err) {
        // Le ménage ne doit pas masquer la vraie cause ; le démarrage suivant le refait.
        await pont.abandonner(dossiers).catch(() => {});
        throw err;
    }

    const le = Date.now();
    paquets.forEach(({ nom, format, orientation, cartes }, i) => ajouterLePaquet({
        name: nom, systemId, format, orientation,
        folderPath: `paquets-importes/${dossiers[i]}`,
        cardCount: cartes.length, extension: '.webp', filenamePattern: 'card_{n}', useDiscard: true,
        importe: { dossierId: dossiers[i], le },
    }));
    return { copie };
}
