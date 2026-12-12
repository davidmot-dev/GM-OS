import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Info, Target, Zap } from 'lucide-react';
import { Panneau } from '../../components/socle';
import { useCombatStore } from '../combat/useCombatStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import type { GameDriver } from '../../types/drivers';
import type { MapToken } from '../map/types';
import type { EchelleDeCarte } from '../map/echelle/echelle';
import { porteeEntre } from '../map/echelle/porteeEntre';
import { libelleDeLaMesure } from '../map/echelle/libelleDeLaMesure';
import { armesDuPion, ficheDuPion } from '../map/echelle/armesDuPion';
import type { RangeCategory } from '../tactical-ai/logic/GridEngine';

/*
  **La section « Conseil tactique » du pupitre** — chantier « L'échelle des cartes et les portées
  des pilotes », T16 (C11, C13, C20), d'après le dessin Stitch retenu par David le 12/12
  (`documentation/Planning/2026-12-12-echelle-des-cartes/stitch-2-pupitre.jpg`).

  La portée vient de `porteeEntre`, comme la règle et le Cortex (C11). Trois cas :
  - **distance fixe** : la distance dans l'unité du jeu, la bande, son modificateur ;
  - **portée d'arme** : l'arme se choisit parmi celles de la fiche du tireur ; sa portée est lue
    sur la fiche, ou tapée par le meneur quand elle ne se lit pas (C20) ;
  - **zones, abstraite, ou arme pas encore choisie** : la distance, et le meneur choisit la
    bande parmi celles du jeu (C13).
  Le modificateur ne s'applique au jet que par le bouton : rien n'est posé d'office.

  Extrait de `DiceBoard.tsx` le 12/12 pour être essayé seul.
*/

const SAISIE = '__saisie__';

const signe = (n: number) => (n < 0 ? `−${Math.abs(n)}` : n > 0 ? `+${n}` : '0');

export interface SectionTactiqueProps {
    tokens: MapToken[];
    attaquantId: string | null;
    setAttaquantId: (id: string) => void;
    cibleId: string | null;
    setCibleId: (id: string) => void;
    gridSize: number;
    echelle: EchelleDeCarte | null;
    driver: GameDriver | null | undefined;
    setModifier: (n: number) => void;
}

export const SectionTactique: React.FC<SectionTactiqueProps> = ({
    tokens, attaquantId, setAttaquantId, cibleId, setCibleId, gridSize, echelle, driver, setModifier,
}) => {
    const { t, i18n } = useTranslation(['modules', 'common']);
    const combattants = useCombatStore(s => s.combatants);
    const players = useSessionOSStore(s => s.players);
    const entites = useSessionOSStore(s => s.entities);

    const [bandeChoisie, setBandeChoisie] = useState<RangeCategory | null>(null);
    const [armeChoisie, setArme] = useState('');
    const [porteeSaisie, setPorteeSaisie] = useState('');
    const setArmeChoisie = (arme: string) => { setArme(arme); setPorteeSaisie(''); };

    // Un autre tireur, une autre cible : le choix d'avant ne vaut plus, même si l'on revient au
    // premier. Remis à zéro pendant le rendu (motif « état venu des props » de React), pas par un
    // effet qui peindrait d'abord l'ancien choix.
    const [vusPourLaBande, setVusPourLaBande] = useState({ attaquantId, cibleId });
    if (vusPourLaBande.attaquantId !== attaquantId || vusPourLaBande.cibleId !== cibleId) {
        setVusPourLaBande({ attaquantId, cibleId });
        setBandeChoisie(null);
        if (vusPourLaBande.attaquantId !== attaquantId) setArmeChoisie('');
    }

    const tactical = driver?.tactical;
    const attaquant = tokens.find(tk => tk.id === attaquantId);
    const cible = tokens.find(tk => tk.id === cibleId);

    const armes = useMemo(() => {
        if (tactical?.mesure !== 'arme') return [];
        const personnages = players.flatMap(j => j.characters);
        return armesDuPion(ficheDuPion(attaquant, combattants, personnages, entites ?? []), driver);
    }, [tactical?.mesure, attaquant, combattants, players, entites, driver]);

    const arme = (() => {
        if (tactical?.mesure !== 'arme') return null;
        if (armeChoisie === SAISIE || (armes.length === 0 && porteeSaisie.trim())) {
            return { nom: '', portee: '', porteeSaisie };
        }
        const lue = armeChoisie ? armes[Number(armeChoisie)] : undefined;
        return lue ? { ...lue, porteeSaisie } : null;
    })();

    const portee = attaquant && cible && attaquant.id !== cible.id
        ? porteeEntre(attaquant, cible, { echelle, gridSize, tactical, arme })
        : null;
    const mots = portee ? libelleDeLaMesure(portee, t, i18n.language) : null;

    const bouton = (modificateur: number) => (
        <div className="flex flex-col items-end gap-1">
            <span className="text-ui-10 text-app-muted uppercase">{t('dice.tactical.modificateur')}</span>
            <button
                type="button"
                onClick={() => setModifier(modificateur)}
                title={t('dice.tactical.appliquer', { mod: signe(modificateur) })}
                className="text-sm font-black text-accent hover:text-accent/80 transition-colors bg-accent/10 px-2 py-0.5 rounded border border-accent/30 flex items-center gap-1 font-mono"
            >
                {signe(modificateur)}
                <Zap size={10} />
            </button>
        </div>
    );

    const choixDeLaBande = portee && portee.aChoisir.length > 0 && !portee.bande;
    const bandeDuChoix = choixDeLaBande ? portee!.aChoisir.find(b => b.category === bandeChoisie) ?? null : null;
    const consigneDuChoix = portee?.raison === 'zones' ? 'dice.tactical.choisir_zones'
        : portee?.raison === 'abstraite' ? 'dice.tactical.choisir_abstraite'
        : 'dice.tactical.choisir_sans_arme';
    const illisible = portee?.raison === 'portee-illisible';
    const montrerLaSaisie = tactical?.mesure === 'arme' && (illisible || armeChoisie === SAISIE || armes.length === 0);
    const uniteDuJeu = tactical?.uniteDeDistance ?? '';
    const selecteur = 'w-full bg-app-bg/50 border border-app-border rounded-lg text-xs py-1 px-2 outline-none';

    return (
        <Panneau niveau={1} className="shrink-0 p-4" data-section-tactique>
            <div className="flex items-center gap-2 mb-3">
                <Target className="text-accent" size={16} />
                <h3 className="text-xs font-bold text-accent uppercase tracking-widest">{t('dice.tactical.title')}</h3>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="space-y-1">
                    <label className="text-ui-10 text-app-muted uppercase">{t('dice.tactical.attacker')}</label>
                    <select value={attaquantId || ''} onChange={e => setAttaquantId(e.target.value)} title={t('dice.tactical.attacker')} className={selecteur}>
                        <option value="">{t('common:actions.select')}...</option>
                        {tokens.map(tk => <option key={tk.id} value={tk.id}>{tk.name}</option>)}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-ui-10 text-app-muted uppercase">{t('dice.tactical.target')}</label>
                    <select value={cibleId || ''} onChange={e => setCibleId(e.target.value)} title={t('dice.tactical.target')} className={selecteur}>
                        <option value="">{t('common:actions.select')}...</option>
                        {tokens.map(tk => <option key={tk.id} value={tk.id}>{tk.name}</option>)}
                    </select>
                </div>
            </div>

            {portee && mots && (
                <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    {tactical?.mesure === 'arme' && (
                        <div className="space-y-1">
                            <label className="text-ui-10 text-app-muted uppercase">{t('dice.tactical.arme')}</label>
                            <select
                                value={armeChoisie}
                                onChange={e => setArmeChoisie(e.target.value)}
                                title={t('dice.tactical.arme')}
                                className={selecteur}
                            >
                                <option value="">{t('dice.tactical.arme_choisir')}</option>
                                {armes.map((a, i) => <option key={`${i}-${a.nom}`} value={`${i}`}>{a.nom}</option>)}
                                <option value={SAISIE}>{t('dice.tactical.arme_saisie')}</option>
                            </select>
                        </div>
                    )}

                    <div className="bg-app-bg/40 rounded-xl p-3 border border-accent/20 flex flex-col gap-2" data-portee-du-pupitre>
                        {arme && arme.portee && !illisible && (
                            <span className="text-ui-11 text-app-muted">{t('dice.tactical.portee_lue', { portee: arme.portee })}</span>
                        )}
                        {portee.bande ? (
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex flex-col">
                                    <span className="font-mono text-lg font-bold text-app-text" data-distance>{mots.distance}</span>
                                    <span className="text-ui-11 text-accent font-bold" data-bande>{t('dice.tactical.portee', { bande: portee.bande.label })}</span>
                                </div>
                                {bouton(portee.bande.modifier)}
                            </div>
                        ) : (
                            <>
                                <span className="text-ui-11 text-app-muted" data-distance>{t('dice.tactical.distance_carte', { distance: mots.distance })}</span>
                                {portee.raison === 'hors-de-portee' && (
                                    <span className="text-ui-11 font-bold text-etat-danger">{t('dice.tactical.hors_de_portee')}</span>
                                )}
                                {choixDeLaBande && (
                                    <>
                                        <span className="text-ui-11 text-app-muted">{t(consigneDuChoix)}</span>
                                        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('dice.tactical.bandes')}>
                                            {portee.aChoisir.map(b => (
                                                <button
                                                    key={b.category}
                                                    type="button"
                                                    aria-pressed={bandeChoisie === b.category}
                                                    onClick={() => setBandeChoisie(b.category)}
                                                    className={`rounded border px-2 py-1 text-ui-11 transition-colors ${bandeChoisie === b.category
                                                        ? 'border-accent bg-accent/10 text-accent'
                                                        : 'border-app-border bg-app-bg text-app-text hover:bg-app-surface'}`}
                                                >
                                                    {b.label} <span className="font-mono">{signe(b.modifier)}</span>
                                                </button>
                                            ))}
                                        </div>
                                        {bandeDuChoix && (
                                            <div className="flex items-center justify-between border-t border-app-border pt-2">
                                                <span className="text-ui-11 text-accent font-bold">{t('dice.tactical.portee', { bande: bandeDuChoix.label })}</span>
                                                {bouton(bandeDuChoix.modifier)}
                                            </div>
                                        )}
                                    </>
                                )}
                                {!choixDeLaBande && mots.note && portee.raison !== 'hors-de-portee' && !illisible && (
                                    <span className="text-ui-11 text-app-muted">{mots.note}</span>
                                )}
                            </>
                        )}
                        {portee.faconNonDite && <span className="text-ui-10 text-etat-alerte">{mots.note}</span>}
                    </div>

                    {montrerLaSaisie && (
                        <div className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${illisible ? 'border-etat-alerte/60' : 'border-app-border'}`} data-saisie-de-la-portee>
                            <span className={`text-ui-11 ${illisible ? 'font-bold text-etat-alerte' : 'text-app-muted'}`}>
                                {illisible ? t('dice.tactical.portee_illisible') : armes.length === 0 ? t('dice.tactical.sans_armes') : t('dice.tactical.portee_a_taper')}
                            </span>
                            <label className="flex items-center gap-2">
                                <span className="text-ui-10 text-app-muted">{t('dice.tactical.portee_de_base')}</span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    aria-label={t('dice.tactical.portee_de_base')}
                                    value={porteeSaisie}
                                    onChange={e => setPorteeSaisie(e.target.value)}
                                    className="h-8 w-20 rounded border border-app-border bg-app-bg px-2 text-right font-mono text-ui-11 text-app-text focus:border-accent focus:outline-none"
                                />
                                <span className="font-mono text-ui-10 text-app-muted">{uniteDuJeu}</span>
                            </label>
                        </div>
                    )}
                </div>
            )}

            {!attaquantId || !cibleId ? (
                <div className="text-ui-10 text-app-subtle italic flex items-center gap-1.5 justify-center py-2">
                    <Info size={12} /> {t('dice.tactical.hint')}
                </div>
            ) : attaquantId === cibleId ? (
                <div className="text-ui-10 text-etat-danger/70 italic flex items-center gap-1.5 justify-center py-2">
                    {t('dice.tactical.error_same')}
                </div>
            ) : null}
        </Panneau>
    );
};

export default SectionTactique;
