import { describe, it, expect } from 'vitest';
import {
    CHOIX_DE_WARHAMMER, calculerWarhammer, direLeDR, echelleDeWarhammer, libelleDeWarhammerPour, lireLeScore,
    nommerLeJetDeWarhammer, seProposeAuJet, type ChoixDeWarhammer, type RegleDeWarhammer,
} from './jetDeWarhammer';
import { DR_DES_RESULTATS, jugerLeTest } from './warhammer';
import { degreDuDe, estUneReussite } from '../degresDeReussite';
import { preparerLeJet, type DescripteurDeJet } from '../DescripteurDeJet';
import { champsProposes, compositionValable } from '../demandeDeJet';
import type { RollResult } from '../DiceEngine';
import type { SheetSection } from '../../../data/defaultSheetTemplates';

/**
 * Le bloc `jet.warhammer` : de la fiche au Degré de Réussite. Pages **imprimées** (PDF = imprimée + 2).
 * Critères C1 à C6 et C23 de `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md`.
 */
const REGLE: RegleDeWarhammer = {
    caracteristiques: ['ag', 'int', 'i'],
    competences: {
        athletisme: { caracteristique: 'ag' },
        pari: { caracteristique: 'int' },
        guerison: { caracteristique: 'int', avancee: true },
    },
    saisie: 'augmentations',
};
const JET: DescripteurDeJet = {
    sens: 'sous-ou-egal',
    seuil: [{ id: 'test', label: 'Test', sectionId: 'competences', sectionsSupplementaires: ['caracteristiques'] }],
    reserve: { base: 1, max: 1, faces: 100 },
    warhammer: REGLE,
};
const SECTIONS = [
    { id: 'caracteristiques', label: 'Caractéristiques', fields: [
        { id: 'ag', label: 'Agilité', type: 'number' }, { id: 'int', label: 'Intelligence', type: 'number' }, { id: 'i', label: 'Initiative', type: 'number' },
    ] },
    { id: 'competences', label: 'Compétences', fields: [
        { id: 'athletisme', label: 'Athlétisme', type: 'number' }, { id: 'pari', label: 'Pari', type: 'number' }, { id: 'guerison', label: 'Guérison', type: 'number' },
    ] },
] as unknown as SheetSection[];
const FICHE = { ag: 30, int: 36, i: 42, athletisme: 4 };
const preparer = (champ: string, warhammer?: Partial<ChoixDeWarhammer>, valeurs: Record<string, unknown> = FICHE, jet = JET) =>
    preparerLeJet(jet, valeurs, { champs: { test: champ }, ...(warhammer ? { warhammer } : {}) }, SECTIONS);
const brut = (total: number) => ({ total, rolls: [], modifier: 0, totalDisplay: `${total}` }) as RollResult;

describe('de la fiche à la valeur', () => {
    it('le parcours de Molli : Athlétisme 34, Accessible, 54 à ne pas dépasser', () => {
        const jet = preparer('athletisme', { difficultes: ['accessible'] });
        expect(jet.seuil).toBe(54);
        expect(jet.explicationDuSeuil).toBe('34 + 20 (Accessible)');
        expect(jet.warhammer).toMatchObject({ score: 34, augmentations: 4, difficulte: 20, valeur: 54, caracteristique: { champ: 'ag', label: 'Agilité', valeur: 30 } });
        expect(jet.avertissements).toEqual([]);
        expect(jet.reussitesRequises).toBe(1);
        expect(nommerLeJetDeWarhammer(brut(21), jet.echelle!).totalDisplay).toBe('Succès, DR +3 — 21 contre 54');
    });

    it('Adhémar : Pari se teste à 36, Guérison ne se tente pas (p. 118)', () => {
        const pari = preparer('pari');
        expect(pari.seuil).toBe(36);
        expect(pari.avertissements).toEqual([]);
        expect(pari.remarques.join()).toContain('se teste sur Intelligence');
        const guerison = preparer('guerison');
        expect(guerison.avertissements).toEqual(['Guérison est une Compétence Avancée : elle ne se tente pas sans Augmentation (p. 118).']);
        expect(guerison.warhammer).toBeUndefined();
        expect(preparer('guerison', undefined, { ...FICHE, guerison: 1 }).seuil).toBe(37);
    });

    it('une Caractéristique se teste seule', () => {
        expect(preparer('i').seuil).toBe(42);
        expect(preparer('i').explicationDuSeuil).toBeUndefined();
    });

    it('une Caractéristique vide arrête le jet et la nomme, une seule fois', () => {
        expect(preparer('athletisme', undefined, { athletisme: 4 }).avertissements).toEqual(['Athlétisme se teste sur Agilité, sans valeur sur la fiche.']);
        expect(preparer('i', undefined, {}).avertissements).toEqual(["Initiative n'a pas de valeur sur la fiche."]);
    });

    it('sans champ retenu, l’avertissement ordinaire', () => {
        expect(preparerLeJet(JET, FICHE, { champs: {} }, SECTIONS).avertissements).toEqual(['Test : aucun champ retenu.']);
    });

    it('un modificateur générique déclaré par erreur ne s’ajoute pas', () => {
        const jet = preparerLeJet({ ...JET, modificateurDuSeuil: { min: -30, max: 60, defaut: 20 } } as DescripteurDeJet, FICHE,
            { champs: { test: 'athletisme' }, modificateurDuSeuil: 40 }, SECTIONS);
        expect(jet.seuil).toBe(34);
    });
});

describe('le champ porte un total', () => {
    const regle: RegleDeWarhammer = { ...REGLE, saisie: 'total' };
    it.each([
        ['athletisme', { ag: 30, athletisme: 34 }, 34, 4],
        ['athletisme', { ag: 30 }, 30, 0],
        ['athletisme', { ag: 35, athletisme: 34 }, 35, 0],
        ['guerison', { int: 36, guerison: 41 }, 41, 5],
        ['guerison', { int: 36, guerison: 36 }, null, 0],
    ])('%s sur %o : score %s', (champ, valeurs, score, augmentations) => {
        expect(lireLeScore(regle, champ, valeurs)).toMatchObject({ score, augmentations });
        expect(seProposeAuJet(regle, champ, valeurs)).toBe(score !== null);
    });

    it('un total resté sous la Caractéristique se dit', () => {
        expect(lireLeScore(regle, 'athletisme', { ag: 35, athletisme: 34 })!.remarque).toContain('(34) est sous ag (35)');
    });
});

describe('le menu du jet (C6)', () => {
    const proposes = (valeurs: Record<string, unknown>) => champsProposes(JET.seuil![0], SECTIONS, valeurs, REGLE).map(c => c.id);
    it('propose une Compétence de Base vide, pas une Avancée vide', () => {
        expect(proposes(FICHE)).toEqual(expect.arrayContaining(['athletisme', 'pari', 'ag', 'int', 'i']));
        expect(proposes(FICHE)).not.toContain('guerison');
        expect(proposes({ ...FICHE, guerison: 3 })).toContain('guerison');
    });

    it('une demande du meneur n’envoie pas un Test impossible', () => {
        const composition = { champs: { test: 'guerison' } };
        expect(compositionValable(composition, JET, SECTIONS, FICHE)).toBeNull();
        expect(compositionValable(composition, JET, SECTIONS, { ...FICHE, guerison: 3 })).not.toBeNull();
    });
});

describe('ce qui se règle au jet', () => {
    const calculer = (choix: Partial<ChoixDeWarhammer>, regle = REGLE, valeurs: Record<string, unknown> = FICHE) => {
        const lecture = lireLeScore(regle, 'athletisme', valeurs, { ag: 'Agilité' })!;
        return calculerWarhammer(regle, { ...lecture, score: lecture.score! }, { ...CHOIX_DE_WARHAMMER, ...choix }, valeurs);
    };

    it('l’Avantage et le Soutien s’ajoutent hors de la borne des difficultés (p. 155, 162, 164)', () => {
        const c = calculer({ difficultes: ['tres-facile', 'accessible'], avantage: 2, aides: 1 });
        expect(c).toMatchObject({ difficulte: 60, avantage: 2, soutien: 10, valeur: 34 + 60 + 20 + 10 });
        expect(c.explication).toBe('34 + 60 (Très Facile, Accessible) + 20 (Avantage 2) + 10 (Soutien)');
        expect(c.remarques).toEqual(['Difficultés combinées ramenées de + 80 à + 60 (p. 162).']);
    });

    it('le Soutien s’arrête au Bonus de la Caractéristique (p. 155)', () => {
        const c = calculer({ aides: 5 });
        expect(c.soutien).toBe(30);
        expect(c.remarques).toEqual(['Soutien plafonné à + 30 par le Bonus de la Caractéristique (Agilité, p. 155).']);
    });

    it('l’Avantage n’a pas de plafond, sauf celui du pilote (p. 164)', () => {
        expect(calculer({ avantage: 12 }).valeur).toBe(154);
        expect(calculer({ avantage: 12 }, { ...REGLE, plafondDAvantage: 10 }).avantage).toBe(10);
        const parInitiative = calculer({ avantage: 12 }, { ...REGLE, plafondDAvantage: { bonusDe: 'i' } });
        expect(parInitiative.avantage).toBe(4);
        expect(parInitiative.remarques[0]).toContain('de 12 à 4');
    });

    it('une valeur sous zéro reste telle quelle : 01-05 réussit encore', () => {
        const c = calculer({ difficultes: ['tres-difficile'], exceptionnel: -20 });
        expect(c.valeur).toBe(-16);
        expect(c.explication).toBe('34 − 30 (Très Difficile) − 20 (situation)');
        expect(nommerLeJetDeWarhammer(brut(3), c.echelle).totalDisplay).toBe('Succès Minime, DR +1 — 03 contre −16, succès automatique');
    });
});

describe('le moteur et la règle jugent pareil (C1, C2, C23)', () => {
    it('sur les cent faces, de −20 à 160', () => {
        for (let valeur = -20; valeur <= 160; valeur += 1) {
            const echelle = echelleDeWarhammer(valeur);
            for (let de = 1; de <= 100; de += 1) {
                const test = jugerLeTest(de, valeur);
                const nomme = nommerLeJetDeWarhammer(brut(de), echelle);
                if (estUneReussite(degreDuDe(de, echelle)) !== test.reussi || nomme.tagSuccess !== test.reussi || !nomme.totalDisplay!.includes(`${direLeDR(test.dr)} —`)) {
                    throw new Error(`${de} contre ${valeur}`);
                }
            }
        }
    });

    it('un 97 sous 100 échoue, un 00 s’écrit 00', () => {
        expect(nommerLeJetDeWarhammer(brut(97), echelleDeWarhammer(100)).totalDisplay).toBe('Échec Minime, DR −1 — 97 contre 100, échec automatique');
        expect(nommerLeJetDeWarhammer(brut(100), echelleDeWarhammer(45)).totalDisplay).toBe('Échec Stupéfiant, DR −6 — 00 contre 45');
    });

    it('un DR 0 dit si le Test est réussi (C4)', () => {
        expect(nommerLeJetDeWarhammer(brut(42), echelleDeWarhammer(45))).toMatchObject({ libelleDuDegre: 'Succès Minime', degre: 'reussite-normale' });
        expect(nommerLeJetDeWarhammer(brut(48), echelleDeWarhammer(45))).toMatchObject({ libelleDuDegre: 'Échec Minime', degre: 'echec-normal' });
        expect(direLeDR(0)).toBe('DR 0');
    });

    it('les options du pilote arrivent jusqu’au résultat', () => {
        expect(nommerLeJetDeWarhammer(brut(33), echelleDeWarhammer(45)).libelleDuDegre).toBe('Succès Minime');
        expect(nommerLeJetDeWarhammer(brut(33), echelleDeWarhammer(45), { critiquesHorsCombat: true }).libelleDuDegre).toBe('Succès Stupéfiant');
        expect(nommerLeJetDeWarhammer(brut(33), echelleDeWarhammer(45), { drRapide: true }).totalDisplay).toContain('DR +3');
    });
});

it('les bornes affichées sont celles que la règle applique (C4)', () => {
    const lire = (t: string) => Number(t.replace('−', '-').replace('+', ''));
    for (let valeur = 0; valeur <= 120; valeur += 1) for (let de = 1; de <= 100; de += 1) {
        const { resultat, dr } = jugerLeTest(de, valeur);
        const [a, b] = DR_DES_RESULTATS[resultat].split(/ à | et /);
        const [x, y] = [lire(a), b === 'plus' ? 99 : b === 'moins' ? -99 : lire(b)];
        if (dr < Math.min(x, y) || dr > Math.max(x, y)) throw new Error(`${de} contre ${valeur} : ${dr} hors de ${DR_DES_RESULTATS[resultat]}`);
    }
});

it('un libellé venu d’une tablette doit dire le bon côté', () => {
    expect(libelleDeWarhammerPour('reussite-normale', 'Succès Stupéfiant')).toBe(true);
    expect(libelleDeWarhammerPour('echec-normal', 'Succès Stupéfiant')).toBe(false);
    expect(libelleDeWarhammerPour('reussite-normale', 'Triomphe')).toBe(false);
    expect(libelleDeWarhammerPour('reussite-particuliere', 'Succès')).toBe(false);
});
