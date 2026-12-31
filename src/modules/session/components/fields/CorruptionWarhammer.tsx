import React, { useState } from 'react';
import { Bouton, Etiquette } from '../../../../components/socle';
import type { TableEntry } from '../../../tables/types';
import {
    EXPOSITIONS_DE_WARHAMMER, NOMS_DES_NATURES, RACES_DE_WARHAMMER, corpsOuEsprit, corruptionApresMutation, direLeBareme, doitContenirLaCorruption,
    inscrireLaMutation, limiteFranchie, lireLaRace, pointsDeLExposition,
    type CorruptionLue, type ExpositionDeWarhammer, type NatureDeMutation, type RaceDeWarhammer,
} from '../../../dice/systemes/corruptionDeWarhammer';
import { direLeDR, lireLeScore, type RegleDeWarhammer } from '../../../dice/systemes/jetDeWarhammer';
import { depenserUneReserve, pointsDesReserves } from '../../../dice/systemes/reservesDeWarhammer';
import { TABLES_DE_CORRUPTION } from '../../../dice/systemes/tablesDeWarhammer';
import { LIBELLES_DES_RESULTATS, jugerLeTest, type TestDeWarhammer } from '../../../dice/systemes/warhammer';
import { ChanceWarhammer } from './ReservesWarhammer';
import { Compteur, DeDejaLance } from './WarhammerAuJet';
import { lireLaLigne } from './lireLaLigneDeWarhammer';

/**
 * **La Corruption de Warhammer** — 31/12/2026, tâche T4 de
 * `documentation/Planning/2026-12-31-warhammer-magie-prieres-corruption.md` (C2, C5 à C9, C35, C36). David a
 * choisi la maquette A au poste, étape par étape, avec la C sur la tablette (« Oui, A avec C »).
 *
 * Le joueur lance, David tire les tables. **Rien ne s'écrit sur la fiche sans un geste.** Pages
 * **imprimées** (PDF = imprimée + 2).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const cadre = 'rounded-lg border border-app-border/40 bg-app-bg/60';
const deuxChiffres = (n: number) => (n % 100 === 0 ? '00' : String(n).padStart(2, '0'));
const pluriel = (n: number) => `${n} point${n > 1 ? 's' : ''}`;
const direLeTest = (t: TestDeWarhammer) => `${deuxChiffres(t.de)} contre ${t.valeur}, ${direLeDR(t.dr)}`;

/** D'où vient le seuil (p. 183), et ce que l'on doit en craindre. */
const origineDuSeuil = (c: CorruptionLue) =>
    `Bonus de Force Mentale ${c.bonusDeForceMentale} + Bonus d’Endurance ${c.bonusDEndurance}${c.amePure ? ` + Âme pure ${c.amePure}` : ''}`;
const compteDesMutations = (c: CorruptionLue) =>
    `Corps ${c.mutations.corps} / ${c.bonusDEndurance} · Esprit ${c.mutations.esprit} / ${c.bonusDeForceMentale}`;

/**
 * **Le Sombre Pacte** (C8, p. 182) : relancer n'importe quel Test raté, même déjà relancé, contre un point.
 * Le joueur seul en décide ; au poste, David clique quand le joueur a accepté.
 */
export const SombrePacte: React.FC<{ points: number; seuil: number; joueur?: boolean; accepter: () => void }> = ({ points, seuil, joueur = false, accepter }) => {
    const franchi = points + 1 > seuil;
    return (
        <div data-sombre-pacte className="flex w-full flex-col items-start gap-2 rounded-lg border border-etat-danger/60 bg-app-bg/60 p-3 text-left">
            <span className="text-ui-11 font-black uppercase tracking-widest text-etat-danger">Sombre Pacte</span>
            <p className="text-sm">Relancer ce Test contre 1 Point de Corruption. {joueur ? 'Vous seul en décidez.' : 'Au joueur seul d’en décider.'}</p>
            <Bouton variante="danger" cibleTactile onClick={accepter}>Accepter le pacte</Bouton>
            <p className="text-xs text-app-text/70">
                {joueur
                    ? `Vous avez ${pluriel(points)}.${franchi ? ` À ${points + 1}, vous dépassez votre seuil : le meneur vous demandera un Test de Résistance.` : ` Votre seuil est ${seuil}.`}`
                    : `Corruption ${points} → ${points + 1}${franchi ? `, au-dessus du seuil ${seuil} : un Test de Résistance suivra.` : `, seuil ${seuil}.`}`}
            </p>
        </div>
    );
};

/** Sur la tablette (maquette C) : ce que le joueur porte, sans un bouton. */
export const CorruptionDuJoueur: React.FC<{ etat: CorruptionLue }> = ({ etat }) => {
    const cases = Math.min(40, Math.max(etat.seuil + 5, etat.points));
    return (
        <section data-corruption-du-joueur className="flex flex-col gap-3">
            <p className="flex items-baseline gap-3">
                <span data-points className="font-mono text-4xl font-black leading-none">{etat.points}</span>
                <span className="text-sm text-app-text/70">seuil {etat.seuil}</span>
            </p>
            <p className="text-xs text-app-text/70">{origineDuSeuil(etat)}</p>
            <div role="img" aria-label={`${pluriel(etat.points)} de Corruption, seuil ${etat.seuil}`} className="flex flex-wrap items-center gap-1.5">
                {Array.from({ length: cases }, (_, i) => (
                    <React.Fragment key={i}>
                        {i === etat.seuil && <span data-seuil className="mx-1 h-6 w-px bg-app-text" />}
                        <span className={`h-4 w-4 rounded-sm border border-app-text/60 ${i < etat.points ? 'bg-app-text' : ''}`} />
                    </React.Fragment>
                ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-app-border/40 pt-3">
                <span className={etiquette}>Vos mutations</span>
                {etat.lignes.length === 0 ? <p className="text-sm text-app-text/70">Aucune mutation.</p>
                    : <ul className={`flex flex-col gap-1 p-3 text-sm ${cadre}`}>{etat.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
                <p className="text-xs text-app-text/70">{compteDesMutations(etat)}</p>
            </div>
        </section>
    );
};

type Epreuve = 'resistance' | 'calme';
const NOMS_DES_EPREUVES: Record<Epreuve, string> = { resistance: 'Résistance', calme: 'Calme' };

/** Un Test posé dans la carte : son dé, et ce que la Chance y a déjà fait. */
interface JetPose { de: number; bonusDR: number; relance?: boolean }
interface MutationTiree { race: RaceDeWarhammer; deDuCorps: number | null; nature: NatureDeMutation; de: number; entree?: TableEntry }

type EtapeOuverte =
    /** `avant` : les points au début, un Sombre Pacte en chemin comptant comme un gain. */
    | { nom: 'exposition'; exposition: ExpositionDeWarhammer; epreuve: Epreuve; jet: JetPose; avant: number }
    /** `pacte` : un Sombre Pacte pris sur ce Test est un gain de plus, et demande donc un autre Test. */
    | { nom: 'contenir'; jet: JetPose | null; pacte?: boolean }
    | { nom: 'mutation'; tirage: MutationTiree | null };

const Section: React.FC<{ titre: string; children: React.ReactNode }> = ({ titre, children }) => (
    <div className="flex flex-col gap-3 border-t border-app-border/40 pt-3"><span className={etiquette}>{titre}</span>{children}</div>
);
const CaseDuDe: React.FC<{ de: number }> = ({ de }) => (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center font-mono text-base font-black ${cadre}`}>{deuxChiffres(de)}</span>
);
const LigneDuDe: React.FC<{ de: number; children: React.ReactNode }> = ({ de, children }) => (
    <p className="flex items-center gap-3 text-sm"><CaseDuDe de={de} /><span>{children}</span></p>
);

export const CorruptionWarhammer: React.FC<{
    regle: RegleDeWarhammer;
    etat: CorruptionLue;
    valeurs: Record<string, unknown>;
    ecrire: (maj: Record<string, unknown>) => void;
    consigner: (titre: string, texte: string) => void;
    d100: () => number;
    /** Le pire malus d'État qui vaut pour tous les Tests (p. 167). */
    malus?: number;
}> = ({ regle, etat, valeurs, ecrire, consigner, d100, malus = 0 }) => {
    const champs = regle.corruption!;
    const { reserves } = regle;
    const { points, seuil } = etat;
    const [exposition, setExposition] = useState<ExpositionDeWarhammer>('mineure');
    const [epreuve, setEpreuve] = useState<Epreuve>('resistance');
    const [saisie, setSaisie] = useState('');
    const [drSaisi, setDrSaisi] = useState(0);
    const [faites, setFaites] = useState<{ ok: boolean; texte: string }[]>([]);
    const [etape, setEtape] = useState<EtapeOuverte | null>(null);
    const [absolution, setAbsolution] = useState<number | null>(null);
    const [aConfirmer, setAConfirmer] = useState(false);
    const [raceChoisie, setRaceChoisie] = useState<RaceDeWarhammer | null>(null);
    const [titreSaisi, setTitreSaisi] = useState('');

    /** La valeur d'un Test Intermédiaire (C2), États compris ; `null` : la fiche ne la donne pas. */
    const valeurDe = (cle: Epreuve): number | null => {
        const score = lireLeScore(regle, champs[cle], valeurs)?.score ?? null;
        return score === null ? null : score + malus;
    };
    const juger = (cle: Epreuve, jet: JetPose) => jugerLeTest(jet.de, valeurDe(cle) ?? 0, regle.options, jet.bonusDR);
    const faire = (ok: boolean, texte: string) => setFaites(f => [...f, { ok, texte }]);

    /** Le dé que le joueur a déjà lancé, sinon celui de GM-OS. */
    const poserUnDe = (): JetPose => {
        const lu = saisie.trim() === '' ? NaN : Number(saisie);
        const deja = Number.isInteger(lu) && lu >= 0 && lu <= 100;
        setSaisie(''); setDrSaisi(0);
        return deja ? { de: lu || 100, bonusDR: drSaisi } : { de: d100(), bonusDR: 0 };
    };
    const direLeJet = (titre: string, cle: Epreuve, jet: JetPose) => {
        const test = juger(cle, jet);
        consigner(titre, `${NOMS_DES_EPREUVES[cle]}, ${LIBELLES_DES_RESULTATS[test.resultat]}, ${direLeDR(test.dr)} — ${deuxChiffres(test.de)} contre ${test.valeur}`);
    };
    const ecrireLesPoints = (apres: number, pourquoi: string) => {
        ecrire({ [champs.points]: apres });
        consigner('Corruption', `${points} → ${apres} — ${pourquoi}`);
    };

    // ── 1. L'exposition ──
    const nomDeLExposition = (cle: ExpositionDeWarhammer) => `Exposition ${EXPOSITIONS_DE_WARHAMMER.find(e => e.cle === cle)!.label}`;
    const exposer = () => {
        const jet = poserUnDe();
        setFaites([]); setAbsolution(null);
        setEtape({ nom: 'exposition', exposition, epreuve, jet, avant: points });
        direLeJet(nomDeLExposition(exposition), epreuve, jet);
    };
    const finirLExposition = (inscrire: boolean) => {
        if (etape?.nom !== 'exposition') return;
        const test = juger(etape.epreuve, etape.jet), gagnes = pointsDeLExposition(etape.exposition, test);
        const nom = nomDeLExposition(etape.exposition), apres = inscrire ? points + gagnes : points;
        if (inscrire && gagnes) ecrireLesPoints(apres, nom);
        faire(test.reussi, `${nom}, ${NOMS_DES_EPREUVES[etape.epreuve]} — ${direLeTest(test)} : ${
            !gagnes ? 'aucun point' : inscrire ? `${pluriel(gagnes)}, ${points} → ${apres}` : 'rien d’inscrit'}`);
        setEtape(doitContenirLaCorruption(etape.avant, apres, seuil) ? { nom: 'contenir', jet: null } : null);
    };

    // ── 2. Au-dessus du seuil ──
    const contenir = () => {
        const jet = poserUnDe();
        setEtape({ nom: 'contenir', jet });
        direLeJet('Contenir la Corruption', 'resistance', jet);
    };
    const finirLeTest = () => {
        if (etape?.nom !== 'contenir' || !etape.jet) return;
        const test = juger('resistance', etape.jet);
        faire(test.reussi, `Au-dessus du seuil : Résistance — ${direLeTest(test)} : ${test.reussi ? 'contenue, pour cette fois' : 'échec'}`);
        setRaceChoisie(null); setTitreSaisi('');
        setEtape(!test.reussi ? { nom: 'mutation', tirage: null } : etape.pacte ? { nom: 'contenir', jet: null } : null);
    };

    /** Un dé déjà posé repart, ou gagne un DR : la Chance (p. 170) ou le Sombre Pacte (p. 182). */
    const reprendre = (quoi: 'relance' | '+1 DR' | 'pacte') => {
        if ((etape?.nom !== 'exposition' && etape?.nom !== 'contenir') || !etape.jet) return;
        if (quoi === 'pacte') ecrireLesPoints(points + 1, 'Sombre Pacte');
        else {
            const maj = reserves && depenserUneReserve(reserves, 'chance', valeurs);
            if (!maj) return;
            ecrire(maj);
        }
        const { jet } = etape;
        const nouveau = quoi === '+1 DR' ? { ...jet, bonusDR: jet.bonusDR + 1 } : { ...jet, de: d100(), ...(quoi === 'relance' ? { relance: true } : {}) };
        setEtape(etape.nom === 'contenir' ? { ...etape, jet: nouveau, pacte: etape.pacte || quoi === 'pacte' } : { ...etape, jet: nouveau });
        direLeJet(quoi === 'pacte' ? 'Relance (Sombre Pacte)' : `${quoi === 'relance' ? 'Relance' : quoi} (1 Chance)`, etape.nom === 'exposition' ? etape.epreuve : 'resistance', nouveau);
    };

    // ── 3. La mutation ──
    const texteDeLaRace = String(valeurs[champs.race] ?? '').trim();
    const raceLue = lireLaRace(texteDeLaRace), race = raceLue ?? raceChoisie;
    const nomDeLaRace = (cle: RaceDeWarhammer) => (raceLue ? texteDeLaRace : RACES_DE_WARHAMMER.find(r => r.cle === cle)!.label);
    const direLaNature = ({ race: r, nature }: MutationTiree) => {
        const { corps } = RACES_DE_WARHAMMER.find(x => x.cle === r)!;
        if (!corps) return `${nomDeLaRace(r)} : toujours l’esprit`;
        return `${nomDeLaRace(r)} : ${nature === 'corps' ? `01-${deuxChiffres(corps)}, le corps` : `${deuxChiffres(corps + 1)}-00, l’esprit`}`;
    };
    const tirer = async () => {
        if (!race) return;
        // L'esprit d'un Elfe mute toujours : pas de dé à lancer (p. 183).
        const deDuCorps = race === 'elfe' ? null : d100();
        const nature = deDuCorps === null ? 'esprit' : corpsOuEsprit(race, deDuCorps);
        const de = d100();
        const entree = await lireLaLigne(TABLES_DE_CORRUPTION[nature], de);
        setTitreSaisi('');
        setEtape(e => (e?.nom === 'mutation' ? { nom: 'mutation', tirage: { race, deDuCorps, nature, de, ...(entree ? { entree } : {}) } } : e));
        consigner('Mutation', [`${NOMS_DES_NATURES[nature]}, ${deuxChiffres(de)}`, entree?.title, entree?.effect].filter(Boolean).join(' — '));
    };
    const apresMutation = corruptionApresMutation(points, etat.ame);
    const inscrire = () => {
        if (etape?.nom !== 'mutation' || !etape.tirage) return;
        const { nature, entree } = etape.tirage, titre = entree?.title ?? titreSaisi.trim();
        if (!titre) return;
        ecrire({ [champs.points]: apresMutation, [champs.mutation]: inscrireLaMutation(valeurs[champs.mutation], nature, titre) });
        const texte = `${NOMS_DES_NATURES[nature]} · ${titre}, Corruption ${points} → ${apresMutation}`;
        consigner('Mutation inscrite', texte);
        faire(false, `Mutation : ${texte}`);
        setEtape(null);
    };
    const resilience = reserves ? pointsDesReserves(reserves, valeurs).resilience : 0;
    const renier = () => {
        const maj = reserves && depenserUneReserve(reserves, 'resilience', valeurs);
        if (!maj) return;
        ecrire(maj);
        const texte = `Résilience ${resilience} → ${resilience - 1} : pas de mutation, ${points > 1 ? `les ${points} points restent` : 'le point reste'}`;
        consigner('Je te renie !', texte);
        faire(true, `Je te renie ! ${texte}`);
        setAConfirmer(false);
        setEtape(null);
    };

    const retirer = (combien: number, pourquoi: string) => { ecrireLesPoints(Math.max(0, points - combien), pourquoi); setAbsolution(null); };

    const valeurChoisie = valeurDe(epreuve), valeurDeResistance = valeurDe('resistance');
    const perdue = limiteFranchie(etat.mutations, etat.ame);
    const deDuJoueur = <DeDejaLance valeur={saisie} changer={setSaisie} {...(reserves ? { chance: { dr: drSaisi, changer: setDrSaisi } } : {})} />;
    const malusDit = malus ? <span className="text-xs text-app-text/60">États : −{-malus}, déjà compté.</span> : null;

    /** Un Test posé : le dé, le DR, et ce que le joueur peut encore y changer. */
    const testPose = (cle: Epreuve, jet: JetPose) => {
        const test = juger(cle, jet);
        return (<>
            <LigneDuDe de={test.de}>
                {NOMS_DES_EPREUVES[cle]}, contre {test.valeur} :{' '}
                <strong className={test.reussi ? 'text-etat-succes' : 'text-etat-danger'}>{direLeDR(test.dr)}, {LIBELLES_DES_RESULTATS[test.resultat]}</strong>
            </LigneDuDe>
            {reserves && <ChanceWarhammer points={pointsDesReserves(reserves, valeurs).chance} ajouterUnDR={() => reprendre('+1 DR')}
                {...(!test.reussi && !jet.relance ? { relancer: () => reprendre('relance') } : {})} />}
            {!test.reussi && <SombrePacte points={points} seuil={seuil} accepter={() => reprendre('pacte')} />}
        </>);
    };
    /** « Je te renie ! » se propose dès l'échec, et jusqu'à l'inscription (C7, p. 171). */
    const reniement = resilience > 0 && (
        <div data-je-te-renie className="flex flex-wrap items-center gap-3">
            {aConfirmer ? (<>
                <span className="text-xs font-bold">Perdre 1 point de Résilience, pour de bon ?</span>
                <Bouton variante="danger" cibleTactile onClick={renier}>Le perdre</Bouton>
                <Bouton cibleTactile onClick={() => setAConfirmer(false)}>Annuler</Bouton>
            </>) : (<>
                <Bouton cibleTactile onClick={() => setAConfirmer(true)}>Je te renie ! (1 Résilience)</Bouton>
                <span className="text-xs text-app-text/70">Pas de mutation, et {points > 1 ? `les ${points} points restent` : 'le point reste'}</span>
            </>)}
        </div>
    );

    const ouverte = () => {
        if (!etape) return null;
        if (etape.nom === 'exposition') {
            const gagnes = pointsDeLExposition(etape.exposition, juger(etape.epreuve, etape.jet));
            return { titre: nomDeLExposition(etape.exposition), corps: (<>
                {testPose(etape.epreuve, etape.jet)}
                <p data-points-gagnes className="text-sm font-black">{gagnes ? `${pluriel(gagnes)} de Corruption : ${points} → ${points + gagnes}` : 'Aucun Point de Corruption.'}</p>
                <div className="flex flex-wrap justify-end gap-3">
                    {gagnes > 0 && <Bouton cibleTactile onClick={() => finirLExposition(false)}>Ne rien inscrire</Bouton>}
                    <Bouton variante="accent" cibleTactile onClick={() => finirLExposition(true)}>{gagnes ? `Inscrire ${pluriel(gagnes)}` : 'Continuer'}</Bouton>
                </div>
            </>) };
        }
        if (etape.nom === 'contenir') {
            const { jet } = etape, rate = jet && !juger('resistance', jet).reussi;
            return { titre: 'Au-dessus du seuil', corps: (<>
                {!jet && (<>
                    <p className="text-sm">Test de Résistance Intermédiaire{valeurDeResistance === null ? '' : `, ${valeurDeResistance} à ne pas dépasser`} : raté, une mutation (p. 183).</p>
                    {malusDit}{deDuJoueur}
                </>)}
                {jet && testPose('resistance', jet)}
                {rate && reniement}
                <div className="flex flex-wrap justify-end gap-3">
                    {!jet && <Bouton cibleTactile onClick={() => setEtape(null)}>Plus tard</Bouton>}
                    {!jet && <Bouton variante="accent" cibleTactile disabled={valeurDeResistance === null} onClick={contenir}>Lancer le Test</Bouton>}
                    {jet && <Bouton variante={rate ? 'danger' : 'accent'} cibleTactile onClick={finirLeTest}>{rate ? 'Passer à la mutation' : 'Continuer'}</Bouton>}
                </div>
            </>) };
        }
        const { tirage } = etape;
        return { titre: 'La mutation', corps: (<>
            {reniement}
            {!raceLue && (
                <div role="group" aria-label="Race" className="flex flex-wrap items-center gap-2">
                    <span className="text-xs">{texteDeLaRace ? `« ${texteDeLaRace} » ne dit pas` : 'La fiche ne dit pas'} quelle colonne lire (p. 183) :</span>
                    {RACES_DE_WARHAMMER.map(r => (
                        <Bouton key={r.cle} cibleTactile aria-pressed={race === r.cle} variante={race === r.cle ? 'accent' : 'neutre'} onClick={() => setRaceChoisie(r.cle)}>{r.label}</Bouton>
                    ))}
                </div>
            )}
            {tirage && (<>
                {tirage.deDuCorps === null ? <p className="text-sm">{direLaNature(tirage)}</p> : <LigneDuDe de={tirage.deDuCorps}>{direLaNature(tirage)}</LigneDuDe>}
                <LigneDuDe de={tirage.de}>{tirage.nature === 'corps' ? 'Corruption physique, p. 184' : 'Corruption mentale, p. 185'}</LigneDuDe>
                {tirage.entree ? (
                    <div role="status" data-mutation-tiree className={`flex flex-col gap-1 p-3 text-sm ${cadre}`}>
                        <strong className="text-base">{tirage.entree.title}</strong>
                        {tirage.entree.description && <span>{tirage.entree.description}</span>}
                        {tirage.entree.effect && <span className="text-xs text-app-text/70">Effet, à appliquer à la main : {tirage.entree.effect}</span>}
                    </div>
                ) : (
                    <label className="flex flex-col gap-1"><span className={etiquette}>Mutation lue dans le livre</span>
                        <input type="text" value={titreSaisi} onChange={e => setTitreSaisi(e.target.value)} className={`min-h-[44px] px-3 text-sm ${cadre}`} /></label>
                )}
                <p data-perte className="text-sm font-black">Points de Corruption {points} − {etat.bonusDeForceMentale} = {apresMutation}</p>
            </>)}
            <div className="flex flex-wrap justify-end gap-3">
                <Bouton cibleTactile onClick={() => { faire(false, 'Mutation : rien d’inscrit'); setAConfirmer(false); setEtape(null); }}>Ne rien inscrire</Bouton>
                <Bouton cibleTactile variante={tirage ? 'neutre' : 'accent'} disabled={!race} onClick={() => { void tirer(); }}>{tirage ? 'Tirer à nouveau' : 'Tirer la mutation'}</Bouton>
                {tirage && <Bouton variante="accent" cibleTactile disabled={!tirage.entree && !titreSaisi.trim()} onClick={() => { setAConfirmer(false); inscrire(); }}>Inscrire sur la fiche</Bouton>}
            </div>
        </>) };
    };
    const enCours = ouverte();

    return (
        <section data-corruption-warhammer className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex flex-col"><span className={etiquette}>Points de Corruption</span>
                    <span data-points className="font-mono text-4xl font-black leading-none">{points}</span></div>
                <div className="flex flex-1 basis-40 flex-col"><span className="font-black">Seuil {seuil}</span>
                    <span className="text-xs text-app-text/60">{origineDuSeuil(etat)}</span></div>
                {points >= seuil && <Etiquette ton="alerte">{points === seuil ? 'Au seuil : le prochain point demandera un Test' : 'Au-dessus du seuil : chaque point gagné demande un Test'}</Etiquette>}
            </div>
            {perdue && (
                <p role="alert" data-ame-perdue className="rounded-lg border-2 border-etat-danger/60 p-3 text-sm text-etat-danger">
                    <strong>L’âme est perdue.</strong> Plus de mutations {perdue === 'corps' ? `du corps (${etat.mutations.corps}) que le Bonus d’Endurance (${etat.bonusDEndurance})`
                        : `de l’esprit (${etat.mutations.esprit}) que le Bonus de Force Mentale (${etat.bonusDeForceMentale})`} : le personnage a basculé dans le Chaos (p. 183). À vous de le jouer, la fiche ne change pas.
                </p>
            )}

            {faites.length > 0 && (
                <ol data-etapes-faites aria-label="Étapes faites" className="flex flex-col gap-1 text-sm">
                    {faites.map((f, i) => (
                        <li key={i} className="flex gap-2"><span aria-hidden className={f.ok ? 'text-etat-succes' : 'text-etat-danger'}>{f.ok ? '✓' : '✕'}</span>
                            <span><span className="font-black">{i + 1}</span> {f.texte}</span></li>
                    ))}
                </ol>
            )}

            {enCours ? (
                <div data-etape-ouverte className="flex flex-col gap-3 rounded-lg border border-l-4 border-app-border/60 border-l-accent bg-app-bg/60 p-4">
                    <span className={etiquette}>{faites.length + 1} · {enCours.titre}</span>
                    {enCours.corps}
                </div>
            ) : (<>
                <Section titre="Exposition">
                    <div role="group" aria-label="Exposition" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {EXPOSITIONS_DE_WARHAMMER.map(e => (
                            <button key={e.cle} type="button" aria-pressed={exposition === e.cle} onClick={() => setExposition(e.cle)}
                                className={`flex min-h-[48px] flex-col items-center justify-center rounded-lg border px-2 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                                    exposition === e.cle ? 'border-accent bg-accent text-app-on-accent' : 'border-app-border/40 bg-app-bg/60 hover:border-accent/60'}`}>
                                <span className="text-ui-11 font-black">{e.label}</span><span className="text-xs">{direLeBareme(e.cle)}</span>
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div role="group" aria-label="Test" className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">Test</span>
                            {(['resistance', 'calme'] as const).map(cle => (
                                <Bouton key={cle} cibleTactile aria-pressed={epreuve === cle} variante={epreuve === cle ? 'accent' : 'neutre'} onClick={() => setEpreuve(cle)}>
                                    {NOMS_DES_EPREUVES[cle]} {valeurDe(cle) ?? '—'}</Bouton>
                            ))}
                        </div>
                        {malusDit}
                        <Bouton className="ml-auto" variante="accent" cibleTactile disabled={valeurChoisie === null} onClick={exposer}>Lancer le Test</Bouton>
                    </div>
                    {deDuJoueur}
                    {/* Un Sombre Pacte accepté sous un autre Test, ou un point ajouté à la main. */}
                    {points > seuil && <div className="flex flex-wrap items-center gap-3">
                        <Bouton cibleTactile onClick={() => { setFaites([]); setEtape({ nom: 'contenir', jet: null }); }}>Contenir la Corruption…</Bouton>
                        <span className="text-xs text-app-text/70">Après un Sombre Pacte ou un point ajouté à la main.</span>
                    </div>}
                </Section>
                <Section titre="Retirer un point">
                    <div className="flex flex-wrap items-end gap-2">
                        <Bouton cibleTactile disabled={points < 1} onClick={() => retirer(1, 'Sombres murmures')}>Sombres murmures : −1</Bouton>
                        {absolution === null ? <Bouton cibleTactile disabled={points < 1} onClick={() => setAbsolution(1)}>Absolution…</Bouton>
                            : (<>
                                <Compteur libelle="Points retirés" valeur={Math.min(absolution, Math.max(1, points))} min={1} max={Math.max(1, points)} changer={setAbsolution} />
                                <Bouton variante="accent" cibleTactile disabled={points < 1} onClick={() => retirer(Math.min(absolution, points), 'Absolution')}>Absoudre</Bouton>
                                <Bouton cibleTactile onClick={() => setAbsolution(null)}>Annuler</Bouton>
                            </>)}
                    </div>
                    <span className="text-xs text-app-text/70">Au choix du meneur, quand l’acte est joué (p. 183 et 185).</span>
                </Section>
            </>)}

            {/* Toujours visible : pendant une exposition aussi, David voit ce que l'âme porte déjà. */}
            <Section titre="Mutations">
                <p data-compte-des-mutations className="text-sm">{compteDesMutations(etat)}</p>
                {etat.lignes.length === 0 ? <p className="text-xs text-app-text/70">Aucune mutation.</p>
                    : <ul className="flex flex-col gap-1 text-sm">{etat.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>}
            </Section>
        </section>
    );
};
