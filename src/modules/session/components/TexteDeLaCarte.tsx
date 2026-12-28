import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';

/**
 * **Le texte de la carte tirée, au poste du meneur** — registre § 381, C12.
 *
 * ⛔ Il reste dans l'état local de cet écran, jamais dans un magasin : les fiches des
 * paquets partent aux tablettes, et une projection emporte sa description. Le canal
 * qui le lit refuse toute autre fenêtre. Une carte sans texte n'affiche rien.
 */
export const TexteDeLaCarte: React.FC<{ dossierId: string; index: number }> = ({ dossierId, index }) => {
    const { t } = useTranslation();
    const [lus, setLus] = useState<{ dossierId: string; textes: string[] } | null>(null);

    useEffect(() => {
        let parti = false;
        window.appBridge?.paquets?.lireLesTextes(dossierId)
            .then(textes => { if (!parti) setLus({ dossierId, textes }); })
            .catch(err => console.error('[Deck-OS] Texte des cartes illisible :', err));
        return () => { parti = true; };
    }, [dossierId]);

    // Les cartes d'un paquet importé se comptent à partir de 1.
    const texte = lus?.dossierId === dossierId ? lus.textes[index - 1] : undefined;
    if (!texte) return null;
    return (
        <section aria-label={t('modules:session.deck_module.player.texte_de_la_carte')}
            className="w-full rounded-xl border border-app-border bg-app-bg/40 p-3 text-left">
            <h4 className="flex items-center gap-1.5 text-ui-11 font-bold text-app-muted">
                <Lock size={12} />{t('modules:session.deck_module.player.texte_de_la_carte')}
            </h4>
            <p className="mt-1.5 max-h-60 overflow-y-auto whitespace-pre-line text-sm text-app-text custom-scrollbar">{texte}</p>
        </section>
    );
};
