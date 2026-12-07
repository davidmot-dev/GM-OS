import { describe, expect, it } from 'vitest';
import {
    capaciteLueSurLaFiche, casesSansAggrave, depenserUnPoint, direLEncaissement, ecrireLesMarques, encaisserVampire, etatDeLaPiste, lireLesMarques,
    recuperationDeVolonte, regenerationParExaltation, soignerVampire,
    blessureIncapacitante, direLaBlessureIncapacitante, encaisserEnParts, partagerParLArmure,
} from './degatsDeVampire';

const vide = { superficiels: 0, aggraves: 0 };

describe('Vampire — les marques d’une jauge (p. 126)', () => {
    it('lit « X » et « / », ignore le reste, et écrit les « X » d’abord', () => {
        expect(lireLesMarques('/ X x /')).toEqual({ aggraves: 2, superficiels: 2 });
        expect(lireLesMarques(undefined)).toEqual(vide);
        expect(ecrireLesMarques({ aggraves: 2, superficiels: 3 })).toBe('XX///');
        expect(ecrireLesMarques(vide)).toBe('');
    });

    it('dit l’état : indemne, blessé, Affaibli, hors de combat', () => {
        expect(etatDeLaPiste(vide, 5)).toBe('indemne');
        expect(etatDeLaPiste({ superficiels: 2, aggraves: 0 }, 5)).toBe('blesse');
        expect(etatDeLaPiste({ superficiels: 3, aggraves: 2 }, 5)).toBe('affaibli');
        expect(etatDeLaPiste({ superficiels: 0, aggraves: 5 }, 5)).toBe('hors-de-combat');
    });

    it('la Santé restante de GM-OS compte les cases sans « X »', () => {
        expect(casesSansAggrave({ superficiels: 5, aggraves: 0 }, 5)).toBe(5);
        expect(casesSansAggrave({ superficiels: 1, aggraves: 2 }, 5)).toBe(3);
    });
});

describe('Vampire — encaisser (p. 126-127)', () => {
    it('divise les superficiels par deux, arrondi au supérieur', () => {
        const e = encaisserVampire(vide, 7, 5, 'superficiel');
        expect(e.notes).toBe(3);
        expect(e.piste).toEqual({ superficiels: 3, aggraves: 0 });
    });

    it('ne divise pas une dépense volontaire', () => {
        expect(encaisserVampire(vide, 5, 1, 'superficiel', { diviser: false }).piste).toEqual({ superficiels: 1, aggraves: 0 });
    });

    it('l’officier de police : six aggravés sur cinq cases — il meurt sur-le-champ (p. 126-127)', () => {
        const e = encaisserVampire(vide, 5, 6, 'aggrave');
        expect(e.piste).toEqual({ superficiels: 0, aggraves: 5 });
        expect(e.apres).toBe('hors-de-combat');
        expect(e.perdus).toBe(1);
        expect(direLEncaissement('Santé', 6, 'aggrave', e, { vampire: false })).toContain('coma ou mort');
    });

    it('la jauge remplie rend Affaibli ; chaque niveau de plus change un « / » en « X »', () => {
        // Cinq cases, quatre « / » : six superficiels en font trois ; le premier remplit la jauge.
        const e = encaisserVampire({ superficiels: 4, aggraves: 0 }, 5, 6, 'superficiel');
        expect(e.notes).toBe(3);
        expect(e.convertis).toBe(2);
        expect(e.piste).toEqual({ superficiels: 3, aggraves: 2 });
        expect(e.apres).toBe('affaibli');
        expect(direLEncaissement('Santé', 6, 'superficiel', e)).toContain('−2 dés aux groupements physiques');
    });

    it('un aggravé sur une jauge pleine de « / » en convertit un aussi', () => {
        const e = encaisserVampire({ superficiels: 5, aggraves: 0 }, 5, 1, 'aggrave');
        expect(e.piste).toEqual({ superficiels: 4, aggraves: 1 });
    });

    it('un vampire plein de « X » tombe en torpeur', () => {
        const e = encaisserVampire({ superficiels: 1, aggraves: 4 }, 5, 2, 'superficiel');
        expect(e.piste).toEqual({ superficiels: 0, aggraves: 5 });
        expect(direLEncaissement('Santé', 2, 'superficiel', e)).toContain('torpeur');
    });

    it('la Volonté pleine de « X » : il craque dans un conflit social', () => {
        const e = encaisserVampire({ superficiels: 0, aggraves: 3 }, 4, 1, 'aggrave');
        expect(direLEncaissement('Volonté', 1, 'aggrave', e)).toContain('perd la face');
    });
});

describe('Vampire — guérir (p. 127, 216-219)', () => {
    it('efface les marques d’une seule nature', () => {
        expect(soignerVampire({ superficiels: 2, aggraves: 1 }, 3, 'superficiel')).toEqual({ piste: { superficiels: 0, aggraves: 1 }, rendus: 2 });
        expect(soignerVampire({ superficiels: 2, aggraves: 1 }, 1, 'aggrave')).toEqual({ piste: { superficiels: 2, aggraves: 0 }, rendus: 1 });
    });

    it('le tableau de la Puissance du sang (p. 216)', () => {
        expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(regenerationParExaltation)).toEqual([1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 5]);
    });

    it('Terence : 3 en Résolution, 4 en Sang-froid — quatre « / » effacés (p. 127)', () => {
        expect(recuperationDeVolonte(3, 4)).toBe(4);
    });
});

describe('Vampire — dépenser la Volonté (p. 122, 126)', () => {
    it('note un « / » non divisé, la Volonté restante ne bouge pas', () => {
        expect(depenserUnPoint('Volonté', '', 5)).toMatchObject({ marques: '/', restante: 5 });
    });
    it('sur une jauge pleine de « / », un « / » devient « X »', () => {
        expect(depenserUnPoint('Volonté', '/////', 5)).toMatchObject({ marques: 'X////', restante: 4 });
    });
    it('plus rien à dépenser quand la jauge est pleine de « X »', () => {
        expect(depenserUnPoint('Volonté', 'XXXXX', 0)).toBeNull();
        expect(capaciteLueSurLaFiche('XX/', 3)).toBe(5);
    });
});

describe('Vampire — l’armure change des aggravés en superficiels (p. 304)', () => {
    it('kevlar 4 contre 5 aggravés de balle : 1 aggravé, 4 superficiels (divisés ensuite)', () => {
        expect(partagerParLArmure(5, 4)).toEqual({ aggraves: 1, superficiels: 4 });
    });

    it('une armure plus forte que le coup le change tout entier ; sans armure, rien ne change', () => {
        expect(partagerParLArmure(3, 6)).toEqual({ aggraves: 0, superficiels: 3 });
        expect(partagerParLArmure(5, 0)).toEqual({ aggraves: 5, superficiels: 0 });
        expect(partagerParLArmure(-2, 4)).toEqual({ aggraves: 0, superficiels: 0 });
    });

    it('sur un mortel de 6 cases : un « X », puis 4 superficiels notés « // »', () => {
        const e = encaisserEnParts(vide, 6, partagerParLArmure(5, 4));
        expect(e.piste).toEqual({ aggraves: 1, superficiels: 2 });
        expect(e.debordement).toBe(0);
    });
});

describe('Vampire — les blessures incapacitantes (p. 303)', () => {
    it('l’exemple d’Éric : 4 « / » sur 6, 6 dégâts de balle → 3, le troisième déborde ; 5 + 1 aggravé = 6, Sonné', () => {
        const e = encaisserEnParts({ superficiels: 4, aggraves: 0 }, 6, { aggraves: 0, superficiels: 6 });
        expect(e.piste).toEqual({ aggraves: 1, superficiels: 5 });
        expect(e.debordement).toBe(1);
        expect(e.apres).toBe('affaibli');
        const jet = direLaBlessureIncapacitante(5, e.piste.aggraves);
        expect(jet.total).toBe(6);
        expect(jet.blessure.nom).toBe('Sonné');
        expect(jet.texte).toBe('1d10 5 + 1 aggravé = 6 : Sonné — la cible dépense 1 point de Volonté ou perd un tour.');
    });

    it('un coup qui ne fait que remplir la jauge ne déborde pas : pas de jet', () => {
        expect(encaisserEnParts({ superficiels: 4, aggraves: 0 }, 6, { aggraves: 2, superficiels: 0 }).debordement).toBe(0);
    });

    it('les bornes du tableau', () => {
        expect([1, 6, 7, 8, 9, 10, 11, 12, 13, 19].map(t => blessureIncapacitante(t).nom)).toEqual([
            'Sonné', 'Sonné', 'Traumatisme crânien', 'Traumatisme crânien', 'Fracture ou aveuglé', 'Fracture ou aveuglé',
            'Traumatisme physique', 'Estropié', 'Mort ou torpeur', 'Mort ou torpeur',
        ]);
    });
});
