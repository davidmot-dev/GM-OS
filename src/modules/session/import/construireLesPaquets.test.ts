import { describe, it, expect } from 'vitest';
import { construireLesPaquets, retirerLesLignesRepetees, type ChoixDImport, type PageLue } from './construireLesPaquets';

/** Une page dont l'image se reconnaît : le contenu du Blob n'est jamais lu ici. */
const page = (n: number, plus: Partial<PageLue> = {}): PageLue => ({
    page: n, image: new Blob([`image ${n}`]), largeur: 1000, hauteur: 1400, lignes: [`Carte ${n}`], ...plus,
});
const pages = (n: number) => Array.from({ length: n }, (_, i) => page(i + 1));
const choix = (plus: Partial<ChoixDImport> = {}): ChoixDImport => ({
    nom: 'Oracle', ecartees: new Set(), dos: null, debutsDeCategorie: [], ...plus,
});
const numeros = (p: { cartes: { page: number }[] }) => p.cartes.map(c => c.page);

describe('les cartes (C1, C2)', () => {
    it('fait une carte par page, dans l’ordre', () => {
        const lues = pages(4);
        const [paquet, ...reste] = construireLesPaquets(lues, choix());
        expect(reste).toEqual([]);
        expect(paquet.nom).toBe('Oracle');
        expect(numeros(paquet)).toEqual([1, 2, 3, 4]);
        expect(paquet.cartes[2].image).toBe(lues[2].image);
    });

    it('retire les pages écartées et la page du dos', () => {
        const lues = pages(5);
        const [paquet] = construireLesPaquets(lues, choix({ ecartees: new Set([2]), dos: { page: 5 } }));
        expect(numeros(paquet)).toEqual([1, 3, 4]);
        expect(paquet.dos).toBe(lues[4].image);
    });

    it('prend le dos d’un fichier à part, ou n’en rend aucun', () => {
        const image = new Blob(['dos']);
        expect(construireLesPaquets(pages(2), choix({ dos: { image } }))[0].dos).toBe(image);
        expect(construireLesPaquets(pages(2), choix())[0].dos).toBeNull();
    });

    it('ne rend aucun paquet quand il ne reste aucune carte', () => {
        expect(construireLesPaquets(pages(2), choix({ ecartees: new Set([1]), dos: { page: 2 } }))).toEqual([]);
    });
});

describe('un paquet par catégorie (C4)', () => {
    it('coupe aux débuts de catégorie, avec le même dos', () => {
        const paquets = construireLesPaquets(pages(6), choix({
            dos: { page: 1 },
            debutsDeCategorie: [{ page: 5, nom: 'Objets' }, { page: 2, nom: ' Lieux ' }],
        }));
        expect(paquets.map(p => [p.nom, numeros(p)])).toEqual([
            ['Oracle · Lieux', [2, 3, 4]],
            ['Oracle · Objets', [5, 6]],
        ]);
        expect(paquets[0].dos).toBe(paquets[1].dos);
    });

    it('garde au nom de l’import les cartes d’avant la première catégorie', () => {
        const paquets = construireLesPaquets(pages(3), choix({ debutsDeCategorie: [{ page: 3, nom: 'Lieux' }] }));
        expect(paquets.map(p => [p.nom, numeros(p)])).toEqual([['Oracle', [1, 2]], ['Oracle · Lieux', [3]]]);
    });

    it('réunit une catégorie reprise plus loin sous le même nom', () => {
        const paquets = construireLesPaquets(pages(4), choix({
            debutsDeCategorie: [{ page: 1, nom: 'Lieux' }, { page: 2, nom: 'Objets' }, { page: 4, nom: 'Lieux' }],
        }));
        expect(paquets.map(p => [p.nom, numeros(p)])).toEqual([['Oracle · Lieux', [1, 4]], ['Oracle · Objets', [2, 3]]]);
    });

    it('commence une catégorie même si sa première page est écartée', () => {
        const paquets = construireLesPaquets(pages(3), choix({
            ecartees: new Set([2]), debutsDeCategorie: [{ page: 2, nom: 'Lieux' }],
        }));
        expect(paquets.map(p => [p.nom, numeros(p)])).toEqual([['Oracle', [1]], ['Oracle · Lieux', [3]]]);
    });

    it('ignore un nom de catégorie vide', () => {
        const paquets = construireLesPaquets(pages(2), choix({ debutsDeCategorie: [{ page: 2, nom: '  ' }] }));
        expect(paquets.map(p => p.nom)).toEqual(['Oracle']);
    });
});

describe('le format, déduit de la première carte', () => {
    const forme = (largeur: number, hauteur: number) => {
        const [p] = construireLesPaquets([page(1, { largeur, hauteur })], choix());
        return [p.format, p.orientation];
    };
    it('distingue poker et tarot, portrait et paysage', () => {
        expect(forme(1000, 1400)).toEqual(['poker', 'portrait']);
        expect(forme(1000, 1727)).toEqual(['tarot', 'portrait']);
        expect(forme(1400, 1000)).toEqual(['poker', 'landscape']);
        expect(forme(1727, 1000)).toEqual(['tarot', 'landscape']);
    });
    it('regarde la première carte gardée, pas la page écartée', () => {
        const lues = [page(1, { largeur: 2000, hauteur: 1000 }), page(2)];
        expect(construireLesPaquets(lues, choix({ ecartees: new Set([1]) }))[0].orientation).toBe('portrait');
    });
});

describe('le texte des cartes', () => {
    it('retire les lignes répétées sur presque toutes les pages', () => {
        const lues = [1, 2, 3].map(n => page(n, { lignes: ['Acheté par X', ` Titre ${n} `, ''] }));
        expect(construireLesPaquets(lues, choix())[0].cartes.map(c => c.texte)).toEqual(['Titre 1', 'Titre 2', 'Titre 3']);
    });
    it('ne juge rien répété sur moins de trois pages', () => {
        expect(retirerLesLignesRepetees([['Même'], ['Même']])).toEqual(['Même', 'Même']);
    });
});
