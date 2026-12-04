import { describe, expect, it } from 'vitest';
import {
    aZeroPointDeMagie, degatsSpirituels, echecCritiqueSpirituel, formuleDuCombatSpirituel, lancerLEffet, pmApres,
    roundDeCombatSpirituel,
} from './combatSpirituelDeRuneQuest';

/** Des dés joués d'avance, dans l'ordre. */
const des = (...tires: number[]) => {
    const file = [...tires];
    return (faces: number) => {
        const t = file.shift();
        if (t === undefined) throw new Error(`Dé à ${faces} faces de trop`);
        return t;
    };
};

describe('la formule des dégâts (p. 368)', () => {
    it('se lit sur la table POU + CHA, et le statut chamanique s’y ajoute', () => {
        expect(formuleDuCombatSpirituel({ pou: 15, cha: 19 })).toMatchObject({ texte: '1D6+3', detail: '1D6+3 (POU + CHA 34, p. 368)' });
        expect(formuleDuCombatSpirituel({ pou: 15, cha: 19, statut: 'chaman' })?.texte).toBe('1D6+6');
        expect(formuleDuCombatSpirituel({ pou: 8, cha: 8, statut: 'assistant' })?.texte).toBe('1D6+1');
        expect(formuleDuCombatSpirituel({ pou: 5, cha: 6 })?.texte).toBe('1D3');
    });

    it('prend les dégâts saisis sur la fiche quand ils se lisent', () => {
        expect(formuleDuCombatSpirituel({ pou: 15, cha: 19, degatsSaisis: '2D6+3' })).toMatchObject({ texte: '2D6+3', detail: '2D6+3 (fiche)' });
        expect(formuleDuCombatSpirituel({ pou: 15, cha: 19, degatsSaisis: '' })?.texte).toBe('1D6+3');
        expect(formuleDuCombatSpirituel({ pou: 15, cha: 19, degatsSaisis: 'beaucoup' })?.texte).toBe('1D6+3');
    });

    it('rend null sans rien pour calculer', () => {
        expect(formuleDuCombatSpirituel({ pou: 15 })).toBeNull();
    });
});

describe('le round : l’opposition (p. 368, errata p. 142)', () => {
    it('Vishi Dunn, 95 %, fait 09 — une spéciale — et l’esprit rate son 83 à 70 % (premier exemple)', () => {
        const r = roundDeCombatSpirituel({ de: 9, chances: 95 }, { de: 83, chances: 70 });
        expect(r.a.niveau).toBe('reussite-speciale');
        expect(r.b.niveau).toBe('echec');
        expect(r.issue).toBe('a');
        expect(r.frappes).toEqual([{ par: 'a', sur: 'b', niveau: 'reussite-speciale' }]);
        expect(r.echecsCritiques).toEqual([]);
    });

    it('deux réussites du même niveau : égalité, personne ne frappe', () => {
        const r = roundDeCombatSpirituel({ de: 10, chances: 60 }, { de: 5, chances: 50 });
        expect([r.a.niveau, r.b.niveau]).toEqual(['reussite-speciale', 'reussite-speciale']);
        expect(r.issue).toBe('egalite');
        expect(r.frappes).toEqual([]);
    });

    it('deux critiques : chacun inflige ses dégâts à l’autre', () => {
        const r = roundDeCombatSpirituel({ de: 2, chances: 60 }, { de: 1, chances: 50 });
        expect(r.issue).toBe('egalite-critique');
        expect(r.frappes).toEqual([
            { par: 'a', sur: 'b', niveau: 'reussite-critique' },
            { par: 'b', sur: 'a', niveau: 'reussite-critique' },
        ]);
    });

    it('le meilleur niveau l’emporte quand les deux réussissent', () => {
        const r = roundDeCombatSpirituel({ de: 40, chances: 60 }, { de: 5, chances: 50 });
        expect(r.issue).toBe('b');
        expect(r.frappes).toEqual([{ par: 'b', sur: 'a', niveau: 'reussite-speciale' }]);
    });

    it('deux perdants : rien, sauf la table de qui fait un échec critique', () => {
        const r = roundDeCombatSpirituel({ de: 100, chances: 60 }, { de: 80, chances: 50 });
        expect(r.issue).toBe('deux-perdants');
        expect(r.frappes).toEqual([]);
        expect(r.echecsCritiques).toEqual(['a']);
    });

    it('un perdant qui fait un échec critique tire aussi sur la table', () => {
        const r = roundDeCombatSpirituel({ de: 10, chances: 60 }, { de: 99, chances: 50 });
        expect(r.issue).toBe('a');
        expect(r.echecsCritiques).toEqual(['b']);
    });

    it('au-delà de 100 %, l’excédent se retire aux deux camps (p. 144)', () => {
        // À 50 %, le 08 de la cible serait une spéciale (01-10) et l'emporterait ; réduite à 30 %,
        // c'est une réussite (spéciale 01-06), comme le 50 de l'attaquant : égalité.
        const r = roundDeCombatSpirituel({ de: 50, chances: 120 }, { de: 8, chances: 50 });
        expect(r.excedent).toBe(20);
        expect([r.a.chances, r.b.chances]).toEqual([100, 30]);
        expect([r.a.niveau, r.b.niveau]).toEqual(['reussite', 'reussite']);
        expect(r.issue).toBe('egalite');
        expect(roundDeCombatSpirituel({ de: 50, chances: 100 }, { de: 8, chances: 50 }).issue).toBe('b');
    });
});

describe('les dégâts (p. 368-369)', () => {
    it('premier exemple : 1D6+6 donne 8, doublé 16 ; l’esprit à 14 PM tombe à 0, sans PV à perdre', () => {
        const formule = formuleDuCombatSpirituel({ degatsSaisis: '1D6+3', statut: 'chaman' })!;
        expect(formule.texte).toBe('1D6+6');
        const d = degatsSpirituels(formule, 'reussite-speciale', { corporelle: false }, des(2));
        expect([d.total, d.pm, d.pv]).toEqual([16, 16, 0]);
        expect(pmApres(14, d.pm)).toBe(0);
        expect(aZeroPointDeMagie(false)).toContain('monde des Esprits');
    });

    it('second exemple : l’esprit fait une spéciale à 1D6+3 ; Vishi perd 16 PM et 1 PV', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ degatsSaisis: '1D6+3' })!, 'reussite-speciale', { corporelle: true }, des(5));
        expect([d.pm, d.pv]).toEqual([16, 1]);
        expect(d.detail).toContain('1 PV sur une localisation au hasard');
    });

    it('« s’il avait infligé 2D6, Vishi aurait perdu 2 PV »', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ degatsSaisis: '2D6' })!, 'reussite-speciale', { corporelle: true }, des(3, 4));
        expect([d.pm, d.pv]).toEqual([14, 2]);
    });

    it('une réussite ordinaire : l’armure spirituelle absorbe, pas de PV', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ degatsSaisis: '1D6+3' })!, 'reussite', { armure: 2, corporelle: true }, des(4));
        expect([d.total, d.absorbes, d.pm, d.pv]).toEqual([7, 2, 5, 0]);
        expect(d.detail).toBe('1D6+3 : 7 (4) ; armure spirituelle 2 : 5 PM');
    });

    it('l’armure n’absorbe jamais plus que les dégâts', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ degatsSaisis: '1D3' })!, 'reussite', { armure: 6, corporelle: true }, des(2));
        expect([d.absorbes, d.pm]).toEqual([2, 0]);
    });

    it('une critique lance la formule deux fois, traverse l’armure, et ses deux D6 coûtent 2 PV (décision Q3)', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ degatsSaisis: '1D6+3' })!, 'reussite-critique', { armure: 3, corporelle: true }, des(2, 4));
        expect([d.total, d.absorbes, d.pm, d.pv]).toEqual([12, 0, 12, 2]);
        expect(d.detail).toContain('armure spirituelle 3 traversée');
    });

    it('un esprit à 1D3 ne lance aucun D6 : sa spéciale ne coûte aucun PV, et c’est dit (décision Q6)', () => {
        const d = degatsSpirituels(formuleDuCombatSpirituel({ pou: 5, cha: 6 })!, 'reussite-speciale', { corporelle: true }, des(3));
        expect([d.pm, d.pv]).toEqual([6, 0]);
        expect(d.remarques[0]).toContain('aucun point de vie');
    });

    it('les PM ne passent jamais sous 0', () => {
        expect(pmApres(3, 10)).toBe(0);
        expect(pmApres(10, 3)).toBe(7);
        expect(aZeroPointDeMagie(true)).toContain('inconscient');
    });
});

describe('la table des échecs critiques (p. 370)', () => {
    const une = (d100: number, chaman = false, ...suite: number[]) => echecCritiqueSpirituel(d100, { chaman }, des(...suite));

    it('se lit à ses bornes', () => {
        expect(une(15)[0].plage).toBe('1-15');
        expect(une(16)[0].plage).toBe('16-30');
        expect(une(45)[0].effet).toEqual({ genre: 'ses-propres-degats' });
        expect(une(75)[0].effet).toEqual({ genre: 'pm', formule: '1D6' });
        expect(une(79)[0].effet).toEqual({ genre: 'competence-moitie', rounds: 2 });
        expect(une(80)[0].effet).toEqual({ genre: 'pv', formule: '1D3' });
        expect(une(90)[0].plage).toBe('90');
        expect(une(99)[0]).toMatchObject({ plage: '99-00', effet: { genre: 'fin-du-combat' } });
        expect(une(100)[0].plage).toBe('99-00');
    });

    it('91-95 lance son 1D6', () => {
        expect(une(95, false, 2)[0].texte).toContain('1D6 = 2 : ses bras deviennent mous');
        expect(une(91, false, 6)[0].texte).toContain('sombre dans l’inconscience');
    });

    it('96-98 désincarne qui n’est pas chaman ; un chaman relance deux fois', () => {
        expect(une(96)[0].texte).toContain('se désincarne');
        const chaman = une(98, true, 70, 50);
        expect(chaman).toHaveLength(3);
        expect(chaman[0].texte).toContain('relance deux fois');
        expect(chaman[1].effet).toEqual({ genre: 'pm', formule: '1D6' });
        expect(chaman[2].plage).toBe('46-60');
    });

    it('lance la formule d’un effet chiffré', () => {
        expect(lancerLEffet('1D6', des(4))).toBe(4);
        expect(lancerLEffet('1D3', des(3))).toBe(3);
    });
});
