import fs from 'node:fs';
import AdmZip from 'adm-zip';
import { describe, expect, it } from 'vitest';
import { modulesDuPilote } from '../../src/modules/modulesDuJeu/catalogue';
import { SessionOSModuleSchema } from '../../src/types/schemas';
describe('livraison Pendragon 2.3.0', () => {
    it('conserve le pilote et le gabarit et ne change que version et références de modules', () => {
        const lire = (v: string) => JSON.parse(new AdmZip(fs.readFileSync(`Export Dirvers/corriges/Pendragon-${v}.gmos-driver`)).readAsText('state.json'));
        const avant = lire('2.2.0'), apres = lire('2.3.0'), pilote = structuredClone(apres.gameDriver);
        expect(pilote.modulesDuJeu.map((m: { id: string }) => m.id)).toEqual(['pendragon-hiver', 'pendragon-passions', 'pendragon-honneur']);
        expect(modulesDuPilote(pilote).modules.map(m => m.disponibilite)).toEqual(['pret', 'pret', 'pret']);
        expect(SessionOSModuleSchema.safeParse({ customGameDrivers: [pilote] }).success).toBe(true);
        delete pilote.modulesDuJeu; pilote.version = '2.2.0'; expect(pilote).toEqual(avant.gameDriver); expect(apres.sheetTemplate).toEqual(avant.sheetTemplate);
    });
});
describe('livraison Pendragon 2.4.0', () => {
    it('ajoute les trois entrées sans réécrire la fiche ni les références déjà livrées', () => {
        const lire = (v: string) => JSON.parse(new AdmZip(fs.readFileSync(`Export Dirvers/corriges/Pendragon-${v}.gmos-driver`)).readAsText('state.json'));
        const avant = lire('2.3.0'), apres = lire('2.4.0'), pilote = structuredClone(apres.gameDriver);
        expect(pilote.modulesDuJeu.slice(-3).map((m: { id: string }) => m.id)).toEqual(['pendragon-ecurie', 'pendragon-famille', 'pendragon-cour']);
        expect(modulesDuPilote(pilote).modules.map(m => m.disponibilite)).toEqual(Array(6).fill('pret'));
        expect(SessionOSModuleSchema.safeParse({ customGameDrivers: [pilote] }).success).toBe(true);
        pilote.modulesDuJeu = pilote.modulesDuJeu.slice(0, -3); pilote.version = '2.3.0'; expect(pilote).toEqual(avant.gameDriver); expect(apres.sheetTemplate).toEqual(avant.sheetTemplate);
    });
});
