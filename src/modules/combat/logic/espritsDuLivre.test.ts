import { describe, expect, it } from 'vitest';
import type { EspritDuLivre } from '../../../types/drivers';
import {
    bornesDeLaFormule, controlerLesEsprits, groupesDeVariantes, profilDeLEsprit, saisieALaMoyenne, tirerLEsprit,
} from './espritsDuLivre';

/** Registre § 325 : des profils tels que le *Bestiaire de Glorantha* les imprime (p. 164-187). */
const FANTOME: EspritDuLivre = {
    id: 'fantome', nom: 'Fantôme', page: 182,
    pou: { formule: '4D6', moyenne: 14 }, cha: { formule: '3D6', moyenne: 10 }, int: { formule: '2D6+6', moyenne: 13 },
    competence: 70, aptitudes: 'Lié à son site ; possède l’ennemi réduit à 0 PM.',
};
const MALADIE: EspritDuLivre = {
    id: 'maladie', nom: 'Esprit de maladie', page: 169,
    pou: { formule: '3D6+6', moyenne: 16 }, cha: { formule: '3D6', moyenne: 10 }, competence: 75, deduit: ['cha'],
};
const WYTER: EspritDuLivre = {
    id: 'wyter', nom: 'Wyter', page: 184, competence: 'pou×5', deduit: ['competence'],
    variantes: [
        { groupe: 'Taille', nom: 'sanctuaire', pou: { formule: '4D6+6', moyenne: 20 }, cha: { formule: '3D6', moyenne: 10 }, dansLeNom: true },
        { groupe: 'Taille', nom: 'clan', pou: { formule: '6D6+6', moyenne: 27 }, cha: { formule: '4D6', moyenne: 14 }, dansLeNom: true },
    ],
};
const ANIMAL: EspritDuLivre = {
    id: 'animal', nom: 'Esprit animal', page: 168, competence: 'pou×5', int: { formule: '3D6', moyenne: 10 },
    variantes: [
        { groupe: 'Espèce', nom: 'Mammifère, grand carnivore', sorts: 'Démoralisation, Force, Main de fer', dansLeNom: true },
        { groupe: 'Puissance', nom: 'POU 1D6', pou: { formule: '1D6', moyenne: 3 }, cha: { formule: '1D3', moyenne: 2 } },
        { groupe: 'Puissance', nom: 'POU 3D6', pou: { formule: '3D6', moyenne: 10 }, cha: { formule: '2D6', moyenne: 7 } },
    ],
};
const TABLE: EspritDuLivre = {
    id: 'table', nom: 'Esprit', page: 165, competence: 'pou×5',
    variantes: [
        { groupe: 'Puissance', nom: '1D6 / 1D3', pou: { formule: '1D6', moyenne: 3 }, cha: { formule: '1D3', moyenne: 2 }, de: [1, 10] },
        { groupe: 'Puissance', nom: '3D6+6 / 3D6', pou: { formule: '3D6+6', moyenne: 16 }, cha: { formule: '3D6', moyenne: 10 }, de: [36, 75] },
        { groupe: 'Puissance', nom: '10D6+6 / 4D6+6', pou: { formule: '10D6+6', moyenne: 41 }, cha: { formule: '4D6+6', moyenne: 20 }, de: [100, 100] },
    ],
};

/** Un dé qui rend la suite donnée, puis le maximum de la face. */
const des = (...suite: number[]) => (faces: number) => suite.length ? suite.shift()! : faces;

describe('le profil d’un esprit du livre', () => {
    it('C2 : le fantôme remplit nom, POU, CHA et compétence aux moyennes du livre', () => {
        expect(saisieALaMoyenne(profilDeLEsprit(FANTOME))).toEqual({ nom: 'Fantôme', pou: 14, cha: 10, competence: 70 });
        expect(profilDeLEsprit(FANTOME).aptitudes).toEqual(['Lié à son site ; possède l’ennemi réduit à 0 PM.']);
    });

    it('C5 : une valeur déduite le reste dans le profil', () => {
        expect(profilDeLEsprit(MALADIE).deduit).toEqual(['cha']);
    });

    it('C3 : la taille du wyter donne ses valeurs et son nom ; la compétence suit POU × 5', () => {
        expect(saisieALaMoyenne(profilDeLEsprit(WYTER, { Taille: 'clan' }))).toEqual({ nom: 'Wyter (clan)', pou: 27, cha: 14, competence: 135 });
        // Sans taille, ni POU ni CHA : le formulaire attend un choix.
        expect(saisieALaMoyenne(profilDeLEsprit(WYTER))).toEqual({ nom: 'Wyter' });
    });

    it('C3 : l’espèce donne ses sorts d’exemple, la puissance ses valeurs ; les deux se superposent', () => {
        const p = profilDeLEsprit(ANIMAL, { Espèce: 'Mammifère, grand carnivore', Puissance: 'POU 3D6' });
        expect(saisieALaMoyenne(p)).toEqual({ nom: 'Esprit animal (Mammifère, grand carnivore)', pou: 10, cha: 7, competence: 50, sorts: 'Démoralisation, Force, Main de fer' });
        expect(groupesDeVariantes(ANIMAL).map(g => [g.groupe, g.auHasard])).toEqual([['Espèce', false], ['Puissance', false]]);
    });
});

describe('« Tirer les dés »', () => {
    it('C4 : POU et CHA se lancent sur leurs formules', () => {
        const t = tirerLEsprit(FANTOME, {}, des(1, 2, 3, 4, 5, 5, 5));
        expect(t.saisie).toEqual({ nom: 'Fantôme', pou: 10, cha: 15, competence: 70 });
        expect(t.detail).toBe('POU 4D6 = 10 ; CHA 3D6 = 15');
    });

    it('C4 : la table de la p. 165 tire d’abord sa ligne au D100, et la compétence suit le POU tiré', () => {
        const t = tirerLEsprit(TABLE, {}, des(42, 4, 4, 4, 3, 3, 3));
        expect(t.choix).toEqual({ Puissance: '3D6+6 / 3D6' });
        expect(t.saisie).toEqual({ nom: 'Esprit', pou: 18, cha: 9, competence: 90 });
        expect(t.detail).toBe('D100 = 42 → 3D6+6 / 3D6 ; POU 3D6+6 = 18 ; CHA 3D6 = 9');
    });

    it('C4 : une ligne choisie à la main n’est pas retirée au D100 ; 00 vaut 100', () => {
        expect(tirerLEsprit(TABLE, { Puissance: '1D6 / 1D3' }, des(6, 3)).saisie).toMatchObject({ pou: 6, cha: 3 });
        expect(tirerLEsprit(TABLE, {}, des(100)).choix).toEqual({ Puissance: '10D6+6 / 4D6+6' });
    });

    it('une valeur fixe (« 31 ») ne lance rien', () => {
        const celle: EspritDuLivre = { id: 'c', nom: 'Celle qui frappe de loin', page: 185, pou: { formule: '31', moyenne: 31 }, cha: { formule: '17', moyenne: 17 }, competence: 155 };
        expect(tirerLEsprit(celle, {}, () => { throw new Error('aucun dé'); }).saisie).toMatchObject({ pou: 31, cha: 17 });
    });
});

describe('C9 : le contrôle de la Forge', () => {
    it('les bornes d’une formule', () => {
        expect(bornesDeLaFormule('3D6+6')).toEqual({ min: 9, max: 24 });
        expect(bornesDeLaFormule('31')).toEqual({ min: 31, max: 31 });
        expect(bornesDeLaFormule('trois dés')).toBeNull();
    });

    it('une liste saine ne dit rien', () => {
        expect(controlerLesEsprits([FANTOME, MALADIE, WYTER, ANIMAL, TABLE])).toEqual([]);
        expect(controlerLesEsprits(undefined)).toEqual([]);
    });

    it('dit chaque faute, sans rien réparer', () => {
        const fautif = [
            { ...FANTOME },
            { ...FANTOME, nom: '', page: 0, pou: { formule: '4D6', moyenne: 30 }, cha: { formule: 'beaucoup', moyenne: 3 }, competence: '70 %' },
            { ...TABLE, id: 'table2', variantes: [{ groupe: 'Puissance', nom: '', de: [0, 120] }] },
        ];
        const ou = controlerLesEsprits(fautif).map(c => c.ou);
        expect(ou).toEqual([
            'combat.combatSpirituel.esprits[1].id',
            'combat.combatSpirituel.esprits[1].nom',
            'combat.combatSpirituel.esprits[1].page',
            'combat.combatSpirituel.esprits[1].pou.moyenne',
            'combat.combatSpirituel.esprits[1].cha',
            'combat.combatSpirituel.esprits[1].competence',
            'combat.combatSpirituel.esprits[2].variantes[0]',
            'combat.combatSpirituel.esprits[2].variantes[0].de',
        ]);
        expect(controlerLesEsprits({})).toHaveLength(1);
    });
});
