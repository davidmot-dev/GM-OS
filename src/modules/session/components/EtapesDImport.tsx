import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';

/** Choisir, lire, trier : où en est l'import d'un paquet (registre § 381, T6). */
export const EtapesDImport: React.FC<{ etape: 2 | 3 }> = ({ etape }) => {
    const { t } = useTranslation();
    const noms = [
        t('modules:session.deck_module.import.etapes.choisir'),
        t('modules:session.deck_module.import.etapes.lire'),
        t('modules:session.deck_module.import.etapes.trier'),
    ];
    return (
        <ol className="flex items-center gap-4 text-sm">
            {noms.map((nom, i) => {
                const n = i + 1;
                return (
                    <li key={nom} aria-current={n === etape ? 'step' : undefined}
                        className={`flex items-center gap-2 ${n === etape ? 'font-bold text-accent' : 'text-app-muted'}`}>
                        <span className={`grid h-6 w-6 place-items-center rounded-full border font-mono text-xs ${n === etape ? 'border-accent' : 'border-app-border'}`}>
                            {n < etape ? <Check size={12} /> : n}
                        </span>
                        {nom}
                    </li>
                );
            })}
        </ol>
    );
};
