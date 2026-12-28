import React from 'react';
import { useTranslation } from 'react-i18next';
import { Panneau } from '../../../components/socle';
import type { ImportDePaquet } from '../import/useImportDePaquet';
import { EtapesDImport } from './EtapesDImport';

/** La lecture d'un PDF ou d'images, dans la bibliothèque (registre § 381, T6). */
export const LectureEnCours: React.FC<{ phase: Extract<ImportDePaquet['phase'], { nom: 'lecture' }>; annuler: () => void }> = ({ phase, annuler }) => {
    const { t } = useTranslation();
    const { fichier, faites, total, dernieres } = phase;
    return (
        <Panneau className="flex flex-col gap-4 border-accent p-5">
            <div className="flex items-center justify-between gap-4">
                <EtapesDImport etape={2} />
                <button type="button" onClick={annuler} className="h-10 rounded-lg border border-app-border px-5 text-sm hover:border-accent/50">
                    {t('modules:session.deck_module.import.annuler')}
                </button>
            </div>
            <div className="flex justify-between gap-4 text-sm">
                <span className="truncate">{t('modules:session.deck_module.import.lecture_de', { fichier })}</span>
                <span className="shrink-0 font-mono text-accent">{t('modules:session.deck_module.import.avancement', { faites, total })}</span>
            </div>
            <progress value={faites} max={total || 1} aria-label={t('modules:session.deck_module.import.lecture_de', { fichier })} className="h-2 w-full accent-accent" />
            <div className="grid h-32 grid-cols-8 gap-3">
                {dernieres.map(d => (
                    <img key={d.page} src={d.adresse} alt="" className="h-32 w-full rounded-md border border-app-border bg-app-surface-2 object-contain" />
                ))}
            </div>
        </Panneau>
    );
};
