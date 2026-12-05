import { describe, it, expect } from 'vitest';
import {
    cloreLAnnee, confirmerLaLigne, enfantsDeMoinsDe15, fixerLesEnfantsAnterieurs, ignorerLaLigne, lignesAFaire, lireLeTempsSacre,
    naitre, noterLAnnee, ouvrirLAnnee, phaseSuivante, phaseTerminee, poserLeResultat, REGION, retenir, retirerLEnfant,
    type TempsSacreDeLaCampagne,
} from './tempsSacreDeLaCampagne';

/**
 * **Le Temps sacré gardé avec la campagne** — registre § 320, lot 2, T9 (05/12/2026) : les sept phases
 * dans l'ordre (C16), le bilan de l'année (C26), ce qu'on retient (C27), la reprise après un
 * redémarrage (C16, C28).
 */

const GROUPE = ['vasana', 'harmast'];
const ouvert = () => ouvrirLAnnee(lireLeTempsSacre(undefined), 1625, GROUPE);

/** Confirme toutes les lignes de la phase en cours, puis passe à la suivante. */
const finirLaPhase = (e: TempsSacreDeLaCampagne, resume?: string) =>
    phaseSuivante(lignesAFaire(e).reduce((s, c) => confirmerLaLigne(s, c, `${s.enCours!.phase} ${c}`), e), resume);

describe('lire l’état de la campagne', () => {
    it('une campagne sans Temps sacré, ou abîmée, repart d’un état vide', () => {
        expect(lireLeTempsSacre(undefined)).toEqual({ version: 1, retenus: {}, bilans: [] });
        expect(lireLeTempsSacre({ retenus: 3, bilans: 'x', enCours: { annee: 1625, phase: 'inconnue' } }))
            .toMatchObject({ retenus: {}, bilans: [], enCours: undefined });
    });
    it('l’état écrit, relu après un passage en JSON, est le même (redémarrage, export)', () => {
        const e = poserLeResultat(ouvert(), 'vasana', { d100: 42 }, 'Vasana : Vénération réussie');
        expect(lireLeTempsSacre(JSON.parse(JSON.stringify(e)))).toEqual(e);
    });
});

describe('les phases dans l’ordre (C16)', () => {
    it('l’année s’ouvre sur la Vénération, une ligne par aventurier ; une année ouverte ne se rouvre pas', () => {
        const e = ouvert();
        expect(e.enCours).toMatchObject({ annee: 1625, phase: 'veneration', aventuriers: GROUPE });
        expect(Object.keys(e.enCours!.lignes)).toEqual(GROUPE);
        expect(ouvrirLAnnee(e, 1700, ['autre'])).toBe(e);
    });
    it('on ne quitte pas une phase tant qu’une ligne reste à faire', () => {
        let e = confirmerLaLigne(ouvert(), 'vasana', 'Vasana : tous les PR');
        expect(phaseTerminee(e)).toBe(false);
        expect(phaseSuivante(e)).toBe(e);
        e = ignorerLaLigne(e, 'harmast');
        expect(phaseTerminee(e)).toBe(true);
        expect(phaseSuivante(e, 'PR regagnés').enCours).toMatchObject({ phase: 'quete', lignes: { [REGION]: { statut: 'a-faire' } }, resumes: { veneration: 'PR regagnés' } });
    });
    it('un résultat tiré reste en attente de « Confirmer », et sa phrase entre au bilan à la confirmation', () => {
        let e = poserLeResultat(ouvert(), 'vasana', { pr: 3 }, 'Vasana : 2D6 = 7');
        expect(e.enCours!.lignes.vasana).toEqual({ statut: 'a-faire', resultat: { pr: 3 }, ligne: 'Vasana : 2D6 = 7' });
        expect(e.enCours!.bilan).toEqual([]);
        e = confirmerLaLigne(e, 'vasana');
        expect(e.enCours!.lignes.vasana.statut).toBe('confirme');
        expect(e.enCours!.bilan).toEqual(['Vasana : 2D6 = 7']);
        expect(confirmerLaLigne(e, 'vasana')).toBe(e);
    });
    it('les phases de la région n’ont qu’une ligne ; les autres, une par aventurier', () => {
        let e = finirLaPhase(ouvert());
        expect(Object.keys(e.enCours!.lignes)).toEqual([REGION]);
        e = finirLaPhase(finirLaPhase(e));
        expect(e.enCours!.phase).toBe('revenus');
        expect(Object.keys(e.enCours!.lignes)).toEqual(GROUPE);
    });
});

describe('clore l’année (C25, C26)', () => {
    it('le bilan reste, les augures et les récoltes deviennent ceux de l’an prochain, l’année avance', () => {
        let e = ouvert();
        for (let i = 0; i < 6; i++) e = finirLaPhase(e);
        expect(e.enCours!.phase).toBe('augures');
        expect(cloreLAnnee(e)).toBe(e);
        e = noterLAnnee(e, { recolte: 'mauvaises', auguresSuivants: 'bons' });
        e = cloreLAnnee(confirmerLaLigne(e, REGION, 'Augures de l’an prochain : bons'));
        expect(e).toMatchObject({ annee: 1626, augures: 'bons', recoltesPrecedentes: 'mauvaises', enCours: undefined });
        expect(e.bilans).toHaveLength(1);
        expect(e.bilans[0]).toMatchObject({ annee: 1625, recolte: 'mauvaises', augures: 'bons' });
        expect(e.bilans[0].lignes).toHaveLength(11);
        expect(e.bilans[0].lignes.at(-1)).toBe('Augures de l’an prochain : bons');
    });
});

describe('ce qu’on retient d’une année sur l’autre (C27, D5)', () => {
    it('les données retenues se complètent sans s’effacer, et survivent à la clôture', () => {
        let e = retenir(ouvert(), 'vasana', { occupation: 'noble', carucates: 5 });
        e = retenir(e, 'vasana', { dime: 0, niveauDeVie: 'noble' });
        expect(e.retenus.vasana).toEqual({ occupation: 'noble', carucates: 5, dime: 0, niveauDeVie: 'noble' });
    });
    it('les enfants : ceux d’avant comptent toujours ; ceux nés par l’écran sortent à 15 ans', () => {
        const avant = { enfants: fixerLesEnfantsAnterieurs(undefined, 2) };
        const enfants = naitre(avant, 1625, 2);
        expect(enfants).toEqual([null, null, 1625, 1625]);
        expect(enfantsDeMoinsDe15({ enfants }, 1639)).toHaveLength(4);
        expect(enfantsDeMoinsDe15({ enfants }, 1640)).toEqual([{ rang: 0, ne: null }, { rang: 1, ne: null }]);
        expect(retirerLEnfant({ enfants }, 2)).toEqual([null, null, 1625]);
        expect(fixerLesEnfantsAnterieurs({ enfants }, 1)).toEqual([null, 1625, 1625]);
    });
});
