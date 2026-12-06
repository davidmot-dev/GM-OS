import React, { useEffect, useState } from 'react';
import LivreALaPage from '../../forge/rules/components/LivreALaPage';
import { useLivresDeLaRacine } from '../../forge/rules/useLivresDuJeu';
import { CLE_DU_LIVRE_DE_BASE, pagesCiteesParLaFiche, racineDuJeuDeLaFiche, type LivreDeLIndex } from '../../forge/rules/livres';

/**
 * **L'Oracle ouvre le livre à la page** — registre § 327 (06/12/2026), spécification
 * `documentation/Planning/2026-12-06-oracle-livre-a-la-page.md`. Deux rangées sous la réponse :
 * « Le livre en parle » (les pages de l'index) et les pages citées par une fiche source, dépliée à
 * la demande. Chaque page est un bouton « Livre, p. N » (`LivreALaPage`) quand le registre des
 * livres connaît le PDF, sur le poste du meneur ; sinon, du texte.
 */

/** Au-delà, la liste s'arrête sur « … » : les fiches relues citent rarement plus de dix pages. */
export const PLAFOND_DES_PAGES_DE_FICHE = 12;

const CLASSE_DE_LA_PAGE = 'font-mono text-etat-info/70';

interface LeLivreEnParleProps {
    trouvailles: readonly { titre: string; page: number }[];
    /** Le livre dont l'Oracle a lu l'index ; absent : les pages restent du texte. */
    livre: LivreDeLIndex | undefined;
}

/** « Le livre en parle : Choc p. 117 » — C1 : chaque page ouvre le livre de l'index servi. */
export const LeLivreEnParle: React.FC<LeLivreEnParleProps> = ({ trouvailles, livre }) => {
    const registre = useLivresDeLaRacine(livre?.racine);
    if (trouvailles.length === 0) return null;
    return (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1 pb-2 text-ui-10">
            <span className="font-black uppercase tracking-widest text-etat-info/50">
                Le livre en parle
            </span>
            {trouvailles.map(t => (
                <span key={`${t.titre}-${t.page}`} className="text-app-text/50">
                    {t.titre}{' '}
                    <LivreALaPage registre={registre} source={{ cle: livre?.cle ?? CLE_DU_LIVRE_DE_BASE, page: t.page }}
                        classeDuTexte={CLASSE_DE_LA_PAGE} />
                </span>
            ))}
        </div>
    );
};

type Lecture = { genre: 'lecture' } | { genre: 'illisible' } | { genre: 'lue'; pages: number[] };

/**
 * Les pages qu'une fiche source cite — C2, C3, C6. Monté seulement quand la pastille est dépliée :
 * rien n'est lu avant. Le livre est celui de la fiche (base pour `systems/<jeu>/rules/`, supplément
 * pour `supplements/<slug>/rules/`) ; une source qui n'est pas une fiche de règles (une note de
 * campagne) garde ses pages en texte, plutôt qu'un bouton vers le mauvais livre.
 */
export const PagesDeLaFiche: React.FC<{ chemin: string }> = ({ chemin }) => {
    const [lecture, setLecture] = useState<Lecture>({ genre: 'lecture' });
    const ficheDeRegles = /(^|\/)rules\//.test(chemin.replace(/\\/g, '/'));
    const registre = useLivresDeLaRacine(ficheDeRegles ? racineDuJeuDeLaFiche(chemin) : null);

    useEffect(() => {
        let annule = false;
        void (async () => {
            const contenu = await window.appBridge?.ai?.readDoc?.(chemin).catch(() => null);
            if (annule) return;
            setLecture(typeof contenu === 'string' ? { genre: 'lue', pages: pagesCiteesParLaFiche(contenu) } : { genre: 'illisible' });
        })();
        return () => { annule = true; };
    }, [chemin]);

    const nom = chemin.split('/').pop() ?? chemin;
    let corps: React.ReactNode;
    if (lecture.genre === 'lecture') corps = <span className="text-app-text/40">Lecture de la fiche…</span>;
    else if (lecture.genre === 'illisible') corps = <span role="status" className="text-etat-alerte">Fiche illisible : ses pages ne se lisent pas.</span>;
    else if (lecture.pages.length === 0) corps = <span className="text-app-text/40">Cette fiche ne cite aucune page.</span>;
    else {
        const montrees = lecture.pages.slice(0, PLAFOND_DES_PAGES_DE_FICHE);
        corps = (
            <>
                {montrees.map(page => (
                    <LivreALaPage key={page} registre={registre} source={{ fiche: chemin, page }} classeDuTexte={CLASSE_DE_LA_PAGE} />
                ))}
                {lecture.pages.length > montrees.length && (
                    <span className="text-app-text/40" title={`${lecture.pages.length} pages citées`}>…</span>
                )}
            </>
        );
    }

    return (
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1 pb-2 text-ui-10" data-pages-de-la-fiche={chemin}>
            <span className="font-black uppercase tracking-widest text-etat-info/50">{nom} cite</span>
            {corps}
        </div>
    );
};
