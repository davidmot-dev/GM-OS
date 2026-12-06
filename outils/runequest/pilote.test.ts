import fs from 'node:fs';
import AdmZip from 'adm-zip';
import { describe, it, expect } from 'vitest';
import { controlerLePilote } from '../../src/modules/forge/rules/controlesDuPilote';
import { preparerLeJet } from '../../src/modules/dice/DescripteurDeJet';
import { calculerLesDerives } from '../../src/modules/dice/systemes/derivesDeRuneQuest';
import { groupesDeVariantes, profilDeLEsprit, saisieALaMoyenne } from '../../src/modules/combat/logic/espritsDuLivre';
import type { EspritDuLivre } from '../../src/types/drivers';

/**
 * **Le pilote RuneQuest remis à David** (2.1.0 le 30/10/2026, 2.2.0 le 03/11 : RQ-A3 et RQ-A4, 2.3.0 le même jour : RQ-A5 et RQ-A6,
 * 2.4.0 le 04/12 : le combat spirituel, 2.5.0 le 05/12 : frapper un esprit et son butin, 2.6.0 le 05/12 : la saison, 2.7.0 le 06/12 : les esprits du livre,
 * `finir_runequest.py`). Sauté
 * tant que le fichier n'est pas là : `Export Dirvers/` ne se commite pas.
 */
// Depuis le 11/11/2026 : l'export de référence d'`Export Dirvers/`, versionné dans git (les corrigés
// visés jusque-là avaient été supprimés le 31/10 et l'essai sautait en silence). Absent : il échoue.
// Depuis le 04/12/2026 (§ 315) : aussi le pilote 2.4.0 livré dans `corriges/`, construit depuis cet
// export par `finir_runequest.py` ; il ajoute le combat spirituel (2.4.0), puis les sorts et la limite
// de magie spirituelle (2.5.0, § 316), puis les champs de la saison (2.6.0, § 320), puis les esprits
// du *Bestiaire de Glorantha* (2.7.0, § 325). Lancer :
// `npx vitest run --maxWorkers=4 --config outils/runequest/vitest.config.mts`.
const fichiers = [
    { fichier: 'Export Dirvers/Runequest_driver_gmos_1794393408870.gmos-driver', version: '2.3.0' },
    { fichier: 'Export Dirvers/corriges/RQ_driver_gmos_finir.gmos-driver', version: '2.7.0' },
];
for (const { fichier } of fichiers) if (!fs.existsSync(fichier)) throw new Error(`Pilote absent : ${fichier} — réexporter depuis GM-OS ou relancer finir_runequest.py.`);
describe.each(fichiers)('pilote RuneQuest $version ($fichier)', ({ fichier, version }) => {
    const x = JSON.parse(new AdmZip(fichier).getEntry('state.json')!.getData().toString('utf8'));
    const sections = x.sheetTemplate.sections;
    const defauts = Object.fromEntries(sections.flatMap((s: { fields: { id: string; defaultValue?: unknown }[] }) =>
        s.fields.map(f => [f.id, f.defaultValue])));

    it('ne produit aucun constat de la Forge et préserve les identifiants', () => {
        expect(controlerLePilote(x.gameDriver, x.sheetTemplate)).toEqual([]);
        expect(x.gameDriver.id).toBe('custom-1793114851695');
        expect(x.sheetTemplate.id).toBe('tpl-1793114851695');
        expect(x.gameDriver.version).toBe(version);
        const ids = sections.flatMap((s: { fields: { id: string }[] }) => s.fields.map(f => f.id));
        expect(new Set(ids).size).toBe(ids.length);
    });

    it('lance une compétence de la fiche avec les plages du livre (p. 143)', () => {
        const jet = preparerLeJet(x.gameDriver.jet, { ...defauts, observation: 56 }, { champs: { aptitude: 'observation' } }, sections);
        expect(jet.avertissements).toEqual([]);
        expect(jet.echelle).toMatchObject({ chances: 56, particuliere: 3, significative: 11, echecTotal: 99 });
    });

    it('teste une caractéristique ×5, et une Rune telle quelle', () => {
        expect(preparerLeJet(x.gameDriver.jet, { ...defauts, con: 12 }, { champs: { aptitude: 'con' } }, sections).seuil).toBe(60);
        expect(preparerLeJet(x.gameDriver.jet, { ...defauts, rune_air: 60 }, { champs: { aptitude: 'rune_air' } }, sections).seuil).toBe(60);
    });

    it('ne propose pas les dégâts ni le rang d’action d’une arme comme aptitude', () => {
        const motif = new RegExp(x.gameDriver.jet.seuil[0].motif);
        expect(motif.test('arme1')).toBe(true);
        expect(motif.test('arme1_degats')).toBe(false);
        expect(motif.test('arme1_ra')).toBe(false);
        expect(motif.test('ra_dex')).toBe(true);
    });

    it('déclare les sept zones des coups localisés, hors du menu des aptitudes (p. 146)', () => {
        const zones = x.gameDriver.combat.coupsLocalises.zones;
        expect(Object.keys(zones)).toEqual(['jambe-droite', 'jambe-gauche', 'abdomen', 'poitrine', 'bras-droit', 'bras-gauche', 'tete']);
        expect(zones.tete).toEqual({ pv: 'pv_tete', armure: 'pa_tete', degats: 'degats_tete' });
        expect(defauts.degats_tete).toBe(0);
        const duJet = [x.gameDriver.jet.seuil[0].sectionId, ...(x.gameDriver.jet.seuil[0].sectionsSupplementaires ?? [])];
        expect(duJet).not.toContain('localisations');
    });

    it('déclare les armes de la feuille et les rangs d’action (RQ-A3, RQ-A4)', () => {
        const rq = x.gameDriver.jet.runequest;
        expect(rq.armes).toHaveLength(8);
        expect(rq.armes[0]).toEqual({ score: 'arme1', nom: 'arme1_nom', degats: 'arme1_degats', ra: 'arme1_ra', durabilite: 'arme1_durabilite', genre: 'melee' });
        expect(rq.armes.at(-1)).toMatchObject({ score: 'bouclier', durabilite: 'bouclier_pv', genre: 'bouclier' });
        expect(rq.bonusAuxDegats).toBe('bonus_degats');
        expect(x.gameDriver.combat.initiative).toEqual({ mode: 'rangs-d-action' });
        expect(x.gameDriver.combat.rangsDAction).toEqual({ mecanique: 'runequest', dex: 'dex', raDex: 'ra_dex', raTai: 'ra_tai' });
    });

    it('nomme le champ lancé, pour retrouver l’arme', () => {
        const jet = preparerLeJet(x.gameDriver.jet, { ...defauts, arme1: 65 }, { champs: { aptitude: 'arme1' } }, sections);
        expect(jet.runequest?.champ).toBe('arme1');
    });

    it('calcule les attributs de Vasana sur la fiche du pilote (RQ-A5, p. 54-59)', () => {
        const vasana = { ...defauts, for: 16, con: 12, tai: 10, dex: 11, int: 15, pou: 15, cha: 19 };
        const d = calculerLesDerives(x.gameDriver.jet.runequest.derives, vasana);
        const valeur = (cle: string) => d.lignes.find(l => l.cle === cle)?.calcule;
        expect(d.manquantes).toEqual([]);
        expect([valeur('pv-max'), valeur('bonus-degats'), valeur('enc-max'), valeur('zone-poitrine'), valeur('categorie-magie')]).toEqual([12, '+1D4', 14, 5, 10]);
        expect(d.lignes.filter(l => l.cle.startsWith('armes-')).map(l => l.calcule)).toEqual([5, 5, 5, 5]);
    });

    it('nomme la magie des deux cultes et la progression (RQ-A6)', () => {
        const rq = x.gameDriver.jet.runequest;
        expect(rq.magie.cultes.map((c: { pr: string; veneration: string }) => [c.pr, c.veneration])).toEqual([['points_de_rune', 'veneration'], ['points_de_rune_2', 'veneration_2']]);
        expect(rq.progression.runes).toHaveLength(16);
        expect(rq.progression.opposees).toContainEqual(['rune_stase', 'rune_mouvement']);
        expect(rq.progression.categories.competences_armes).toBe('mod_manipulation');
    });

    it('ajoute l’inspiration en cours au jet de l’aptitude inspirée, et à elle seule (RQ-A6, p. 236)', () => {
        const etat = { version: 1, situationTentee: true, malusDesRunes: {}, runesInspirees: [], coches: ['passion1'],
            inspiration: { source: 'passion1', sourceLibelle: 'Haine', genre: 'passion', niveau: 'reussite-speciale', aptitude: 'arme1', aptitudeLibelle: 'Épée large', bonus: 30 } };
        const fiche = { ...defauts, arme1: 65, esquive: 35, _gmos_runequest: etat };
        const inspire = preparerLeJet(x.gameDriver.jet, fiche, { champs: { aptitude: 'arme1' } }, sections);
        expect(inspire.seuil).toBe(95);
        expect(inspire.runequest?.explication).toContain('+ 30 inspiration (Haine)');
        expect(preparerLeJet(x.gameDriver.jet, fiche, { champs: { aptitude: 'esquive' } }, sections).seuil).toBe(35);
    });

    it.runIf(version === '2.7.0')('nomme les champs de la saison, présents sur la fiche (§ 320, p. 417-427)', () => {
        expect(x.gameDriver.jet.runequest.saison).toEqual({
            richesse: 'richesse_lunars', occupation: 'occupation', niveauDeVie: 'niveau_de_vie', age: 'age',
            revenuDeBase: 'revenu_de_base', rancon: 'rancon',
        });
        for (const champ of Object.values(x.gameDriver.jet.runequest.saison)) expect(champ in defauts, String(champ)).toBe(true);
    });

    it.runIf(version === '2.7.0')('déclare le combat spirituel et la Magie spirituelle sur les champs de la fiche (§ 315, § 316, p. 365-371)', () => {
        expect(x.gameDriver.combat.combatSpirituel).toEqual({
            mecanique: 'runequest', competence: 'combat_spirituel', pou: 'pou', cha: 'cha',
            pm: 'points_de_magie', pmMax: 'pm_max', degats: 'degats_spirituels', danse: 'danse_spirituelle',
            sorts: 'sorts_spirituels', limite: 'limite_magie_spirituelle', esprits: expect.any(Array),
        });
        expect(defauts.combat_spirituel).toBe(20);
        // Ce que David a ajouté dans l'application le 21/11 passe tel quel.
        expect(x.gameDriver.banniere).toBe('RuneQuest Band.jpg');
        expect(x.gameDriver.identiteVisuelle).toBeTruthy();
    });

    it.runIf(version === '2.7.0')('porte les douze esprits désincarnés et la table de la p. 165, aux moyennes du livre (§ 325, C10)', () => {
        const esprits = x.gameDriver.combat.combatSpirituel.esprits as EspritDuLivre[];
        expect(esprits.map(e => e.id)).toEqual(['table', 'animal', 'maladie', 'soins', 'cheval-des-rivieres', 'vegetal',
            'nature', 'fantome', 'nymphe', 'wyter', 'celle-qui-frappe-de-loin', 'fille-serpent', 'kogui']);
        const e = (id: string) => esprits.find(x => x.id === id)!;
        expect(saisieALaMoyenne(profilDeLEsprit(e('fantome')))).toEqual({ nom: 'Fantôme', pou: 14, cha: 10, competence: 70 });
        expect(saisieALaMoyenne(profilDeLEsprit(e('wyter'), { Taille: 'Temple mineur, clan ou régiment (250–1 000 membres)' })))
            .toMatchObject({ pou: 27, cha: 14, competence: 135 });
        expect(saisieALaMoyenne(profilDeLEsprit(e('celle-qui-frappe-de-loin'), { 'Phase de la lune': 'Pleine lune' })))
            .toMatchObject({ pou: 46, cha: 17, competence: 155 });
        expect(groupesDeVariantes(e('animal')).map(g => [g.groupe, g.variantes.length])).toEqual([['Espèce', 21], ['Puissance', 4]]);
        // La table D100 couvre 1 à 100 sans trou ni chevauchement.
        const plages = groupesDeVariantes(e('table'))[0].variantes.map(v => v.de!);
        expect(plages.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))).toEqual(Array.from({ length: 100 }, (_, i) => i + 1));
    });
});
