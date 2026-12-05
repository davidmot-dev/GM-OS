import React, { useState } from 'react';
import { ArrowLeft, Sun } from 'lucide-react';
import type { SheetSection } from '../../../data/defaultSheetTemplates';
import { DEFAULT_SHEET_TEMPLATES } from '../../../data/defaultSheetTemplates';
import { DiceEngine } from '../../dice/DiceEngine';
import type { RegleDeRuneQuest } from '../../dice/systemes/runequest';
import type { ChoixDuGain } from '../../dice/systemes/saisonDeRuneQuest';
import {
    augure, bilanDesRecoltes, competencesDesTests, modificateursDeRecolte, niveauDeVieDeLaFiche, occupation, occupationDeLaFiche,
    recolte, revenuDeBaseDeLOccupation, tirerLAugure, AUGURES, NIVEAUX_DE_VIE, OCCUPATIONS, RAIDS, RECOLTES,
    type Augure, type De, type NiveauDeVie, type Raid, type Recolte,
} from '../../dice/systemes/tempsSacreDeRuneQuest';
import { consignerLeJet } from '../../journal/consignerLeJet';
import { avecOrigine } from '../logic/origineDesModifications';
import {
    enregistrer, familleDeLAventurier, nombre, rejouer, revenusDeLAventurier, scoreDeLaCompetence, venerationDeLAventurier, vieillissementDeLAventurier,
    type CalculDeLaFamille, type CalculDePhase, type SaisieDeLaFamille, type SaisieDesRevenus,
} from '../logic/phasesDuTempsSacre';
import {
    cloreLAnnee, confirmerLaLigne, ignorerLaLigne, lignesAFaire, lireLeTempsSacre, noterLAnnee, ouvrirLAnnee, phaseSuivante, phaseTerminee, poserLeResultat,
    enfantsDeMoinsDe15, retenir, LIBELLES_DES_PHASES, PHASES_DE_LA_REGION, PHASES_DU_TEMPS_SACRE, REGION,
    type AnneeEnCours, type LigneDePhase, type PhaseDuTempsSacre, type RetenuDeLAventurier, type TempsSacreDeLaCampagne,
} from '../logic/tempsSacreDeLaCampagne';
import { resolveSheetTemplate } from '../logic/templateResolver';
import { tousLesPilotes } from '../store/tousLesPilotes';
import { useSessionOSStore } from '../useSessionOSStore';
import { BOUTON_PRINCIPAL_RQ, BOUTON_RQ, CHAMP_RQ, ETIQUETTE_RQ } from './fields/runequestALaFiche';

/**
 * **Le Temps sacré de RuneQuest** — registre § 320, lot 2, T10 (05/12/2026). Une vue du poste du
 * meneur (Q5), ouverte par « Temps sacré » sur la carte de la campagne au cockpit ; dessin Stitch B
 * choisi par David le 05/12 (`documentation/Planning/stitch/runequest-temps-sacre/temps-sacre-B-phases-en-colonne.jpg`) :
 * les sept phases en colonne avec leur résumé, les bilans des années passées au pied, la phase en
 * cours à droite, chaque aventurier sur deux lignes.
 *
 * La règle est dans `tempsSacreDeRuneQuest.ts` (p. 420-427) et `phasesDuTempsSacre.ts` ; l'état de
 * l'année vit sur la campagne (`tempsSacreDeLaCampagne.ts`, Q7, C16). **Rien ne s'écrit sur une fiche
 * sans « Confirmer »** (C22) : « Lancer » garde les dés avec le résultat, corrigeables (D7), et
 * « Confirmer » refait le calcul sur la fiche du moment avec ces dés. L'éditeur de fiche n'est monté
 * que dans la vue des joueurs : aucune saisie non sauvegardée ne peut se trouver ouverte ici (C22).
 *
 * T10 : phases 1 à 4 (Vénération, quête héroïque, récoltes, revenus) ; T11 (06/12) : phases 5 à 7
 * (vieillissement, famille, augures), le bilan de l'année et « Clore l'année ».
 */

export interface AventurierDuTempsSacre {
    id: string;
    nom: string;
    valeurs: Record<string, unknown>;
    sections: SheetSection[];
}

/** Ce que la meneuse saisit pour les revenus d'un aventurier, avant les compétences lues sur la fiche. */
interface SaisieAffichee {
    occupation?: string;
    baseLibelle?: string;
    competence: string;
    /** Le revenu de base corrigé à la main ; vide, celui de la fiche ou de la table (D6). */
    base?: number;
    unites: number;
    stock: number;
    semaines: number;
    touteLAnnee: boolean;
    dime?: number;
    niveau: NiveauDeVie;
    auService: boolean;
}

interface Resultat extends Record<string, unknown> {
    des: number[];
    faces: number[];
    choix?: ChoixDuGain;
    saisie?: SaisieAffichee;
    /** Vieillissement : l'âge saisi quand la fiche ne le porte pas. */
    age?: number;
    famille?: SaisieDeLaFamille;
}
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function resumeDeLaPhase(e: AnneeEnCours): string {
    if (PHASES_DE_LA_REGION.includes(e.phase)) {
        const l = e.lignes[REGION];
        if (l?.statut === 'ignore') return e.phase === 'quete' ? 'Pas de quête héroïque' : 'Ignorée';
        if (e.phase === 'quete' && e.quete) return `Modificateur ${signe(e.quete.modificateur)}${e.quete.note ? ` — ${e.quete.note}` : ''}`;
        if (e.phase === 'recoltes' && e.recolte) return `${recolte(e.recolte).libelle}, revenus ${signe(e.revenusDesRecoltes ?? 0)} %`;
        return l?.ligne ?? '';
    }
    const v = Object.values(e.lignes);
    const c = v.filter(l => l.statut === 'confirme').length;
    const i = v.filter(l => l.statut === 'ignore').length;
    return [c ? pluriel(c, 'confirmée') : '', i ? pluriel(i, 'ignorée') : ''].filter(Boolean).join(', ') || '—';
}

export const VueDuTempsSacre: React.FC<{
    etat: TempsSacreDeLaCampagne;
    regle: RegleDeRuneQuest;
    aventuriers: AventurierDuTempsSacre[];
    ecrireLEtat: (etat: TempsSacreDeLaCampagne) => void;
    ecrireLaFiche: (id: string, maj: Record<string, unknown>) => void;
    consigner: (qui: string, ligne: string) => void;
    retour: () => void;
    de?: De;
}> = ({ etat, regle, aventuriers, ecrireLEtat, ecrireLaFiche, consigner, retour, de = f => DiceEngine.roll(f) }) => {
    const [dernier, setDernier] = useState<{ etat: TempsSacreDeLaCampagne; fiche?: { id: string; avant: Record<string, unknown> } } | null>(null);
    const [brouillons, setBrouillons] = useState<Record<string, Partial<SaisieAffichee>>>({});
    const [choixDuPou, setChoixDuPou] = useState<Record<string, ChoixDuGain>>({});
    const [annee, setAnnee] = useState(String(etat.annee ?? 1625));
    const [auguresChoisis, setAuguresChoisis] = useState<Augure>('ordinaires');
    const [precedentes, setPrecedentes] = useState<Recolte | ''>('');
    const [exclus, setExclus] = useState<string[]>([]);
    const [quete, setQuete] = useState<{ modificateur: string; note: string }>({ modificateur: '0', note: '' });
    const [bilansOuverts, setBilansOuverts] = useState(false);
    const [agesSaisis, setAgesSaisis] = useState<Record<string, number>>({});
    const [familles, setFamilles] = useState<Record<string, Partial<SaisieDeLaFamille>>>({});

    const enCours = etat.enCours;
    const saison = regle.saison ?? {};
    const aventurier = (id: string) => aventuriers.find(a => a.id === id);

    /** Un geste qui change l'état, et la fiche s'il l'écrit : « Annuler » le défait, un seul pas en arrière. */
    const geste = (suivant: TempsSacreDeLaCampagne, fiche?: { id: string; maj: Record<string, unknown> }) => {
        let avant: { id: string; avant: Record<string, unknown> } | undefined;
        if (fiche && Object.keys(fiche.maj).length) {
            const v = aventurier(fiche.id)?.valeurs ?? {};
            avant = { id: fiche.id, avant: Object.fromEntries(Object.keys(fiche.maj).map(k => [k, v[k]])) };
            ecrireLaFiche(fiche.id, fiche.maj);
        }
        setDernier({ etat, fiche: avant });
        ecrireLEtat(suivant);
    };
    const annuler = () => {
        if (!dernier) return;
        if (dernier.fiche) ecrireLaFiche(dernier.fiche.id, dernier.fiche.avant);
        ecrireLEtat(dernier.etat);
        setDernier(null);
    };

    // ——— Les revenus : ce que la meneuse saisit, proposé depuis la fiche et ce qu'on a retenu ———
    const saisieParDefaut = (a: AventurierDuTempsSacre): SaisieAffichee => {
        const r: RetenuDeLAventurier = etat.retenus[a.id] ?? {};
        const o = occupation(r.occupation ?? '') ?? occupationDeLaFiche(String(a.valeurs[saison.occupation ?? ''] ?? ''));
        const competence = r.competence && o?.competences.includes(r.competence) ? r.competence : o?.competences[0] ?? '';
        return {
            occupation: o?.cle, competence, baseLibelle: r.base, unites: r.carucates ?? (o?.cle === 'noble' ? 5 : 1), stock: r.stock ?? 0,
            semaines: 0, touteLAnnee: false, dime: r.dime, auService: r.auService ?? false,
            niveau: r.niveauDeVie ?? niveauDeVieDeLaFiche(String(a.valeurs[saison.niveauDeVie ?? ''] ?? '')) ?? 'libre',
        };
    };
    const baseProposee = (a: AventurierDuTempsSacre, s: SaisieAffichee) => {
        const o = occupation(s.occupation ?? '');
        const fiche = nombre(a.valeurs[saison.revenuDeBase ?? '']);
        const parLibelle = !o?.stock && fiche <= 0 ? o?.bases.find(b => b.libelle === s.baseLibelle)?.revenu : undefined;
        return parLibelle ?? revenuDeBaseDeLOccupation(o, fiche, s.competence, s.stock);
    };
    const saisieDuCalcul = (a: AventurierDuTempsSacre, s: SaisieAffichee): SaisieDesRevenus => {
        const o = occupation(s.occupation ?? '');
        const scores = Object.fromEntries(competencesDesTests(o, s.competence, s.unites)
            .map(c => [c, scoreDeLaCompetence(regle, a.sections, a.valeurs, c) ?? 0]));
        return { ...s, scores, base: s.base ?? baseProposee(a, s) };
    };

    // ——— Lancer, corriger un dé, confirmer ———
    // ——— La famille : ce que la meneuse saisit ———
    const familleParDefaut = (a: AventurierDuTempsSacre): SaisieDeLaFamille => {
        const r = etat.retenus[a.id];
        return {
            mariage: 'non', modRune: 0, anterieurs: (r?.enfants ?? []).filter(e => e === null).length,
            niveau: r?.niveauDeVie ?? niveauDeVieDeLaFiche(String(a.valeurs[saison.niveauDeVie ?? ''] ?? '')) ?? 'libre',
        };
    };
    const ageLu = (a: AventurierDuTempsSacre) => saison.age && String(a.valeurs[saison.age] ?? '').trim() !== '' ? nombre(a.valeurs[saison.age]) : undefined;

    const calcul = (a: AventurierDuTempsSacre, phase: PhaseDuTempsSacre, r: Partial<Resultat>, d: De): CalculDePhase => {
        switch (phase) {
            case 'veneration': return venerationDeLAventurier(regle, a.valeurs, d, r.choix ?? 'de');
            case 'vieillissement': return vieillissementDeLAventurier(regle, a.valeurs, d, ageLu(a) === undefined ? r.age : undefined);
            case 'famille': {
                const f = r.famille ?? familleParDefaut(a);
                return familleDeLAventurier(regle, a.valeurs, etat.retenus[a.id], enCours?.annee ?? 0,
                    { ...f, coutumes: scoreDeLaCompetence(regle, a.sections, a.valeurs, 'Coutumes') ?? 0 }, d);
            }
            default: return revenusDeLAventurier(regle, a.valeurs, saisieDuCalcul(a, r.saisie ?? saisieParDefaut(a)), enCours?.revenusDesRecoltes ?? 0, d);
        }
    };
    const parametresDe = (a: AventurierDuTempsSacre): Partial<Resultat> => {
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        switch (enCours?.phase) {
            case 'veneration': return { choix: r?.choix ?? choixDuPou[a.id] ?? 'de' };
            case 'vieillissement': { const age = r?.age ?? agesSaisis[a.id]; return age === undefined ? {} : { age }; }
            case 'famille': return { famille: r?.famille ?? { ...familleParDefaut(a), ...familles[a.id] } };
            default: return { saisie: r?.saisie ?? { ...saisieParDefaut(a), ...brouillons[a.id] } };
        }
    };
    /** Lance (ou relance sur des dés donnés) la ligne d'un aventurier ; rend l'état suivant. */
    const lancerSur = (e: TempsSacreDeLaCampagne, a: AventurierDuTempsSacre, p: Partial<Resultat>, des?: number[]) => {
        const r = enregistrer(des ? rejouer(des, de) : de);
        const c = calcul(a, e.enCours!.phase, p, r.de);
        return poserLeResultat(e, a.id, { ...p, des: r.tires, faces: r.faces }, `${a.nom} : ${c.ligne}`);
    };
    const aLancer = enCours ? lignesAFaire(etat).filter(id => id !== REGION && !enCours.lignes[id].resultat && aventurier(id)) : [];
    const lancerPourTous = () => geste(aLancer.reduce((e, id) => lancerSur(e, aventurier(id)!, parametresDe(aventurier(id)!)), etat));
    const changerUnDe = (a: AventurierDuTempsSacre, i: number, valeur: string) => {
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        if (!r) return;
        const n = Math.trunc(Number(valeur));
        if (!Number.isFinite(n) || n < 1 || n > r.faces[i]) return;
        ecrireLEtat(lancerSur(etat, a, r, r.des.map((x, j) => (j === i ? n : x))));
    };
    const changerLaSaisie = (a: AventurierDuTempsSacre, patch: Partial<SaisieAffichee>) => {
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        if (r) ecrireLEtat(lancerSur(etat, a, { saisie: { ...r.saisie!, ...patch } }, r.des));
        else setBrouillons(b => ({ ...b, [a.id]: { ...b[a.id], ...patch } }));
    };
    const changerLAge = (a: AventurierDuTempsSacre, valeur: string) => {
        const age = valeur === '' ? undefined : Math.max(0, Math.trunc(Number(valeur)) || 0);
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        if (r) ecrireLEtat(lancerSur(etat, a, age === undefined ? {} : { age }, r.des));
        else setAgesSaisis(x => { const { [a.id]: _, ...reste } = x; return age === undefined ? reste : { ...reste, [a.id]: age }; });
    };
    const changerLaFamille = (a: AventurierDuTempsSacre, patch: Partial<SaisieDeLaFamille>) => {
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        if (r) ecrireLEtat(lancerSur(etat, a, { famille: { ...r.famille!, ...patch } }, r.des));
        else setFamilles(f => ({ ...f, [a.id]: { ...f[a.id], ...patch } }));
    };
    const changerLeChoix = (a: AventurierDuTempsSacre, choix: ChoixDuGain) => {
        const r = enCours?.lignes[a.id]?.resultat as Resultat | undefined;
        if (r) ecrireLEtat(lancerSur(etat, a, { choix }, r.des));
        else setChoixDuPou(c => ({ ...c, [a.id]: choix }));
    };
    const confirmer = (a: AventurierDuTempsSacre) => {
        const l = enCours?.lignes[a.id];
        const r = l?.resultat as Resultat | undefined;
        if (!enCours || !r) return;
        const c = calcul(a, enCours.phase, r, rejouer(r.des, de));
        const ligne = `${a.nom} : ${c.ligne}`;
        let suivant = confirmerLaLigne(etat, a.id, ligne);
        if (enCours.phase === 'revenus' && r.saisie) {
            const s = r.saisie;
            const o = occupation(s.occupation ?? '');
            const garde: Partial<RetenuDeLAventurier> = {
                occupation: s.occupation, competence: s.competence, base: s.baseLibelle, niveauDeVie: s.niveau, auService: s.auService,
                ...(o?.parUnite ? { carucates: s.unites } : {}), ...(o?.stock ? { stock: s.stock } : {}), ...(s.dime !== undefined ? { dime: s.dime } : {}),
            };
            suivant = retenir(suivant, a.id, Object.fromEntries(Object.entries(garde).filter(([, v]) => v !== undefined)));
        }
        // La famille ne touche pas la fiche (Q3) : les enfants nés et morts se retiennent sur la campagne (D5).
        if (enCours.phase === 'famille') suivant = retenir(suivant, a.id, { enfants: (c as CalculDeLaFamille).enfants });
        geste(suivant, { id: a.id, maj: c.maj });
        consigner(a.nom, c.ligne);
    };
    const ignorer = (cle: string) => geste(ignorerLaLigne(etat, cle));

    // ——— La région : quête héroïque et récoltes ———
    const modificateurs = modificateursDeRecolte({ augures: etat.augures, raids: enCours?.raids, precedentes: etat.recoltesPrecedentes, quete: enCours?.quete?.modificateur });
    const confirmerLaQuete = () => {
        const modificateur = Math.trunc(Number(quete.modificateur)) || 0;
        const note = quete.note.trim();
        const ligne = `Quête héroïque : ${signe(modificateur)} aux récoltes${note ? ` — ${note}` : ''} (p. 421).`;
        geste(confirmerLaLigne(noterLAnnee(etat, { quete: { modificateur, ...(note ? { note } : {}) } }), REGION, ligne));
        consigner('Région', ligne);
    };
    const resultatDesRecoltes = enCours?.phase === 'recoltes' ? enCours.lignes[REGION]?.resultat as { d100: number } | undefined : undefined;
    const lancerLesRecoltes = (d100 = de(100), e = etat) => {
        const total = modificateursDeRecolte({ augures: e.augures, raids: e.enCours?.raids, precedentes: e.recoltesPrecedentes, quete: e.enCours?.quete?.modificateur }).total;
        return poserLeResultat(e, REGION, { d100 }, bilanDesRecoltes(d100, total).ligne);
    };
    const basculerLeRaid = (raid: Raid) => {
        const raids = enCours?.raids?.includes(raid) ? enCours.raids.filter(r => r !== raid) : [...enCours?.raids ?? [], raid];
        const e = noterLAnnee(etat, { raids });
        ecrireLEtat(resultatDesRecoltes ? lancerLesRecoltes(resultatDesRecoltes.d100, e) : e);
    };
    const confirmerLesRecoltes = () => {
        if (!resultatDesRecoltes) return;
        const b = bilanDesRecoltes(resultatDesRecoltes.d100, modificateurs.total);
        geste(confirmerLaLigne(noterLAnnee(etat, { recolte: b.recolte, revenusDesRecoltes: b.revenus }), REGION, b.ligne));
        consigner('Région', b.ligne);
    };

    // ——— Les augures de l'an prochain, et la clôture (C25, C26) ———
    const resultatDesAugures = enCours?.phase === 'augures' ? enCours.lignes[REGION]?.resultat as { cle: Augure; d100?: number } | undefined : undefined;
    const augureChoisi: Augure = resultatDesAugures?.cle ?? 'ordinaires';
    const ligneDesAugures = (cle: Augure, d100?: number) =>
        `Augures de l'an prochain : ${d100 !== undefined ? `${d100}, ` : ''}${augure(cle).libelle.toLowerCase()} (récoltes ${signe(augure(cle).recolte)}) (p. 421, 427).`;
    const choisirLesAugures = (cle: Augure, d100?: number) => poserLeResultat(etat, REGION, { cle, ...(d100 !== undefined ? { d100 } : {}) }, ligneDesAugures(cle, d100));
    const confirmerLesAugures = () => {
        const ligne = ligneDesAugures(augureChoisi, resultatDesAugures?.d100);
        geste(confirmerLaLigne(noterLAnnee(etat, { auguresSuivants: augureChoisi }), REGION, ligne));
        consigner('Région', ligne);
    };
    const clore = () => {
        if (!enCours) return;
        const suivant = cloreLAnnee(etat);
        if (suivant === etat) return;
        geste(suivant);
        setAnnee(String(enCours.annee + 1));
        const recoltes = enCours.recolte ? `récoltes ${recolte(enCours.recolte).libelle.toLowerCase()}` : 'récoltes non tirées';
        const augures = enCours.auguresSuivants ? `augures de l'an prochain ${augure(enCours.auguresSuivants).libelle.toLowerCase()}` : 'augures inchangés';
        consigner('Région', `Temps sacré de l'an ${enCours.annee} clos : ${recoltes}, ${augures} ; ${pluriel(enCours.bilan.length, 'ligne')} au bilan.`);
    };

    // ——— L'ouverture de l'année ———
    const ouvrir = () => {
        const n = Math.trunc(Number(annee));
        if (!Number.isFinite(n)) return;
        const prepare: TempsSacreDeLaCampagne = {
            ...etat,
            augures: etat.augures ?? auguresChoisis,
            ...(etat.recoltesPrecedentes || !precedentes ? {} : { recoltesPrecedentes: precedentes }),
        };
        geste(ouvrirLAnnee(prepare, n, aventuriers.filter(a => !exclus.includes(a.id)).map(a => a.id)));
    };

    // ——— Le rendu ———
    const entete = (
        <div className="flex flex-wrap items-center gap-4 px-8 py-4 border-b border-app-border/50 bg-app-surface/60 flex-shrink-0">
            <button type="button" onClick={retour}
                className="flex items-center gap-2 px-3 py-1.5 bg-app-surface border border-app-border text-app-text/50 hover:text-accent hover:border-accent/50 rounded-xl font-bold text-sm uppercase tracking-widest">
                <ArrowLeft size={14} /> Cockpit
            </button>
            <Sun size={18} className="text-accent" />
            <h2 className="text-lg font-black uppercase tracking-widest" data-titre-temps-sacre>
                {enCours ? `Temps sacré de l'an ${enCours.annee}` : 'Temps sacré'}
            </h2>
            <span className="ml-auto flex flex-wrap gap-2 text-ui-10">
                {etat.augures && <span className="rounded-full border border-app-border/40 px-2 py-0.5" data-pastille="augures">Augures : {augure(etat.augures).libelle}</span>}
                {etat.recoltesPrecedentes && <span className="rounded-full border border-app-border/40 px-2 py-0.5" data-pastille="precedentes">Récoltes précédentes : {recolte(etat.recoltesPrecedentes).libelle}</span>}
            </span>
        </div>
    );

    const colonne = (
        <aside className="w-72 shrink-0 border-r border-app-border/40 overflow-y-auto p-4 flex flex-col gap-1">
            {PHASES_DU_TEMPS_SACRE.map((p, i) => {
                const rang = enCours ? PHASES_DU_TEMPS_SACRE.indexOf(enCours.phase) : -1;
                const statut = !enCours ? 'a-venir' : i < rang ? 'faite' : i === rang ? 'en-cours' : 'a-venir';
                return (
                    <div key={p} data-phase={p} data-statut={statut}
                        className={`rounded-lg px-3 py-2 ${statut === 'en-cours' ? 'bg-accent/15 border border-accent/40' : 'border border-transparent'}`}>
                        <div className={`text-ui-10 font-black uppercase tracking-widest ${statut === 'a-venir' ? 'text-app-text/40' : ''}`}>
                            {statut === 'faite' ? '✓ ' : `${i + 1}. `}{LIBELLES_DES_PHASES[p]}
                        </div>
                        {statut === 'faite' && <div className="text-ui-10 text-app-text/60">{enCours?.resumes[p] ?? '—'}</div>}
                    </div>
                );
            })}
            <div className="mt-auto pt-4 border-t border-app-border/30">
                <button type="button" className={BOUTON_RQ} disabled={!etat.bilans.length} onClick={() => setBilansOuverts(o => !o)}>
                    Bilans des années passées ({etat.bilans.length})
                </button>
                {bilansOuverts && etat.bilans.map(b => (
                    <details key={b.annee} className="mt-2 text-ui-10" data-bilan={b.annee}>
                        <summary className="font-bold">An {b.annee}{b.recolte ? ` — récoltes ${recolte(b.recolte).libelle.toLowerCase()}` : ''}</summary>
                        <ul className="list-disc pl-4">{b.lignes.map((l, i) => <li key={i}>{l}</li>)}</ul>
                    </details>
                ))}
            </div>
        </aside>
    );

    const desDe = (a: AventurierDuTempsSacre, r: Resultat) => (
        <span className="flex flex-wrap items-center gap-1">
            {r.des.map((d, i) => (
                <input key={i} type="number" min={1} max={r.faces[i]} value={d} className={`${CHAMP_RQ} w-14`}
                    aria-label={`${a.nom} — dé ${i + 1} (D${r.faces[i]})`} title={`D${r.faces[i]}`}
                    onChange={ev => changerUnDe(a, i, ev.target.value)} />
            ))}
        </span>
    );

    const ligneDeLAventurier = (id: string, l: LigneDePhase) => {
        const a = aventurier(id);
        if (!a) return (
            <div key={id} className="border-t border-app-border/20 py-2 flex items-center gap-2" data-ligne-temps-sacre={id}>
                <span className="text-app-text/50 italic">Personnage introuvable.</span>
                {l.statut === 'a-faire' && <button type="button" className={BOUTON_RQ} onClick={() => ignorer(id)}>Ignorer</button>}
            </div>
        );
        const r = l.resultat as Resultat | undefined;
        const fait = l.statut !== 'a-faire';
        const phase = enCours!.phase;
        const p = parametresDe(a);
        const actions = !fait && (
            <span className="ml-auto flex items-center gap-1">
                {r && desDe(a, r)}
                <button type="button" className={BOUTON_RQ} aria-label={`Lancer — ${a.nom}`} onClick={() => geste(lancerSur(etat, a, p))}>{r ? 'Relancer' : 'Lancer'}</button>
                <button type="button" className={BOUTON_PRINCIPAL_RQ} aria-label={`Confirmer — ${a.nom}`} disabled={!r} onClick={() => confirmer(a)}>Confirmer</button>
                <button type="button" className={BOUTON_RQ} aria-label={`Ignorer — ${a.nom}`} onClick={() => ignorer(id)}>Ignorer</button>
            </span>
        );
        const issue = (l.ligne || fait) && (
            <p className={`text-ui-10 ${l.statut === 'ignore' ? 'text-app-text/40 italic' : fait ? 'text-etat-succes' : 'text-app-text/80'}`} data-issue>
                {l.statut === 'ignore' ? 'Ignorée.' : l.ligne}
            </p>
        );
        if (phase === 'veneration') {
            const cultes = (regle.magie?.cultes ?? []).map(c => String(a.valeurs[c.nom] ?? '').trim()).filter(Boolean);
            return (
                <div key={id} className="border-t border-app-border/20 py-2 flex flex-col gap-1" data-ligne-temps-sacre={id}>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{a.nom}</span>
                        <span className="text-ui-10 text-app-text/60">{cultes.join(', ') || 'aucun culte'}</span>
                        {!fait && (
                            <label className="flex items-center gap-1 text-ui-10">
                                <span className={ETIQUETTE_RQ}>Gain de POU</span>
                                <select className={CHAMP_RQ} aria-label={`Gain de POU — ${a.nom}`} value={p.choix} onChange={ev => changerLeChoix(a, ev.target.value as ChoixDuGain)}>
                                    <option value="de">1D3−1</option><option value="fixe">+1 annoncé</option>
                                </select>
                            </label>
                        )}
                        {actions}
                    </div>
                    {issue}
                </div>
            );
        }
        if (phase === 'revenus') {
            const s = p.saisie!;
            const o = occupation(s.occupation ?? '');
            const champ = (libelle: string, el: React.ReactNode) => (
                <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>{libelle}</span>{el}</label>
            );
            const num = (libelle: string, valeur: number | undefined, patch: (n: number | undefined) => Partial<SaisieAffichee>, largeur = 'w-16', placeholder?: string) => champ(libelle,
                <input type="number" className={`${CHAMP_RQ} ${largeur}`} aria-label={`${libelle} — ${a.nom}`} value={valeur ?? ''} placeholder={placeholder} disabled={fait}
                    onChange={ev => changerLaSaisie(a, patch(ev.target.value === '' ? undefined : Math.max(0, Math.trunc(Number(ev.target.value)) || 0)))} />);
            return (
                <div key={id} className="border-t border-app-border/20 py-2 flex flex-col gap-1" data-ligne-temps-sacre={id}>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold w-28 truncate">{a.nom}</span>
                        {champ('Occupation', (
                            <select className={CHAMP_RQ} aria-label={`Occupation — ${a.nom}`} value={s.occupation ?? ''} disabled={fait}
                                onChange={ev => { const n = occupation(ev.target.value); changerLaSaisie(a, { occupation: n?.cle, competence: n?.competences[0] ?? '', baseLibelle: undefined, base: undefined, unites: n?.cle === 'noble' ? 5 : 1 }); }}>
                                <option value="">—</option>
                                {OCCUPATIONS.map(x => <option key={x.cle} value={x.cle}>{x.libelle}</option>)}
                            </select>
                        ))}
                        {o && o.bases.length > 1 && !o.bases.some(b => b.competence) && champ('Spécialité', (
                            <select className={CHAMP_RQ} aria-label={`Spécialité — ${a.nom}`} value={s.baseLibelle ?? o.bases[0].libelle} disabled={fait}
                                onChange={ev => changerLaSaisie(a, { baseLibelle: ev.target.value, base: undefined })}>
                                {o.bases.map(b => <option key={b.libelle} value={b.libelle}>{b.libelle} ({b.revenu} L)</option>)}
                            </select>
                        ))}
                        {o && o.competences.length > 0 && !o.premiere && champ('Compétence', (
                            <select className={CHAMP_RQ} aria-label={`Compétence — ${a.nom}`} value={s.competence} disabled={fait}
                                onChange={ev => changerLaSaisie(a, { competence: ev.target.value, base: undefined })}>
                                {o.competences.map(c => <option key={c} value={c}>{c} ({scoreDeLaCompetence(regle, a.sections, a.valeurs, c) ?? 0} %)</option>)}
                            </select>
                        ))}
                        {o?.parUnite && num(o.parUnite === 'carucate' ? 'Carucates' : 'Ateliers', s.unites, n => ({ unites: Math.max(1, n ?? 1) }), 'w-12')}
                        {o?.stock && num('Stock', s.stock, n => ({ stock: n ?? 0, base: undefined }), 'w-20')}
                        {o && !o.sansRevenu && num('Base', s.base, n => ({ base: n }), 'w-16', String(baseProposee(a, s)))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-[7.5rem]">
                        {num('Absence (semaines)', s.semaines, n => ({ semaines: n ?? 0 }), 'w-12')}
                        <label className="flex items-center gap-1 text-ui-10">
                            <input type="checkbox" checked={s.touteLAnnee} disabled={fait} aria-label={`Absent toute l'année — ${a.nom}`} onChange={ev => changerLaSaisie(a, { touteLAnnee: ev.target.checked })} />
                            toute l'année
                        </label>
                        {num('Dîme', s.dime, n => ({ dime: n }), 'w-14', o?.dime ? `${o.dime} %` : '0')}
                        {champ('Niveau de vie', (
                            <select className={CHAMP_RQ} aria-label={`Niveau de vie — ${a.nom}`} value={s.niveau} disabled={fait}
                                onChange={ev => changerLaSaisie(a, { niveau: ev.target.value as NiveauDeVie })}>
                                {(Object.keys(NIVEAUX_DE_VIE) as NiveauDeVie[]).map(n => <option key={n} value={n}>{NIVEAUX_DE_VIE[n].libelle} ({NIVEAUX_DE_VIE[n].cout} L)</option>)}
                            </select>
                        ))}
                        {o?.peutServir && (
                            <label className="flex items-center gap-1 text-ui-10">
                                <input type="checkbox" checked={s.auService} disabled={fait} aria-label={`Au service d'un maître — ${a.nom}`} onChange={ev => changerLaSaisie(a, { auService: ev.target.checked })} />
                                au service d'un maître
                            </label>
                        )}
                        {actions}
                    </div>
                    {issue}
                </div>
            );
        }
        if (phase === 'vieillissement') {
            const lu = ageLu(a);
            return (
                <div key={id} className="border-t border-app-border/20 py-2 flex flex-col gap-1" data-ligne-temps-sacre={id}>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold w-28 truncate">{a.nom}</span>
                        {lu !== undefined
                            ? <span className="text-ui-10 text-app-text/60">{lu} ans{lu + 1 >= 40 ? ' — les dés du vieillissement' : ''}</span>
                            : (
                                <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Âge</span>
                                    <input type="number" className={`${CHAMP_RQ} w-14`} aria-label={`Âge — ${a.nom}`} disabled={fait} value={p.age ?? ''}
                                        onChange={ev => changerLAge(a, ev.target.value)} />
                                </label>
                            )}
                        {actions}
                    </div>
                    {issue}
                </div>
            );
        }
        if (phase === 'famille') {
            const f = p.famille!;
            const enfants = enfantsDeMoinsDe15(etat.retenus[a.id], enCours!.annee).filter(e => e.ne !== null).length;
            return (
                <div key={id} className="border-t border-app-border/20 py-2 flex flex-col gap-1" data-ligne-temps-sacre={id}>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold w-28 truncate">{a.nom}</span>
                        <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Mariage</span>
                            <select className={CHAMP_RQ} aria-label={`Mariage — ${a.nom}`} value={f.mariage} disabled={fait}
                                onChange={ev => changerLaFamille(a, { mariage: ev.target.value as SaisieDeLaFamille['mariage'] })}>
                                <option value="non">non demandé</option><option value="cha">sur CHA×5</option><option value="coutumes">sur Coutumes</option>
                            </select>
                        </label>
                        <label className="flex items-center gap-1 text-ui-10">
                            <input type="checkbox" aria-label={`Naissances — ${a.nom}`} disabled={fait} checked={f.naissances !== false}
                                onChange={ev => changerLaFamille(a, { naissances: ev.target.checked })} />
                            naissances
                        </label>
                        <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Niveau de vie</span>
                            <select className={CHAMP_RQ} aria-label={`Niveau de vie de la famille — ${a.nom}`} value={f.niveau} disabled={fait}
                                onChange={ev => changerLaFamille(a, { niveau: ev.target.value as NiveauDeVie })}>
                                {(Object.keys(NIVEAUX_DE_VIE) as NiveauDeVie[]).map(n => <option key={n} value={n}>{NIVEAUX_DE_VIE[n].libelle}</option>)}
                            </select>
                        </label>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-[7.5rem]">
                        <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Rune (Fertilité, Mort)</span>
                            <input type="number" className={`${CHAMP_RQ} w-14`} aria-label={`Modificateur de Rune — ${a.nom}`} disabled={fait} value={f.modRune}
                                onChange={ev => changerLaFamille(a, { modRune: Math.trunc(Number(ev.target.value)) || 0 })} />
                        </label>
                        <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Enfants d'avant (−15 ans)</span>
                            <input type="number" min={0} className={`${CHAMP_RQ} w-12`} aria-label={`Enfants d'avant — ${a.nom}`} disabled={fait} value={f.anterieurs}
                                onChange={ev => changerLaFamille(a, { anterieurs: Math.max(0, Math.trunc(Number(ev.target.value)) || 0) })} />
                        </label>
                        {enfants > 0 && <span className="text-ui-10 text-app-text/60">{pluriel(enfants, 'enfant')} né{enfants > 1 ? 's' : ''} par l'écran</span>}
                        {actions}
                    </div>
                    {issue}
                </div>
            );
        }
        return null;
    };

    const panneauDeLaRegion = (e: AnneeEnCours) => {
        const l = e.lignes[REGION];
        const fait = l?.statut !== 'a-faire';
        if (e.phase === 'quete') return (
            <div className="flex flex-col gap-2" data-ligne-temps-sacre={REGION}>
                <p className="text-ui-10 text-app-text/60">Une quête héroïque menée cette année change les récoltes : la meneuse en fixe le modificateur (p. 421).</p>
                {fait ? <p className="text-ui-10" data-issue>{l?.statut === 'ignore' ? 'Pas de quête héroïque.' : l?.ligne}</p> : (
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="flex items-center gap-1 text-ui-10"><span className={ETIQUETTE_RQ}>Modificateur</span>
                            <input type="number" className={`${CHAMP_RQ} w-16`} aria-label="Modificateur de la quête héroïque" value={quete.modificateur} onChange={ev => setQuete(q => ({ ...q, modificateur: ev.target.value }))} />
                        </label>
                        <label className="flex items-center gap-1 text-ui-10 flex-1"><span className={ETIQUETTE_RQ}>Note</span>
                            <input type="text" className={`${CHAMP_RQ} flex-1`} aria-label="Note de la quête héroïque" value={quete.note} onChange={ev => setQuete(q => ({ ...q, note: ev.target.value }))} />
                        </label>
                        <button type="button" className={BOUTON_PRINCIPAL_RQ} onClick={confirmerLaQuete}>Confirmer</button>
                        <button type="button" className={BOUTON_RQ} onClick={() => ignorer(REGION)}>Pas de quête</button>
                    </div>
                )}
            </div>
        );
        if (e.phase === 'recoltes') return (
            <div className="flex flex-col gap-2" data-ligne-temps-sacre={REGION}>
                <div className="flex flex-wrap gap-3">
                    {(Object.keys(RAIDS) as Raid[]).map(r => (
                        <label key={r} className="flex items-center gap-1 text-ui-10">
                            <input type="checkbox" disabled={fait} checked={!!e.raids?.includes(r)} onChange={() => basculerLeRaid(r)} />
                            {RAIDS[r].libelle} ({signe(RAIDS[r].recolte)})
                        </label>
                    ))}
                </div>
                <ul className="text-ui-10 text-app-text/70" data-modificateurs-recoltes>
                    {modificateurs.lignes.map((m, i) => <li key={i}>{m.libelle} : {signe(m.valeur)}</li>)}
                    <li className="font-bold">Total : {signe(modificateurs.total)}</li>
                </ul>
                {fait ? <p className="text-ui-10" data-issue>{l?.statut === 'ignore' ? 'Ignorée.' : l?.ligne}</p> : (
                    <div className="flex flex-wrap items-center gap-2">
                        {resultatDesRecoltes && (
                            <input type="number" min={1} max={100} className={`${CHAMP_RQ} w-16`} aria-label="Dé des récoltes (D100)" value={resultatDesRecoltes.d100}
                                onChange={ev => { const n = Math.trunc(Number(ev.target.value)); if (n >= 1 && n <= 100) ecrireLEtat(lancerLesRecoltes(n)); }} />
                        )}
                        <button type="button" className={BOUTON_RQ} onClick={() => geste(lancerLesRecoltes())}>{resultatDesRecoltes ? 'Relancer' : 'Lancer les récoltes'}</button>
                        <button type="button" className={BOUTON_PRINCIPAL_RQ} disabled={!resultatDesRecoltes} onClick={confirmerLesRecoltes}>Confirmer</button>
                        <button type="button" className={BOUTON_RQ} onClick={() => ignorer(REGION)}>Ignorer</button>
                        {l?.ligne && <p className="w-full text-ui-10" data-issue>{l.ligne}</p>}
                    </div>
                )}
            </div>
        );
        return (
            <div className="flex flex-col gap-3" data-ligne-temps-sacre={REGION}>
                <p className="text-ui-10 text-app-text/60">Les augures de l'an prochain : ils changeront les récoltes de l'année suivante (p. 421, 427).</p>
                {fait ? <p className="text-ui-10" data-issue>{l?.ligne}</p> : (
                    <div className="flex flex-wrap items-center gap-2">
                        <select className={CHAMP_RQ} aria-label="Augures de l'an prochain" value={augureChoisi} onChange={ev => ecrireLEtat(choisirLesAugures(ev.target.value as Augure))}>
                            {AUGURES.map(x => <option key={x.cle} value={x.cle}>{x.libelle} ({signe(x.recolte)})</option>)}
                        </select>
                        <button type="button" className={BOUTON_RQ} onClick={() => { const d = de(100); geste(choisirLesAugures(tirerLAugure(d), d)); }}>Tirer les augures</button>
                        {resultatDesAugures?.d100 !== undefined && <span className="text-ui-10 font-mono" data-de-des-augures>D100 : {resultatDesAugures.d100}</span>}
                        <button type="button" className={BOUTON_PRINCIPAL_RQ} onClick={confirmerLesAugures}>Confirmer</button>
                    </div>
                )}
                <section className="rounded-lg border border-app-border/40 p-3" data-bilan-de-l-annee>
                    <h4 className={ETIQUETTE_RQ}>Bilan de l'an {e.annee} ({pluriel(e.bilan.length, 'ligne')})</h4>
                    <ul className="mt-1 list-disc pl-4 text-ui-10 flex flex-col gap-0.5">{e.bilan.map((x, i) => <li key={i}>{x}</li>)}</ul>
                </section>
            </div>
        );
    };

    const ouverture = (
        <div className="flex flex-col gap-3 max-w-2xl" data-ouverture-temps-sacre>
            <p className="text-sm text-app-text/70">Le Temps sacré clôt l'année : les sept phases, dans l'ordre, pour chaque aventurier de la campagne (p. 420-427).</p>
            <label className="flex items-center gap-2"><span className={ETIQUETTE_RQ}>Année</span>
                <input type="number" className={`${CHAMP_RQ} w-24`} aria-label="Année du Temps sacré" value={annee} onChange={ev => setAnnee(ev.target.value)} />
            </label>
            {!etat.augures && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className={ETIQUETTE_RQ}>Augures de l'année (première année)</span>
                    <select className={CHAMP_RQ} aria-label="Augures de l'année" value={auguresChoisis} onChange={ev => setAuguresChoisis(ev.target.value as Augure)}>
                        {AUGURES.map(x => <option key={x.cle} value={x.cle}>{x.libelle} ({signe(x.recolte)})</option>)}
                    </select>
                    <button type="button" className={BOUTON_RQ} onClick={() => setAuguresChoisis(tirerLAugure(de(100)))}>Tirer les augures</button>
                </div>
            )}
            {!etat.recoltesPrecedentes && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className={ETIQUETTE_RQ}>Récoltes de l'an passé</span>
                    <select className={CHAMP_RQ} aria-label="Récoltes de l'an passé" value={precedentes} onChange={ev => setPrecedentes(ev.target.value as Recolte | '')}>
                        <option value="">Inconnues (0)</option>
                        {RECOLTES.map(x => <option key={x.cle} value={x.cle}>{x.libelle} ({signe(x.suivante)})</option>)}
                    </select>
                </div>
            )}
            <div className="flex flex-col gap-1">
                <span className={ETIQUETTE_RQ}>Aventuriers</span>
                {aventuriers.length === 0 && <p className="text-ui-10 italic text-app-text/50">Aucun personnage dans cette campagne.</p>}
                {aventuriers.map(a => (
                    <label key={a.id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={!exclus.includes(a.id)} onChange={ev => setExclus(x => (ev.target.checked ? x.filter(i => i !== a.id) : [...x, a.id]))} />
                        {a.nom}
                    </label>
                ))}
            </div>
            <div><button type="button" className={BOUTON_PRINCIPAL_RQ} disabled={!aventuriers.some(a => !exclus.includes(a.id))} onClick={ouvrir}>
                Ouvrir l'an {annee}
            </button></div>
        </div>
    );

    const resteAFaire = enCours ? lignesAFaire(etat).length : 0;
    const suivante = enCours ? PHASES_DU_TEMPS_SACRE[PHASES_DU_TEMPS_SACRE.indexOf(enCours.phase) + 1] : undefined;
    const parAventurier = enCours && !PHASES_DE_LA_REGION.includes(enCours.phase);

    return (
        <div className="flex-1 h-full bg-app-bg/60 flex flex-col overflow-hidden text-sm" data-vue-temps-sacre>
            {entete}
            <div className="flex-1 flex overflow-hidden">
                {colonne}
                <main className="flex-1 overflow-y-auto p-6 flex flex-col gap-3">
                    {!enCours ? ouverture : <>
                        <div className="flex items-center gap-3">
                            <h3 className="text-base font-black uppercase tracking-widest" data-phase-en-cours={enCours.phase}>{LIBELLES_DES_PHASES[enCours.phase]}</h3>
                            {enCours.phase === 'revenus' && <span className="text-ui-10 text-app-text/60">Récoltes : revenus {signe(enCours.revenusDesRecoltes ?? 0)} % (sauf conducteur de char, scribe, guerrier)</span>}
                            {parAventurier && (
                                <button type="button" className={`${BOUTON_RQ} ml-auto`} disabled={!aLancer.length} onClick={lancerPourTous}>Lancer pour tous ({aLancer.length})</button>
                            )}
                        </div>
                        {parAventurier
                            ? Object.entries(enCours.lignes).map(([id, l]) => ligneDeLAventurier(id, l))
                            : panneauDeLaRegion(enCours)}
                    </>}
                </main>
            </div>
            {enCours && (
                <footer className="flex items-center gap-3 px-6 py-3 border-t border-app-border/50 bg-app-surface/60 flex-shrink-0">
                    <button type="button" className={BOUTON_RQ} disabled={!dernier} onClick={annuler}>Annuler le dernier geste</button>
                    <span className="text-ui-10 text-app-text/60" data-reste>{resteAFaire ? `${pluriel(resteAFaire, 'ligne')} à confirmer` : 'Phase terminée'}</span>
                    {!suivante && (
                        <button type="button" className={`${BOUTON_PRINCIPAL_RQ} ml-auto`} disabled={!phaseTerminee(etat)} onClick={clore}>
                            Clore l'année {enCours.annee}
                        </button>
                    )}
                    {suivante && (
                        <button type="button" className={`${BOUTON_PRINCIPAL_RQ} ml-auto`} disabled={!phaseTerminee(etat)}
                            onClick={() => geste(phaseSuivante(etat, resumeDeLaPhase(enCours)))}>
                            Phase suivante : {LIBELLES_DES_PHASES[suivante]}
                        </button>
                    )}
                </footer>
            )}
        </div>
    );
};

/** La vue branchée sur la campagne active : son état, ses personnages, leurs fiches, le journal. */
const TempsSacreRuneQuest: React.FC = () => {
    const { campaigns, activeCampaignId, customGameDrivers, customSheetTemplates, players, updateCampaign, updateCharacter, setCurrentView } = useSessionOSStore();
    const campagne = campaigns.find(c => c.id === activeCampaignId);
    const pilote = tousLesPilotes(customGameDrivers).find(d => d.id === campagne?.system);
    const regle = pilote?.jet?.runequest;
    const retour = () => setCurrentView('cockpit');

    if (!campagne || !regle?.saison) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center gap-4 text-app-text/50">
                <p className="text-sm italic">Le jeu de cette campagne n'a pas de Temps sacré (pilote RuneQuest 2.6.0 et au-delà).</p>
                <button type="button" onClick={retour} className={BOUTON_RQ}>Cockpit</button>
            </div>
        );
    }

    const gabarits = [...DEFAULT_SHEET_TEMPLATES, ...customSheetTemplates];
    const personnages = players.flatMap(p => p.characters.filter(c => c.campaignId === campagne.id).map(c => ({ joueur: p.id, c })));
    const aventuriers: AventurierDuTempsSacre[] = personnages.map(({ c }) => ({
        id: c.id, nom: c.name, valeurs: (c.sheetData ?? {}) as Record<string, unknown>, sections: resolveSheetTemplate(c, campaigns, gabarits).sections,
    }));
    const ecrireLaFiche = (id: string, maj: Record<string, unknown>) => {
        const p = personnages.find(x => x.c.id === id);
        if (!p) return;
        avecOrigine('jet', () => updateCharacter(p.joueur, id, { sheetData: { ...p.c.sheetData, ...maj } }));
    };

    return (
        <VueDuTempsSacre
            key={campagne.id}
            etat={lireLeTempsSacre(campagne.tempsSacreRuneQuest)}
            regle={regle}
            aventuriers={aventuriers}
            ecrireLEtat={e => updateCampaign(campagne.id, { tempsSacreRuneQuest: e })}
            ecrireLaFiche={ecrireLaFiche}
            consigner={(qui, ligne) => consignerLeJet({ titre: `Temps sacré — ${qui}`, totalDisplay: ligne })}
            retour={retour}
        />
    );
};

export default TempsSacreRuneQuest;
