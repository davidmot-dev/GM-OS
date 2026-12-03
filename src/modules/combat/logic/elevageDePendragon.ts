import { champsDEtat, TABLE_DES_CHEVAUX, type EmplacementDeCheval, type LigneDeCheval } from './ecurieDePendragon';

/**
 * **L'élevage des chevaux de Pendragon** — 03/12/2026, à la demande de David (« ok fait l'élevage ») ;
 * spécification `documentation/Planning/2026-12-03-elevage-pendragon.md`, registre § 312.
 * Livre du joueur p. 184-187 (PDF = imprimée + 4) ; le Livre du Maître n'en dit rien.
 *
 * Le livre ne donne **aucune règle de fécondité** : la naissance est une décision du meneur, qui choisit
 * le type et la robe du poulain (décision de David, 03/12) ; l'écurie refuse seulement ce que le livre
 * interdit (p. 184), et la personnalité s'hérite par la règle du livre (p. 187).
 */

/** La table 10.5, p. 186 : 1D20. Sans effet mécanique, optionnelle. */
export const TABLE_10_5: readonly { trait: string; commentaire: string }[] = [
    { trait: 'Loyal', commentaire: 'Répond à l’appel et est prêt à tout pour plaire à son humain préféré' },
    { trait: 'Volontaire', commentaire: 'Ne rechigne jamais à exécuter une requête raisonnable et se montre très patient' },
    { trait: 'Doux', commentaire: 'Particulièrement adapté aux cavaliers jeunes et timides' },
    { trait: 'Affectueux', commentaire: 'Salue toujours son maître, adore les câlins et caresses' },
    { trait: 'Stoïque', commentaire: 'D’un tempérament calme et égal, ne s’effraie presque jamais' },
    { trait: 'Alerte', commentaire: 'Toujours à l’affût, n’est presque jamais pris par surprise' },
    { trait: 'Résilient', commentaire: 'Récupère rapidement après le travail' },
    { trait: 'Prudent', commentaire: 'N’a pas tendance à trébucher ni briser des objets' },
    { trait: 'Marqué par les fées', commentaire: 'Entouré d’une aura surnaturelle' },
    { trait: 'Intelligent', commentaire: 'Semble plus capable de raisonner et d’apprendre que les autres chevaux' },
    { trait: 'Agressif', commentaire: 'Attaquera des ennemis de son propre chef' },
    { trait: 'Courageux', commentaire: 'Charge tête baissée au mépris des risques' },
    { trait: 'Têtu', commentaire: 'Remettra en cause les décisions du cavalier' },
    { trait: 'Malicieux', commentaire: 'Renverse les piquets des tentes, libère les autres chevaux, vole des objets' },
    { trait: 'Glouton', commentaire: 'Essaiera de manger à la moindre occasion, même inappropriée' },
    { trait: 'Nerveux', commentaire: 'Est facilement effrayé de manière imprévisible' },
    { trait: 'Mordeur', commentaire: 'Mord les gens et les chevaux à la moindre occasion' },
    { trait: 'Destructeur', commentaire: 'Un rongeur de box, briseur d’équipement, une plaie pour son propriétaire' },
    { trait: 'Maladroit', commentaire: 'A tendance à trébucher et à se blesser lui-même ou à blesser les autres' },
    { trait: 'Rebelle', commentaire: 'Essaiera de désarçonner son cavalier à la moindre occasion' },
];

export const TRAITS_DE_CHEVAL: readonly string[] = TABLE_10_5.map(l => l.trait);

/**
 * La personnalité d'un cheval (p. 187) : 1D3 tirages sur la table 10.5. Les traits restent **distincts** :
 * un doublon se relance (choix de la spécification, 03/12). `de(faces)` lance un dé.
 */
export function tirerLaPersonnalite(de: (faces: number) => number): string[] {
    const nombre = Math.min(3, Math.max(1, de(3)));
    const traits: string[] = [];
    for (let essais = 0; traits.length < nombre && essais < 100; essais++) {
        const t = TABLE_10_5[Math.min(20, Math.max(1, de(20))) - 1]!.trait;
        if (!traits.includes(t)) traits.push(t);
    }
    return traits;
}

/** Un poulain hérite de chaque trait d'un parent sur 1D6 de 1 à 3 (p. 187) ; un trait commun ne compte qu'une fois. */
export function heriterLaPersonnalite(parents: readonly (readonly string[])[], de: (faces: number) => number): { traits: string[]; jets: { trait: string; d6: number; transmis: boolean }[] } {
    const jets: { trait: string; d6: number; transmis: boolean }[] = [];
    for (const trait of new Set(parents.flat())) {
        const d6 = de(6);
        jets.push({ trait, d6, transmis: d6 <= 3 });
    }
    return { traits: jets.filter(j => j.transmis).map(j => j.trait), jets };
}

/** La personnalité écrite sur la fiche : les traits séparés par « ; ». */
export const ecrireLaPersonnalite = (traits: readonly string[]) => traits.join(' ; ');
export const lireLaPersonnalite = (texte: unknown): string[] =>
    String(texte ?? '').split(/[;,]/).map(t => t.trim()).filter(t => t.length > 0);

export interface Robe {
    nom: string;
    /** Gloire passive par an, une fois par couleur possédée (p. 186). */
    gloire: number;
    /** Ce que dit le livre de son prix (coûts comparés, Période de l'Enfant-Roi, p. 186). */
    prix: string;
    sens: string;
}

/** Les robes, p. 185-186. */
export const ROBES: readonly Robe[] = [
    { nom: 'Alezan', gloire: 15, prix: '+15 £', sens: 'Couleur de haute stature, monture royale' },
    { nom: 'Bai', gloire: 0, prix: 'prix courant', sens: 'La plus courante ; tempérament fougueux, la guerre' },
    { nom: 'Blanc', gloire: 50, prix: 'jamais à vendre : un cadeau somptueux', sens: 'Pureté et divinité ; Guenièvre monte un cheval blanc' },
    { nom: 'Crème', gloire: 0, prix: 'difficile à trouver (prix d’un palomino)', sens: 'Chevaux de fées, présages de mort' },
    { nom: 'Dun', gloire: 0, prix: 'moins cher que le bai', sens: 'Modeste ; signe de pauvreté ou d’humilité' },
    { nom: 'Gris', gloire: 25, prix: '+25 £', sens: 'Grands conquérants, prisé des rois' },
    { nom: 'Noir', gloire: 0, prix: 'la moins chère', sens: 'Famine et peste ; personnalités malfaisantes' },
    { nom: 'Palomino', gloire: 5, prix: '+5 £', sens: 'Dorée, parfois synonyme de richesse ; minimum d’un niveau de vie Somptueux' },
];

export const robeNommee = (nom: unknown): Robe | undefined => {
    const n = String(nom ?? '').trim().toLowerCase();
    return ROBES.find(r => r.nom.toLowerCase() === n);
};

/** La Gloire passive des robes possédées : une fois par couleur, quel que soit leur nombre (p. 186). */
export function gloireDesRobes(robes: readonly unknown[]): { total: number; detail: { robe: string; gloire: number }[] } {
    const couleurs = [...new Set(robes.map(r => robeNommee(r)).filter((r): r is Robe => !!r && r.gloire > 0))];
    return { total: couleurs.reduce((s, r) => s + r.gloire, 0), detail: couleurs.map(r => ({ robe: r.nom, gloire: r.gloire })) };
}

/** Le dressage unique, p. 185 : chaque tour ajoute 25 % au prix. */
export const TOURS: readonly string[] = [
    'S’approche à l’appel', 'S’assoit', 'Se tient debout sur les pattes arrière', 'Exécute une roulade sur commande', 'Danse', 'Compte en tapant du sabot',
];
export const surcoutDesTours = (n: number) => `+${25 * Math.max(0, n)} %`;
export const lireLesTours = (texte: unknown): string[] => lireLaPersonnalite(texte).filter(t => TOURS.includes(t));

/** Où en est un cheval de son âge (p. 184). */
export function etapeDeLAge(age: number | null): string {
    if (age === null || !Number.isFinite(age)) return 'âge inconnu';
    if (age < 3) return 'trop jeune pour le dressage';
    if (age < 4) return 'dressage léger';
    if (age < 5) return 'mature : dressage complet';
    if (age < 6) return 'prêt pour la monte (un an de dressage)';
    if (age < 8) return 'sûr au combat (deux ans de dressage)';
    if (age < 15) return 'à son sommet (vers 8 ans)';
    if (age < 20) return 'en déclin (vers 15 ans)';
    return 'exempté de travaux lourds (20 ans)';
}

export type FamilleDeCheval = 'destrier' | 'amble' | 'autre';

/** La famille d'élevage d'un type : les destriers (chevaux de combat), les chevaux à l'amble, les autres (p. 184). */
export function familleDuType(t: LigneDeCheval | null | undefined): FamilleDeCheval {
    if (!t) return 'autre';
    if (t.entraine) return 'destrier';
    return /amble/i.test(t.commentaire) ? 'amble' : 'autre';
}

/** La famille d'un cheval de la fiche : le destrier, sans type écrit, est un cheval de combat. */
export function familleDuCheval(c: { type: LigneDeCheval | null; entraine: boolean }): FamilleDeCheval {
    return c.entraine ? 'destrier' : familleDuType(c.type);
}

/**
 * Le type choisi pour un poulain est-il permis (p. 184) ? Un destrier ne naît que de deux destriers, un
 * cheval à l'amble que de deux chevaux à l'amble. `null` si permis, sinon la raison.
 */
export function typeDuPoulainRefuse(type: string, familles: readonly FamilleDeCheval[]): string | null {
    const t = TABLE_DES_CHEVAUX.find(l => l.nom === type);
    if (!t) return 'Type de cheval inconnu des tables 10.2 à 10.4.';
    const famille = familleDuType(t);
    if (famille === 'destrier' && !familles.every(f => f === 'destrier'))
        return 'Les destriers ne peuvent être engendrés que par des destriers (p. 184).';
    if (famille === 'amble' && !familles.every(f => f === 'amble'))
        return 'Les chevaux allant à l’amble ne peuvent provenir que de chevaux similaires (p. 184).';
    return null;
}

/** Ce que la fiche dit de l'élevage d'un cheval : robe, âge et son étape, personnalité, tours. */
export function lireLElevage(champs: Record<string, unknown>, e: EmplacementDeCheval) {
    const c = champsDEtat(e);
    const age = String(champs[c.age] ?? '').trim() === '' ? null : Math.trunc(Number(champs[c.age]));
    const ageLu = age !== null && Number.isFinite(age) ? age : null;
    return {
        robe: robeNommee(champs[c.robe])?.nom ?? '',
        age: ageLu, etape: etapeDeLAge(ageLu),
        personnalite: lireLaPersonnalite(champs[c.personnalite]),
        tours: lireLesTours(champs[c.tours]),
    };
}
