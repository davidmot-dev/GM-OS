import React, { useMemo, useRef, useState } from 'react';
import { DiceEngine, type RollResult } from '../../../dice/DiceEngine';
import {
    calculerLActe, effetSecondaire, imageDeLaLame, jetDeFluide, jugerConfrontation, LAMES_DU_GRAND_JEU, lamesDuDestin,
    majDeLaConfrontation, palierDEquilibre, resultatDeConfrontation, ROMAINS, valeurDuTirage,
    type CaracteristiqueDeConfrontation, type EffetSecondaire, type NatureDeLActe,
} from '../../../dice/systemes/grandJeuDeMalefices';
import type { RegleDeMalefices } from '../../../dice/systemes/malefices';
import { ResolvedImage } from '../../../../components/ResolvedImage';

/**
 * **La confrontation au surnaturel et le Grand Art de Maléfices** — 2026-12-09, demande
 * de David (« fais M5-M6-M7-M8, pour info j'ai chargé le jeu de Tarot — le Grand Jeu de
 * la Connaissance »). Logique : `grandJeuDeMalefices.ts`.
 *
 * **Chez le meneur seul** (décision de David, 09/12) : le Fluide, les modificateurs de
 * pratique et la lame cachée sont secrets (p. 239, 245) ; le panneau ne montre pas ces
 * cartes sur une tablette. La lame se tire au hasard, ou se saisit telle que le joueur l'a
 * tirée du vrai paquet.
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const bouton = 'px-2 py-0.5 rounded-md border border-app-border/40 text-ui-10 font-bold hover:border-accent/50 disabled:opacity-30';
const champ = 'bg-app-surface border border-app-border/40 rounded px-1 py-0.5';
const secret = 'px-1 rounded bg-etat-danger/15 text-etat-danger text-ui-9 font-black uppercase tracking-widest';

interface Tirage { numero: number; aLEndroit: boolean }

const tirerAuHasard = (): Tirage => ({ numero: DiceEngine.roll(22), aLEndroit: DiceEngine.roll(2) === 1 });
const nombre = (v: unknown) => Number(v) || 0;
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');

/** Le choix d'une lame : au hasard, ou celle que le joueur a tirée du paquet. */
const ChoixDeLaLame: React.FC<{
    tirage: Tirage | null;
    changer: (t: Tirage | null) => void;
    libelle: string;
    /** L'effet secondaire ne dépend pas du sens de la lame (p. 246). */
    sansOrientation?: boolean;
}> = ({ tirage, changer, libelle, sansOrientation }) => (
    <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={bouton} onClick={() => changer(tirerAuHasard())}>Tirer au hasard</button>
        <span className="text-app-text/50">ou</span>
        <select aria-label={`${libelle} : lame tirée`} className={champ} value={tirage?.numero ?? ''}
            onChange={e => changer(e.target.value ? { numero: Number(e.target.value), aLEndroit: tirage?.aLEndroit ?? true } : null)}>
            <option value="">Lame tirée par le joueur…</option>
            {LAMES_DU_GRAND_JEU.map(l => <option key={l.numero} value={l.numero}>{ROMAINS[l.numero]}. {l.nom}</option>)}
        </select>
        {!sansOrientation && (
            <select aria-label={`${libelle} : orientation`} className={champ} disabled={!tirage} value={tirage?.aLEndroit === false ? 'envers' : 'endroit'}
                onChange={e => tirage && changer({ ...tirage, aLEndroit: e.target.value === 'endroit' })}>
                <option value="endroit">À l’endroit</option>
                <option value="envers">À l’envers</option>
            </select>
        )}
    </div>
);

const ImageDeLaLame: React.FC<{ dossier?: string; tirage: Tirage }> = ({ dossier, tirage }) => {
    const l = LAMES_DU_GRAND_JEU[tirage.numero - 1];
    return (
        <div className="flex items-center gap-2">
            {dossier && (
                <ResolvedImage src={imageDeLaLame(dossier, tirage.numero)} alt={l.nom}
                    className={`h-28 w-auto rounded border border-app-border/40 ${tirage.aLEndroit ? '' : 'rotate-180'}`} />
            )}
            <span className="font-bold text-app-text">
                {l.nom} {tirage.aLEndroit ? 'à l’endroit' : 'à l’envers'} — valeur {valeurDuTirage(tirage.numero, tirage.aLEndroit)}
            </span>
        </div>
    );
};

export const MaleficesDuMeneur: React.FC<{
    regle: RegleDeMalefices;
    /** Les valeurs de la fiche, écritures du panneau comprises. */
    valeurs: Record<string, unknown>;
    /** Écrit sur la fiche ; absent quand le panneau ne peut pas écrire. */
    ecrire?: (maj: Record<string, unknown>) => void;
    /** Consigne la confrontation dans l'historique des jets, sans rien de secret. */
    consigner: (titre: string, res: RollResult) => void;
}> = ({ regle, valeurs, ecrire, consigner }) => {
    // ─── La confrontation (p. 237-239) ───
    const [caracteristique, setCaracteristique] = useState<CaracteristiqueDeConfrontation>('spiritualite');
    const [degre, setDegre] = useState(1);
    const [ajustement, setAjustement] = useState(0);
    const [tirage, setTirage] = useState<Tirage | null>(null);
    const [appliquee, setAppliqueeEtat] = useState(false);
    // Un double clic part avant le rendu suivant : le verrou se pose tout de suite, pas au rendu.
    const verrou = useRef(false);
    const setAppliquee = (v: boolean) => { verrou.current = v; setAppliqueeEtat(v); };
    const champDeLaCaracteristique = caracteristique === 'spiritualite' ? regle.spiritualite : regle.rationalite;
    const score = champDeLaCaracteristique ? nombre(valeurs[champDeLaCaracteristique]) : 0;
    const destin = useMemo(() => lamesDuDestin(regle, valeurs), [regle, valeurs]);
    const confrontation = useMemo(
        () => (tirage ? jugerConfrontation({ caracteristique, score, degre, ajustement }, tirage.numero, tirage.aLEndroit, destin) : null),
        [tirage, caracteristique, score, degre, ajustement, destin],
    );
    const changerLeTirage = (t: Tirage | null) => { setTirage(t); setAppliquee(false); };
    const nomDeLaCaracteristique = caracteristique === 'spiritualite' ? 'Spiritualité' : 'Rationalité';
    const appliquer = () => {
        if (!confrontation || verrou.current) return;
        const maj = majDeLaConfrontation(regle, valeurs, confrontation);
        if (ecrire && Object.keys(maj).length) ecrire(maj);
        consigner(`Confrontation · ${nomDeLaCaracteristique}, degré ${confrontation.degre}`, resultatDeConfrontation(confrontation));
        setAppliquee(true);
    };
    const apres = confrontation ? Math.max(0, Math.min(22, score + confrontation.variation)) : score;
    const palier = palierDEquilibre(apres);

    // ─── Le Grand Art (p. 245-247) ───
    const [nature, setNature] = useState<NatureDeLActe>('blanche');
    const [seuilDePratique, setSeuilDePratique] = useState(10);
    const [bonus, setBonus] = useState(0);
    const [participants, setParticipants] = useState('');
    const [conditionsReunies, setConditionsReunies] = useState(true);
    const [effets, setEffets] = useState<(EffetSecondaire & Tirage & { id: number; ecrit?: boolean })[]>([]);
    const [tirageDeLEffet, setTirageDeLEffet] = useState<Tirage | null>(null);
    const [jetDuFluide, setJetDuFluide] = useState<{ id: number; de: number; gain: number; ecrit: boolean } | null>(null);
    // Chaque gain de Fluide ne s'écrit qu'une fois, même sur un double clic.
    const compteur = useRef(0);
    const fluidesEcrits = useRef(new Set<number>());
    const fluide = regle.fluide ? nombre(valeurs[regle.fluide]) : 0;
    const mpmb = regle.mpmb ? nombre(valeurs[regle.mpmb]) : 0;
    const mpmn = regle.mpmn ? nombre(valeurs[regle.mpmn]) : 0;
    const fluides = participants.split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
    const acte = calculerLActe({ nature, seuilDePratique, fluide, mpmb, mpmn, participants: fluides, bonus, conditionsReunies });
    const ajouterAuFluide = (id: number, points: number) => {
        if (!ecrire || !regle.fluide || !points || fluidesEcrits.current.has(id)) return;
        fluidesEcrits.current.add(id);
        ecrire({ [regle.fluide]: fluide + points });
    };
    const garderLEffet = (t: Tirage) => {
        const id = ++compteur.current;
        setEffets(e => [...e, { id, ...t, ...effetSecondaire(t.numero, nature, acte.reussi) }]);
        setTirageDeLEffet(null);
    };
    const preparerLaConfrontation = () => {
        if (acte.caracteristique) setCaracteristique(acte.caracteristique);
        setDegre(acte.degre);
        setAjustement(0);
        changerLeTirage(null);
    };

    return (
        <div data-malefices-du-meneur className="flex flex-col gap-3 text-xs">
            <section data-confrontation-malefices className="flex flex-col gap-2 rounded-md border border-app-border/40 p-2">
                <div className="flex flex-wrap items-center gap-3">
                    <span className={etiquette}>Confrontation au surnaturel</span>
                    <select aria-label="Caractéristique de la confrontation" className={champ} value={caracteristique}
                        onChange={e => { setCaracteristique(e.target.value as CaracteristiqueDeConfrontation); setAppliquee(false); }}>
                        <option value="spiritualite">Spiritualité ({regle.spiritualite ? nombre(valeurs[regle.spiritualite]) : '—'})</option>
                        <option value="rationalite">Rationalité ({regle.rationalite ? nombre(valeurs[regle.rationalite]) : '—'})</option>
                    </select>
                    <label className="flex items-center gap-1" title="De 0 (anodin) à 5 (terrifiant), p. 237">
                        Degré
                        <input type="number" aria-label="Degré de l'événement" min={0} max={5} value={degre} className={`${champ} w-12 font-mono`}
                            onChange={e => { setDegre(Math.max(0, Math.min(5, Number(e.target.value) || 0))); setAppliquee(false); }} />
                    </label>
                    <label className="flex items-center gap-1" title="L'ajustement du meneur, de −1 à +1 : il change le seuil, pas les points perdus (p. 238)">
                        Ajustement
                        <select aria-label="Ajustement du meneur" className={champ} value={ajustement}
                            onChange={e => { setAjustement(Number(e.target.value)); setAppliquee(false); }}>
                            <option value={-1}>−1</option><option value={0}>0</option><option value={1}>+1</option>
                        </select>
                    </label>
                    <span className="font-mono text-app-text/70">Seuil {score - degre + ajustement}</span>
                </div>
                <ChoixDeLaLame tirage={tirage} changer={changerLeTirage} libelle="Confrontation" />
                {tirage && confrontation && (
                    <div className="flex flex-wrap items-center gap-3">
                        <ImageDeLaLame dossier={regle.grandJeu} tirage={tirage} />
                        <div className="flex flex-col gap-1">
                            <span className="font-bold text-accent" data-issue-confrontation>
                                {confrontation.reussie ? (confrontation.critique ? 'Réussite critique' : 'Réussite') : 'Échec'}
                                {' · '}{nomDeLaCaracteristique} {signe(confrontation.variation)}
                                {confrontation.hebete ? ' · hébété, simple spectateur' : ''}
                            </span>
                            {confrontation.effet && (
                                <span className="text-app-text">
                                    {confrontation.effet.secret && <span className={secret}>Secret</span>} {confrontation.effet.texte}
                                </span>
                            )}
                            {palier && (
                                <span className="font-bold text-etat-danger">
                                    {palier === 'perdu' ? `${nomDeLaCaracteristique} à ${apres} : le personnage est perdu (p. 241).` : `${nomDeLaCaracteristique} à ${apres} : le comportement s’altère (p. 240).`}
                                </span>
                            )}
                            <button type="button" className={bouton} disabled={appliquee} onClick={appliquer}
                                title={ecrire ? 'Écrit la caractéristique et l’effet de la lame sur la fiche, et consigne le tirage' : 'Consigne le tirage (le panneau n’écrit pas sur cette fiche)'}>
                                {appliquee ? 'Appliquée' : ecrire ? 'Appliquer à la fiche' : 'Consigner'}
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <section data-grand-art-malefices className="flex flex-col gap-2 rounded-md border border-app-border/40 p-2">
                <div className="flex flex-wrap items-center gap-3">
                    <span className={etiquette}>Grand Art</span><span className={secret}>Meneur seul</span>
                    <select aria-label="Nature de l'acte" className={champ} value={nature} onChange={e => { setNature(e.target.value as NatureDeLActe); setEffets([]); }}>
                        <option value="blanche">Magie blanche</option>
                        <option value="noire">Magie noire</option>
                        <option value="neutre">Acte neutre</option>
                    </select>
                    <label className="flex items-center gap-1">
                        Seuil de pratique
                        <input type="number" aria-label="Seuil de pratique" min={0} max={30} value={seuilDePratique} className={`${champ} w-14 font-mono`}
                            onChange={e => setSeuilDePratique(Number(e.target.value) || 0)} />
                    </label>
                    <label className="flex items-center gap-1" title="Supports magiques et conditions optionnelles, bonus et malus ensemble (p. 245)">
                        Supports et conditions
                        <input type="number" aria-label="Supports et conditions optionnelles" min={-10} max={10} value={bonus} className={`${champ} w-14 font-mono`}
                            onChange={e => setBonus(Number(e.target.value) || 0)} />
                    </label>
                    <label className="flex items-center gap-1" title="Le Fluide de chaque autre participant, séparés par des virgules (p. 245)">
                        Fluide des participants
                        <input type="text" aria-label="Fluide des participants" value={participants} placeholder="ex. 6, 9" className={`${champ} w-24 font-mono`}
                            onChange={e => setParticipants(e.target.value)} />
                    </label>
                    <label className="flex items-center gap-1" title="Sans les conditions matérielles impératives, l'acte échoue (p. 245)">
                        <input type="checkbox" checked={conditionsReunies} onChange={e => setConditionsReunies(e.target.checked)} />
                        Conditions matérielles réunies
                    </label>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-app-text/70">
                        Fluide {fluide} {nature !== 'neutre' && `${nature === 'blanche' ? 'MPMB' : 'MPMN'} ${signe(acte.modificateurDePratique)} `}
                        participants {signe(acte.bonusDesParticipants)} supports {signe(bonus)} = {acte.total} contre {seuilDePratique}
                    </span>
                    <span className="font-bold text-accent" data-issue-grand-art>
                        {acte.reussi ? 'L’acte réussit' : conditionsReunies ? 'L’acte échoue' : 'L’acte échoue : conditions matérielles manquantes'}
                    </span>
                    <button type="button" className={bouton} onClick={preparerLaConfrontation}
                        title="L'acte accompli, une confrontation de degré lié au Seuil de pratique (p. 246)">
                        Préparer la confrontation (degré {acte.degre}{acte.caracteristique ? `, ${acte.caracteristique === 'spiritualite' ? 'Spiritualité' : 'Rationalité'}` : ''})
                    </button>
                </div>
                <div className="flex flex-col gap-1">
                    <span className={etiquette}>Effets secondaires — une lame par participant (p. 246)</span>
                    <ChoixDeLaLame tirage={tirageDeLEffet} changer={t => t && garderLEffet(t)} libelle="Effet secondaire" sansOrientation />
                    {effets.map(e => (
                        <div key={e.id} className="flex flex-wrap items-center gap-2">
                            <ImageDeLaLame dossier={regle.grandJeu} tirage={e} />
                            <span className="text-app-text">{e.texte}</span>
                            {e.fluide > 0 && ecrire && regle.fluide && (
                                <button type="button" className={bouton} disabled={e.ecrit}
                                    title="Si c'est le personnage de cette fiche qui a tiré la lame"
                                    onClick={() => { ajouterAuFluide(e.id, e.fluide); setEffets(l => l.map(x => (x.id === e.id ? { ...x, ecrit: true } : x))); }}>
                                    {e.ecrit ? 'Écrit' : `+${e.fluide} Fluide sur cette fiche`}
                                </button>
                            )}
                        </div>
                    ))}
                    {effets.length > 0 && <button type="button" className={`${bouton} self-start`} onClick={() => setEffets([])}>Effacer les effets</button>}
                </div>
                {acte.reussi && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={bouton}
                            onClick={() => { const de = DiceEngine.roll(20); setJetDuFluide({ id: ++compteur.current, de, gain: jetDeFluide(de, fluide), ecrit: false }); }}
                            title="Après un acte réussi : un d20 au-dessus du Fluide le fait monter de 1 (p. 246)">
                            Jet de Fluide (d20)
                        </button>
                        {jetDuFluide && (
                            <span className="text-app-text">
                                {jetDuFluide.de} contre {fluide} : {jetDuFluide.gain ? '+1 Fluide' : 'pas de gain'}
                            </span>
                        )}
                        {jetDuFluide?.gain === 1 && ecrire && regle.fluide && (
                            <button type="button" className={bouton} disabled={jetDuFluide.ecrit}
                                onClick={() => { ajouterAuFluide(jetDuFluide.id, 1); setJetDuFluide({ ...jetDuFluide, ecrit: true }); }}>
                                {jetDuFluide.ecrit ? 'Écrit' : 'Écrire sur la fiche'}
                            </button>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
};
