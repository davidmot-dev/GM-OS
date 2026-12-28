import React, { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Ban, BookmarkPlus, ChevronLeft, ImageUp, Layers, Pencil, X } from 'lucide-react';
import type { ImportDePaquet, OutilDeTri, PageATrier } from '../import/useImportDePaquet';
import { EtapesDImport } from './EtapesDImport';

/** Les catégories se suivent en changeant de couleur ; au-delà, on recommence. */
const COULEURS = ['bg-accent', 'bg-etat-info', 'bg-etat-succes', 'bg-etat-alerte', 'bg-etat-danger'];

/**
 * **Le tri des pages d'un import** — registre § 381, T6 ; maquette A, choisie par
 * David le 28/12/2026. Les pages ne changent jamais de place : une catégorie se
 * pose en ruban au-dessus d'elles.
 */
export const TrierLesPages: React.FC<{
    lImport: ImportDePaquet;
    jeux: { id: string; name: string }[];
}> = ({ lImport, jeux }) => {
    const { t } = useTranslation();
    const {
        phase, pages, paquets, erreur, pretAEnregistrer, outil, setOutil, nom, setNom, systemId, setSystemId,
        ecartees, dos, retirerLeDos, debuts, choisirLeDos, annuler, enregistrer,
    } = lImport;
    const fichierDuDos = useRef<HTMLInputElement>(null);
    const occupe = phase.nom === 'enregistrement';

    const couleurs = useMemo(() => {
        const noms = [...new Set(debuts.map(d => d.nom))];
        return new Map(noms.map((n, i) => [n, COULEURS[i % COULEURS.length]]));
    }, [debuts]);
    const cartesDe = useMemo(() => new Map(paquets.map(p => [p.categorie, p.cartes.length])), [paquets]);

    const outils: { id: OutilDeTri; icone: React.ReactNode; nom: string; aide: string }[] = [
        { id: 'dos', icone: <Layers size={18} />, nom: t('modules:session.deck_module.import.outils.dos'), aide: t('modules:session.deck_module.import.outils.dos_aide') },
        { id: 'ecarter', icone: <Ban size={18} />, nom: t('modules:session.deck_module.import.outils.ecarter'), aide: t('modules:session.deck_module.import.outils.ecarter_aide') },
        { id: 'categorie', icone: <BookmarkPlus size={18} />, nom: t('modules:session.deck_module.import.outils.categorie'), aide: t('modules:session.deck_module.import.outils.categorie_aide') },
    ];
    const pageDuDos = dos && 'page' in dos ? dos.page : null;
    const adresseDuDos = dos && 'adresse' in dos ? dos.adresse : pages?.find(p => p.page === pageDuDos)?.adresse;
    const nombreDeCartes = paquets.reduce((somme, p) => somme + p.cartes.length, 0);

    return (
        <div className="flex h-full w-full flex-col overflow-hidden bg-app-bg text-app-text">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-app-border bg-app-surface/40 px-6 py-3 shrink-0">
                <div>
                    <button type="button" onClick={annuler}
                        className="flex items-center gap-1 text-ui-10 font-black uppercase tracking-widest text-app-muted transition-colors hover:text-accent">
                        <ChevronLeft size={14} />{t('modules:session.deck_module.import.retour')}
                    </button>
                    <h1 className="mt-1 font-display text-2xl font-bold leading-tight">
                        Deck-OS <span className="text-gm-gold">//</span> {t('modules:session.deck_module.import.titre')}
                    </h1>
                </div>
                <EtapesDImport etape={3} />
            </header>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-app-border px-6 py-2 shrink-0">
                <label className="flex items-center gap-3 text-sm text-app-muted">
                    {t('modules:session.deck_module.import.nom')}
                    <input value={nom} onChange={e => setNom(e.target.value)} disabled={occupe}
                        className="h-10 w-72 rounded-lg border border-app-border bg-app-bg px-3 text-app-text outline-none focus:border-accent" />
                </label>
                <label className="flex items-center gap-3 text-sm text-app-muted">
                    {t('modules:session.deck_module.import.jeu')}
                    <select value={systemId} onChange={e => setSystemId(e.target.value)} disabled={occupe}
                        className="h-10 w-60 rounded-lg border border-app-border bg-app-bg px-3 text-app-text outline-none focus:border-accent">
                        {jeux.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
                    </select>
                </label>
            </div>

            <div className="flex min-h-0 flex-1">
                <aside className="flex w-60 shrink-0 flex-col gap-3 overflow-y-auto custom-scrollbar border-r border-app-border bg-app-surface/40 p-4">
                    <div role="group" aria-label={t('modules:session.deck_module.import.outils.titre')} className="flex flex-col gap-2">
                        <h2 className="font-display text-base font-bold">{t('modules:session.deck_module.import.outils.titre')}</h2>
                        {outils.map(o => (
                            <button key={o.id} type="button" aria-pressed={outil === o.id} aria-label={o.nom} disabled={occupe}
                                onClick={() => setOutil(o.id)}
                                className={`rounded-lg border p-3 text-left transition-colors ${outil === o.id
                                    ? 'border-accent bg-accent/10 text-accent' : 'border-app-border bg-app-surface-2 hover:border-accent/50'}`}>
                                <span className="flex items-center gap-2 text-sm font-bold">{o.icone}{o.nom}</span>
                                <span className="mt-1 block text-xs text-app-muted">{o.aide}</span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2 border-t border-app-border pt-3">
                        <button type="button" disabled={occupe} onClick={() => fichierDuDos.current?.click()}
                            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-app-border bg-app-surface-2 text-sm hover:border-accent/50">
                            <ImageUp size={16} />{t('modules:session.deck_module.import.dos_fichier')}
                        </button>
                        <input ref={fichierDuDos} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                            data-testid="fichier-du-dos"
                            onChange={e => { void choisirLeDos(e.target.files?.[0]); e.target.value = ''; }} />
                        <div className="flex items-center gap-3">
                            {adresseDuDos
                                ? <img src={adresseDuDos} alt={t('modules:session.deck_module.import.apercu_du_dos')}
                                    className="h-20 w-14 shrink-0 rounded-md border border-gm-gold bg-app-surface-2 object-contain" />
                                : <span aria-hidden className="grid h-20 w-14 shrink-0 place-items-center rounded-md border border-dashed border-app-border text-gm-gold">◇</span>}
                            <span className="min-w-0 flex-1 text-xs text-app-muted">
                                {!dos ? t('modules:session.deck_module.import.dos_neutre')
                                    : 'page' in dos ? t('modules:session.deck_module.import.dos_page', { page: dos.page })
                                        : t('modules:session.deck_module.import.dos_image')}
                            </span>
                            {dos && (
                                <button type="button" onClick={retirerLeDos} disabled={occupe}
                                    title={t('modules:session.deck_module.import.retirer_dos')} aria-label={t('modules:session.deck_module.import.retirer_dos')}
                                    className="rounded-md p-2 text-app-muted hover:text-app-text"><X size={14} /></button>
                            )}
                        </div>
                    </div>
                </aside>

                <div className="min-w-0 flex-1 overflow-y-auto custom-scrollbar px-4 py-2">
                    <ol className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-y-1">
                        {pages?.map(p => {
                            const categorie = debuts.filter(d => d.page <= p.page).at(-1);
                            return (
                                <PageDuTri key={p.page} page={p} lImport={lImport} occupe={occupe}
                                    estLeDos={p.page === pageDuDos} ecartee={ecartees.has(p.page)}
                                    ruban={categorie ? couleurs.get(categorie.nom)! : null}
                                    debut={categorie?.page === p.page ? { nom: categorie.nom, cartes: cartesDe.get(categorie.nom) ?? 0 } : null} />
                            );
                        })}
                    </ol>
                </div>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-app-border bg-app-surface/40 px-6 py-3 shrink-0">
                <div className="min-w-0 flex-1 text-sm">
                    <p role="status" className="font-bold">
                        {[
                            t('modules:session.deck_module.import.compte_cartes', { count: nombreDeCartes }),
                            t('modules:session.deck_module.import.compte_paquets', { count: paquets.length }),
                            t('modules:session.deck_module.import.compte_ecartees', { count: ecartees.size }),
                        ].join(' · ')}
                    </p>
                    {erreur
                        ? <p role="alert" className="text-etat-danger">{erreur}</p>
                        : <p className="truncate text-app-muted">{nom.trim()
                            ? paquets.map(p => p.nom).join(' — ')
                            : t('modules:session.deck_module.import.nom_manquant')}</p>}
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={annuler}
                        className="h-10 rounded-lg border border-app-border px-5 text-sm hover:border-accent/50">
                        {t('modules:session.deck_module.import.annuler')}
                    </button>
                    <button type="button" onClick={() => void enregistrer()} disabled={!pretAEnregistrer}
                        className="h-10 rounded-lg bg-gm-gold px-6 text-sm font-bold text-app-bg transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
                        {occupe ? t('modules:session.deck_module.import.enregistrement') : t('modules:session.deck_module.import.enregistrer')}
                    </button>
                </div>
            </footer>
        </div>
    );
};

const PageDuTri: React.FC<{
    page: PageATrier;
    lImport: ImportDePaquet;
    occupe: boolean;
    estLeDos: boolean;
    ecartee: boolean;
    /** La couleur de la catégorie en cours, ou `null`. */
    ruban: string | null;
    debut: { nom: string; cartes: number } | null;
}> = ({ page, lImport, occupe, estLeDos, ecartee, ruban, debut }) => {
    const { t } = useTranslation();
    const { toucher, nommer, enNommage, setEnNommage } = lImport;
    const n = page.page;
    const etat = estLeDos ? t('modules:session.deck_module.import.marque_dos') : ecartee ? t('modules:session.deck_module.import.marque_ecartee') : null;

    return (
        <li className="flex min-w-0 flex-col">
            {/* La hauteur est réservée même sans catégorie : poser un ruban ne déplace rien. */}
            <div className="flex h-8 items-end">
                {enNommage === n ? (
                    <NomDeCategorie initial={debut?.nom ?? ''} valider={texte => nommer(n, texte)} abandonner={() => setEnNommage(null)} />
                ) : debut && (
                    <div className="flex min-w-0 max-w-full items-center rounded-t-md border border-b-0 border-app-border bg-app-surface-2 pl-2 text-xs" title={debut.nom}>
                        <span className="truncate font-bold">{debut.nom}</span>
                        <span className="ml-1.5 font-mono text-app-muted" aria-label={t('modules:session.deck_module.import.compte_cartes', { count: debut.cartes })}>{debut.cartes}</span>
                        <button type="button" disabled={occupe} onClick={() => setEnNommage(n)} className="p-1.5 text-app-muted hover:text-app-text"
                            aria-label={t('modules:session.deck_module.import.renommer_categorie', { nom: debut.nom })}><Pencil size={13} /></button>
                        <button type="button" disabled={occupe} onClick={() => nommer(n, '')} className="p-1.5 text-app-muted hover:text-etat-danger"
                            aria-label={t('modules:session.deck_module.import.retirer_categorie', { nom: debut.nom })}><X size={13} /></button>
                    </div>
                )}
            </div>
            <div aria-hidden data-ruban={ruban !== null} className={`h-1.5 ${ruban ?? ''}`} />
            <button type="button" disabled={occupe} onClick={() => toucher(n)}
                aria-label={[t('modules:session.deck_module.import.page', { page: n }), etat].filter(Boolean).join(', ')}
                className="group mt-1.5 px-2 text-center outline-none">
                <span className={`relative block aspect-[5/7] overflow-hidden rounded-lg border-2 bg-app-surface transition-colors group-focus-visible:border-accent ${
                    estLeDos ? 'border-gm-gold' : 'border-app-border group-hover:border-accent/60'}`}>
                    <img src={page.adresse} alt="" loading="lazy" className={`h-full w-full object-contain ${ecartee ? 'opacity-20 grayscale' : ''}`} />
                    {etat && (
                        <span className={`absolute left-1.5 top-1.5 rounded px-1.5 py-0.5 text-ui-11 font-bold uppercase ${
                            estLeDos ? 'bg-gm-gold text-app-bg' : 'border border-etat-danger bg-app-bg text-etat-danger'}`}>{etat}</span>
                    )}
                </span>
                <span className={`font-mono text-xs text-app-muted ${ecartee ? 'line-through' : ''}`}>{n}</span>
            </button>
        </li>
    );
};

/** Entrée ou un clic ailleurs valide, Échap laisse le nom d'avant. */
const NomDeCategorie: React.FC<{ initial: string; valider: (texte: string) => void; abandonner: () => void }> = ({ initial, valider, abandonner }) => {
    const { t } = useTranslation();
    const laisse = useRef(false);
    return (
        <input autoFocus defaultValue={initial} aria-label={t('modules:session.deck_module.import.nom_categorie')}
            placeholder={t('modules:session.deck_module.import.nom_categorie')}
            className="h-7 w-full min-w-0 rounded-t-md border border-accent bg-app-bg px-2 text-xs text-app-text outline-none"
            onBlur={e => { if (!laisse.current) valider(e.target.value); }}
            onKeyDown={e => {
                if (e.key === 'Enter') e.currentTarget.blur();
                if (e.key !== 'Escape') return;
                e.stopPropagation();
                laisse.current = true;
                abandonner();
            }} />
    );
};
