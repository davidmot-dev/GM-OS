import React, { useMemo, useRef, useState } from 'react';
import { DiceEngine, type RollResult } from '../../../dice/DiceEngine';
import {
    calculerLActe, effetSecondaire, imageDeLaLame, jetDeFluide, jugerConfrontation, LAMES_DU_GRAND_JEU, lamesDuDestin,
    majDeLaConfrontation, palierDEquilibre, resultatDeConfrontation, ROMAINS, valeurDuTirage,
    type CaracteristiqueDeConfrontation, type EffetSecondaire, type NatureDeLActe,
} from '../../../dice/systemes/grandJeuDeMalefices';
import type { RegleDeMalefices } from '../../../dice/systemes/malefices';
import { ResolvedImage } from '../../../../components/ResolvedImage';
import { useSessionOSStore } from '../../useSessionOSStore';
import { avecOrigine } from '../../logic/origineDesModifications';

/**
 * **La confrontation au surnaturel et le Grand Art de Maléfices** — 2026-12-09, demande
 * de David (« fais M5-M6-M7-M8, pour info j'ai chargé le jeu de Tarot — le Grand Jeu de
 * la Connaissance »). Logique : `grandJeuDeMalefices.ts`.
 *
 * **Chez le meneur seul** (décision de David, 09/12) : le Fluide, les modificateurs de
 * pratique et la lame cachée sont secrets (p. 239, 245) ; le panneau ne montre pas ces
 * cartes sur une tablette. La lame se tire au hasard, ou se saisit telle que le joueur l'a
 * tirée du vrai paquet.
 *
 * **Le Grand Art à plusieurs** (09/12, « corrige le Grand Art à plusieurs participants ») :
 * chaque participant tire sa lame d'effets, et le Fluide qu'elle donne va à **celui qui l'a
 * tirée** ; chaque participant passe sa confrontation (p. 246). Un disciple est un PJ de la
 * campagne sur le même gabarit (son Fluide lu sur sa fiche, ses gains écrits sur sa fiche),
 * ou un PNJ dont le meneur saisit le Fluide. Le jet de Fluide ne concerne que le meneur du
 * rituel (« le sorcier gagne 1 point de Fluide », p. 246).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const bouton = 'px-2 py-0.5 rounded-md border border-app-border/40 text-ui-10 font-bold hover:border-accent/50 disabled:opacity-30';
const champ = 'bg-app-surface border border-app-border/40 rounded px-1 py-0.5';
const secret = 'px-1 rounded bg-etat-danger/15 text-etat-danger text-ui-9 font-black uppercase tracking-widest';

interface Tirage { numero: number; aLEndroit: boolean }

/** Un PJ de la campagne qui peut se joindre au rituel. */
interface Candidat { joueurId: string; id: string; nom: string; valeurs: Record<string, unknown> }
/** Un disciple du rituel : un PJ (lu dans la session), ou un PNJ dont le meneur saisit le Fluide. */
interface Disciple { cle: string; nom: string; personnageId?: string; fluide?: number }
/** La lame d'effets tirée par un participant ; l'effet se calcule au rendu, l'acte pouvant changer. */
interface LameDEffet extends Tirage { id: number; ecrit?: boolean }

/** La clé du meneur du rituel : la fiche de ce panneau. */
const MENEUR = 'meneur';

/** Écrit sur la fiche d'un PJ de la session, par le même chemin que la fiche (journal compris). */
const ecrireSurLePJ = (c: Candidat, maj: Record<string, unknown>) => avecOrigine('jet', () => {
    const s = useSessionOSStore.getState();
    for (const [champ, v] of Object.entries(maj)) s.updateCharacterSheetData(c.joueurId, c.id, champ, v as number);
});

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
    /** Le personnage de ce panneau, que la liste des disciples ne propose pas. */
    personnageId?: string;
    /** Les disciples se cherchent parmi les PJ de cette campagne… */
    campagneId?: string;
    /** … sur ce gabarit de fiche (celui de Maléfices). */
    gabaritId?: string;
}> = ({ regle, valeurs, ecrire, consigner, personnageId, campagneId, gabaritId }) => {
    // Les PJ qui peuvent se joindre à un rituel. ⛔ Sélectionner `players`, dériver ici :
    // un sélecteur qui fabrique un tableau fait boucler React.
    const joueurs = useSessionOSStore(s => s.players);
    const candidats = useMemo<Candidat[]>(() => joueurs.flatMap(j => j.characters
        .filter(c => c.id !== personnageId && (!gabaritId || c.templateId === gabaritId) && (!campagneId || c.campaignId === campagneId))
        .map(c => ({ joueurId: j.id, id: c.id, nom: c.name, valeurs: c.sheetData ?? {} }))), [joueurs, personnageId, gabaritId, campagneId]);

    // ─── La confrontation (p. 237-239) ───
    // Pour qui : la fiche de ce panneau, ou un PJ disciple du rituel (p. 246).
    const [cible, setCible] = useState('');
    const pjCible = cible ? candidats.find(c => c.id === cible) : undefined;
    const valeursCible = pjCible ? pjCible.valeurs : valeurs;
    const ecrireCible = pjCible ? (maj: Record<string, unknown>) => ecrireSurLePJ(pjCible, maj) : ecrire;
    const [caracteristique, setCaracteristique] = useState<CaracteristiqueDeConfrontation>('spiritualite');
    const [degre, setDegre] = useState(1);
    const [ajustement, setAjustement] = useState(0);
    const [tirage, setTirage] = useState<Tirage | null>(null);
    const [appliquee, setAppliqueeEtat] = useState(false);
    // Un double clic part avant le rendu suivant : le verrou se pose tout de suite, pas au rendu.
    const verrou = useRef(false);
    const setAppliquee = (v: boolean) => { verrou.current = v; setAppliqueeEtat(v); };
    const champDeLaCaracteristique = caracteristique === 'spiritualite' ? regle.spiritualite : regle.rationalite;
    const score = champDeLaCaracteristique ? nombre(valeursCible[champDeLaCaracteristique]) : 0;
    const destin = useMemo(() => lamesDuDestin(regle, valeursCible), [regle, valeursCible]);
    const confrontation = useMemo(
        () => (tirage ? jugerConfrontation({ caracteristique, score, degre, ajustement }, tirage.numero, tirage.aLEndroit, destin) : null),
        [tirage, caracteristique, score, degre, ajustement, destin],
    );
    const changerLeTirage = (t: Tirage | null) => { setTirage(t); setAppliquee(false); };
    const nomDeLaCaracteristique = caracteristique === 'spiritualite' ? 'Spiritualité' : 'Rationalité';
    const appliquer = () => {
        if (!confrontation || verrou.current) return;
        const maj = majDeLaConfrontation(regle, valeursCible, confrontation);
        if (ecrireCible && Object.keys(maj).length) ecrireCible(maj);
        consigner(`Confrontation · ${pjCible ? `${pjCible.nom} · ` : ''}${nomDeLaCaracteristique}, degré ${confrontation.degre}`, resultatDeConfrontation(confrontation));
        setAppliquee(true);
    };
    const apres = confrontation ? Math.max(0, Math.min(22, score + confrontation.variation)) : score;
    const palier = palierDEquilibre(apres);

    // ─── Le Grand Art (p. 245-247) ───
    const [nature, setNature] = useState<NatureDeLActe>('blanche');
    const [seuilDePratique, setSeuilDePratique] = useState(10);
    const [bonus, setBonus] = useState(0);
    const [disciples, setDisciples] = useState<Disciple[]>([]);
    const [fluideDuPNJ, setFluideDuPNJ] = useState(5);
    const [conditionsReunies, setConditionsReunies] = useState(true);
    // Une lame d'effets par participant (p. 246), rangée sous sa clé.
    const [effets, setEffets] = useState<Record<string, LameDEffet>>({});
    const [jetDuFluide, setJetDuFluide] = useState<{ id: number; de: number; gain: number; ecrit: boolean } | null>(null);
    // Chaque gain de Fluide ne s'écrit qu'une fois, même sur un double clic.
    const compteur = useRef(0);
    const fluidesEcrits = useRef(new Set<number>());
    const fluide = regle.fluide ? nombre(valeurs[regle.fluide]) : 0;
    const mpmb = regle.mpmb ? nombre(valeurs[regle.mpmb]) : 0;
    const mpmn = regle.mpmn ? nombre(valeurs[regle.mpmn]) : 0;
    const pjDuDisciple = (d: Disciple) => (d.personnageId ? candidats.find(c => c.id === d.personnageId) : undefined);
    const fluideDuDisciple = (d: Disciple) => {
        const pj = pjDuDisciple(d);
        return pj ? (regle.fluide ? nombre(pj.valeurs[regle.fluide]) : 0) : (d.fluide ?? 0);
    };
    const acte = calculerLActe({ nature, seuilDePratique, fluide, mpmb, mpmn, participants: disciples.map(fluideDuDisciple), bonus, conditionsReunies });
    /** Le Fluide gagné va à celui qui a tiré la lame : la fiche du panneau, ou le PJ disciple. */
    const ajouterAuFluide = (id: number, points: number, disciple?: Disciple) => {
        if (!regle.fluide || !points || fluidesEcrits.current.has(id)) return;
        const pj = disciple && pjDuDisciple(disciple);
        if (disciple && !pj) return;
        if (!pj && !ecrire) return;
        fluidesEcrits.current.add(id);
        if (pj) ecrireSurLePJ(pj, { [regle.fluide]: nombre(pj.valeurs[regle.fluide]) + points });
        else ecrire!({ [regle.fluide]: fluide + points });
    };
    const garderLEffet = (cle: string, t: Tirage) => setEffets(e => ({ ...e, [cle]: { id: ++compteur.current, ...t } }));
    const ajouterLePJ = (id: string) => {
        const pj = candidats.find(c => c.id === id);
        if (pj && !disciples.some(d => d.personnageId === id)) setDisciples(l => [...l, { cle: `pj-${id}`, nom: pj.nom, personnageId: id }]);
    };
    const ajouterLePNJ = () => {
        const cle = `pnj-${++compteur.current}`;
        setDisciples(l => [...l, { cle, nom: `PNJ ${l.filter(d => !d.personnageId).length + 1}`, fluide: fluideDuPNJ }]);
    };
    const retirer = (cle: string) => {
        setDisciples(l => l.filter(d => d.cle !== cle));
        setEffets(e => Object.fromEntries(Object.entries(e).filter(([k]) => k !== cle)));
    };
    const preparerLaConfrontation = (pour = '') => {
        setCible(pour);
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
                    {candidats.length > 0 && (
                        <label className="flex items-center gap-1" title="Après un rituel, chaque participant passe sa confrontation (p. 246)">
                            Pour
                            <select aria-label="Confrontation de" className={champ} value={cible}
                                onChange={e => { setCible(e.target.value); setAppliquee(false); }}>
                                <option value="">cette fiche</option>
                                {candidats.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                            </select>
                        </label>
                    )}
                    <select aria-label="Caractéristique de la confrontation" className={champ} value={caracteristique}
                        onChange={e => { setCaracteristique(e.target.value as CaracteristiqueDeConfrontation); setAppliquee(false); }}>
                        <option value="spiritualite">Spiritualité ({regle.spiritualite ? nombre(valeursCible[regle.spiritualite]) : '—'})</option>
                        <option value="rationalite">Rationalité ({regle.rationalite ? nombre(valeursCible[regle.rationalite]) : '—'})</option>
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
                                title={ecrireCible ? 'Écrit la caractéristique et l’effet de la lame sur la fiche, et consigne le tirage' : 'Consigne le tirage (le panneau n’écrit pas sur cette fiche)'}>
                                {appliquee ? 'Appliquée' : ecrireCible ? (pjCible ? `Appliquer à la fiche de ${pjCible.nom}` : 'Appliquer à la fiche') : 'Consigner'}
                            </button>
                        </div>
                    </div>
                )}
            </section>

            <section data-grand-art-malefices className="flex flex-col gap-2 rounded-md border border-app-border/40 p-2">
                <div className="flex flex-wrap items-center gap-3">
                    <span className={etiquette}>Grand Art</span><span className={secret}>Meneur seul</span>
                    <select aria-label="Nature de l'acte" className={champ} value={nature} onChange={e => { setNature(e.target.value as NatureDeLActe); setEffets({}); }}>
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
                    <label className="flex items-center gap-1" title="Sans les conditions matérielles impératives, l'acte échoue (p. 245)">
                        <input type="checkbox" checked={conditionsReunies} onChange={e => setConditionsReunies(e.target.checked)} />
                        Conditions matérielles réunies
                    </label>
                </div>
                <div className="flex flex-wrap items-center gap-2" data-disciples-malefices
                    title="Un rituel : chaque disciple donne un bonus au meneur du rituel selon son Fluide (p. 245)">
                    <span className={etiquette}>Disciples</span>
                    {disciples.length === 0 && <span className="text-app-text/50">aucun — un sortilège</span>}
                    {disciples.map(d => (
                        <span key={d.cle} className="flex items-center gap-1 rounded border border-app-border/40 px-1">
                            {d.nom} <span className="font-mono text-app-text/60">Fluide {fluideDuDisciple(d)}</span>
                            <button type="button" aria-label={`Retirer ${d.nom}`} className="text-app-text/50 hover:text-etat-danger" onClick={() => retirer(d.cle)}>×</button>
                        </span>
                    ))}
                    {candidats.some(c => !disciples.some(d => d.personnageId === c.id)) && (
                        <select aria-label="Ajouter un disciple" className={champ} value="" onChange={e => ajouterLePJ(e.target.value)}>
                            <option value="">Ajouter un PJ…</option>
                            {candidats.filter(c => !disciples.some(d => d.personnageId === c.id)).map(c => (
                                <option key={c.id} value={c.id}>{c.nom} (Fluide {regle.fluide ? nombre(c.valeurs[regle.fluide]) : '—'})</option>
                            ))}
                        </select>
                    )}
                    <label className="flex items-center gap-1">
                        PNJ, Fluide
                        <input type="number" aria-label="Fluide du PNJ disciple" min={0} max={30} value={fluideDuPNJ} className={`${champ} w-12 font-mono`}
                            onChange={e => setFluideDuPNJ(Number(e.target.value) || 0)} />
                    </label>
                    <button type="button" className={bouton} onClick={ajouterLePNJ}>Ajouter le PNJ</button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-app-text/70">
                        Fluide {fluide} {nature !== 'neutre' && `${nature === 'blanche' ? 'MPMB' : 'MPMN'} ${signe(acte.modificateurDePratique)} `}
                        disciples {signe(acte.bonusDesParticipants)} supports {signe(bonus)} = {acte.total} contre {seuilDePratique}
                    </span>
                    <span className="font-bold text-accent" data-issue-grand-art>
                        {acte.reussi ? 'L’acte réussit' : conditionsReunies ? 'L’acte échoue' : 'L’acte échoue : conditions matérielles manquantes'}
                    </span>
                    <button type="button" className={bouton} onClick={() => preparerLaConfrontation()}
                        title="L'acte accompli, une confrontation de degré lié au Seuil de pratique (p. 246)">
                        Préparer la confrontation (degré {acte.degre}{acte.caracteristique ? `, ${acte.caracteristique === 'spiritualite' ? 'Spiritualité' : 'Rationalité'}` : ''})
                    </button>
                </div>
                <div className="flex flex-col gap-2">
                    <span className={etiquette}>Effets secondaires — une lame par participant (p. 246)</span>
                    {[{ cle: MENEUR, nom: 'Meneur du rituel' } as Disciple, ...disciples].map(p => {
                        const lame = effets[p.cle];
                        const effet: EffetSecondaire | null = lame ? effetSecondaire(lame.numero, nature, acte.reussi) : null;
                        const disciple = p.cle === MENEUR ? undefined : p;
                        const pj = disciple && pjDuDisciple(disciple);
                        const peutEcrire = !!regle.fluide && (disciple ? !!pj : !!ecrire);
                        return (
                            <div key={p.cle} className="flex flex-col gap-1" data-effet-de={p.nom}>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-bold text-app-text">{p.nom}</span>
                                    <ChoixDeLaLame tirage={lame ?? null} changer={t => { if (t && !lame?.ecrit) garderLEffet(p.cle, t); }}
                                        libelle={disciple ? `Effet secondaire de ${p.nom}` : 'Effet secondaire'} sansOrientation />
                                    {pj && (
                                        <button type="button" className={bouton} onClick={() => preparerLaConfrontation(pj.id)}
                                            title="La confrontation de ce disciple, sur sa fiche (p. 246)">
                                            Préparer sa confrontation
                                        </button>
                                    )}
                                </div>
                                {lame && effet && (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <ImageDeLaLame dossier={regle.grandJeu} tirage={lame} />
                                        <span className="text-app-text">{effet.texte}</span>
                                        {effet.fluide > 0 && (peutEcrire ? (
                                            <button type="button" className={bouton} disabled={lame.ecrit}
                                                onClick={() => { ajouterAuFluide(lame.id, effet.fluide, disciple); setEffets(e => ({ ...e, [p.cle]: { ...lame, ecrit: true } })); }}>
                                                {lame.ecrit ? 'Écrit' : `+${effet.fluide} Fluide sur la fiche de ${disciple ? p.nom : 'ce personnage'}`}
                                            </button>
                                        ) : (
                                            <span className="text-app-text/60">+{effet.fluide} Fluide à noter{disciple ? ` pour ${p.nom}` : ''}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                    {Object.keys(effets).length > 0 && <button type="button" className={`${bouton} self-start`} onClick={() => setEffets({})}>Effacer les effets</button>}
                </div>
                {acte.reussi && (
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={bouton}
                            onClick={() => { const de = DiceEngine.roll(20); setJetDuFluide({ id: ++compteur.current, de, gain: jetDeFluide(de, fluide), ecrit: false }); }}
                            title="Après un acte réussi, pour le meneur du rituel seul : un d20 au-dessus de son Fluide le fait monter de 1 (p. 246)">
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
