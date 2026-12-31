import React, { useState } from 'react';
import { Bouton, Etiquette } from '../../../../components/socle';
import type { TableEntry } from '../../../tables/types';
import { lireLaLigne } from './lireLaLigneDeWarhammer';

/**
 * **Un tirage sur une table de Warhammer**, sorti de `CoupDeWarhammer.tsx` le 31/12/2026 pour servir aussi à
 * la Corruption, aux prières et à la magie. Au poste seulement : les tables ne sont pas chargées sur la tablette.
 */
const deuxChiffres = (n: number) => (n % 100 === 0 ? '00' : String(n).padStart(2, '0'));

/** Un tirage de Table-OS de Warhammer. La ligne se lit ; rien ne s'applique seul. */
export const TirageWarhammer: React.FC<{
    titre: string;
    texte: string;
    bouton: string;
    /** Lance ses dés, et dit la table à lire et le nombre lu. */
    tirer: () => { table: { univers: string; table: string }; de: number; lu: number; precision?: string };
    consigner: (titre: string, texte: string) => void;
    /** Le résultat est appliqué : il ne se tire plus. */
    fige?: boolean;
    children?: React.ReactNode;
}> = ({ titre, texte, bouton, tirer, consigner, fige = false, children }) => {
    const [ligne, setLigne] = useState<{ tete: string; entree?: TableEntry } | null>(null);
    const lancer = async () => {
        const { table, de, lu, precision } = tirer();
        const entree = await lireLaLigne(table, lu);
        if (entree === null) return;
        const tete = [`${deuxChiffres(de)}${lu === de ? '' : `, lu ${String(lu).padStart(2, '0')}`}`, precision].filter(Boolean).join(' · ');
        setLigne({ tete, ...(entree ? { entree } : {}) });
        consigner(titre, [tete, entree?.title, entree?.effect].filter(Boolean).join(' — '));
    };
    return (
        <div data-tirage-warhammer className="flex flex-col gap-2 rounded-lg border border-app-border/60 p-3">
            <div className="flex flex-wrap items-center gap-3">
                <Etiquette ton="danger">{titre}</Etiquette>
                <span className="flex-1 basis-48 text-xs">{texte}</span>
                <Bouton variante="danger" cibleTactile disabled={fige} onClick={() => { void lancer(); }}>{ligne ? 'Tirer à nouveau' : bouton}</Bouton>
            </div>
            {ligne && (
                <p role="status" className="text-sm">
                    <span className="font-mono text-app-text/60">{ligne.tete}</span>{' '}
                    <strong>{ligne.entree?.title}</strong>{ligne.entree?.effect ? ` : ${ligne.entree.effect}` : ''}
                </p>
            )}
            {children}
        </div>
    );
};
