import { describe, it, expect } from 'vitest';
import { estUnRefusDeRepetition, fermerLeJson, finDuPremierJson, lireLeFluxJusquAuJson } from './repriseDuJsonEnFlux';

/**
 * Ce que ces tests protègent : **un JSON complet suivi de blancs sans fin se
 * récupère** au lieu de faire perdre un groupe entier de la Forge (pilote de
 * Maléfices, 2026-12-09 : HTTP 500 « token repeat limit reached »).
 */
describe('la fin du premier JSON', () => {
    it('trouve la fin d’un objet suivi de la queue de blancs relevée', () => {
        const json = '{"driver":{"dice":{"defaultDice":"1d20"},"jet":{"critique":1,"complication":20}}}';
        const texte = json + '\n    \n    \n    \n    ';
        expect(finDuPremierJson(texte)).toBe(json.length);
        expect(JSON.parse(texte.slice(0, finDuPremierJson(texte)!))).toBeTruthy();
    });

    it('ne compte pas les accolades dans une chaîne, ni un guillemet échappé', () => {
        const json = '{"a":"une } et un \\" et une {","b":[1,{"c":"]"}]}';
        expect(finDuPremierJson(json + '   ')).toBe(json.length);
    });

    it('rend null tant que l’objet n’est pas fermé', () => {
        expect(finDuPremierJson('{"a":{"b":1}')).toBeNull();
        expect(finDuPremierJson('   ')).toBeNull();
    });

    it('ignore ce qui précède la première ouverture, et sait lire un tableau', () => {
        expect(finDuPremierJson('```json\n[1,2]\n```')).toBe('```json\n[1,2]'.length);
    });
});

describe('fermer un JSON interrompu', () => {
    it('ajoute l’accolade que le modèle n’a jamais écrite (relevé réel du 09/12)', () => {
        // Le groupe `jet` de Maléfices : `driver` est fermé, l'objet extérieur ne l'est pas.
        const recu = '{"driver":{"dice":{"defaultDice":"1d20"},"jet":{"modificateurDuSeuil":{"min":-3,"max":3}}}'
            + '\n\n\n    \n    \n    ';
        const ferme = fermerLeJson(recu);
        expect(ferme?.fermetures).toBe(1);
        expect(JSON.parse(ferme!.json).driver.jet.modificateurDuSeuil.max).toBe(3);
    });

    it('ne devine jamais une valeur : chaîne ouverte, virgule ou deux-points finaux', () => {
        expect(fermerLeJson('{"a":"texte coup')).toBeNull();
        expect(fermerLeJson('{"a":1,')).toBeNull();
        expect(fermerLeJson('{"a":')).toBeNull();
    });

    it('referme tableaux et objets dans le bon ordre', () => {
        expect(fermerLeJson('{"a":[{"b":"}"},2')?.json).toBe('{"a":[{"b":"}"},2]}');
    });
});

describe('le refus qui déclenche la reprise', () => {
    it('reconnaît le refus d’Ollama, et rien d’autre', () => {
        expect(estUnRefusDeRepetition('{"error":"prediction aborted, token repeat limit reached"}')).toBe(true);
        expect(estUnRefusDeRepetition('{"error":"model not found"}')).toBe(false);
    });
});

/** Un flux d'Ollama : une ligne JSON par morceau, découpée n'importe où. */
function fluxDe(morceaux: string[], suiteInfinie = false): { flux: ReadableStream<Uint8Array>; annule: () => boolean } {
    const encodeur = new TextEncoder();
    let annule = false;
    let i = 0;
    const flux = new ReadableStream<Uint8Array>({
        pull(controleur) {
            if (i < morceaux.length) controleur.enqueue(encodeur.encode(morceaux[i++]));
            else if (suiteInfinie) controleur.enqueue(encodeur.encode(JSON.stringify({ message: { content: '\n    ' } }) + '\n'));
            else controleur.close();
        },
        cancel() { annule = true; },
    });
    return { flux, annule: () => annule };
}

const ligne = (content: string) => JSON.stringify({ message: { content } }) + '\n';

describe('la lecture du flux', () => {
    it('coupe le flux dès que le JSON est fermé, même si la queue ne finit jamais', async () => {
        const tout = ligne('{"jet":{"seuil":') + ligne('[1,2]') + ligne('}}');
        // Découpé au milieu d'une ligne, comme le réseau le fait.
        const { flux, annule } = fluxDe([tout.slice(0, 7), tout.slice(7, 30), tout.slice(30)], true);
        const lu = await lireLeFluxJusquAuJson(flux.getReader());
        expect(lu).toEqual({ contenu: '{"jet":{"seuil":[1,2]}}', complet: true, fermetures: 0 });
        expect(annule()).toBe(true);
    });

    it('coupe la queue de blancs sans attendre le plafond, et ferme ce qui manque', async () => {
        const { flux, annule } = fluxDe([ligne('{"driver":{"jet":{"critique":1}}')], true);
        const lu = await lireLeFluxJusquAuJson(flux.getReader());
        expect(lu).toEqual({ contenu: '{"driver":{"jet":{"critique":1}}}', complet: true, fermetures: 1 });
        expect(annule()).toBe(true);
    });

    it('rend ce qui est venu, sans prétendre à un JSON complet, si le flux s’arrête avant', async () => {
        const { flux } = fluxDe([ligne('{"jet":'), 'ligne illisible\n']);
        expect(await lireLeFluxJusquAuJson(flux.getReader())).toEqual({ contenu: '{"jet":', complet: false, fermetures: 0 });
    });
});
