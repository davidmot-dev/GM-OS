/**
 * **Les douze États de Warhammer** — 30/12/2026, tâche T6 de
 * `documentation/Planning/2026-12-30-warhammer-jet-et-combat.md` (critère C22).
 *
 * Livre de base de la 4e édition, version française, p. 167-169 ; pages **imprimées** (PDF = imprimée
 * + 2). Le même État pris plusieurs fois additionne ses malus ; des États différents ne gardent que le
 * pire (p. 167).
 *
 * L'État vit sur le combattant (`statuses`), reconnu par son **nom français**. GM-OS compte le malus et
 * rappelle ce qui se joue en fin de Round ; il ne lance aucun de ces Tests et ne retire rien seul.
 */
export interface EtatDeWarhammer {
    nom: string;
    icone: string;
    /** « Soit vous l'êtes, soit vous ne l'êtes pas » (p. 167-169) : il ne se prend pas deux fois. */
    unique?: true;
    /** Le malus d'un État ; `quand` le limite à certains Tests. Sans lui, il vaut pour tous. */
    malus?: { points: number; quand?: string };
    /** Ce que gagne celui qui l'attaque. Ne se multiplie jamais. */
    contreLui?: string;
    /** Ce qui se joue à la fin du Round. */
    finDuRound?: string;
}

export const ETATS_DE_WARHAMMER: readonly EtatDeWarhammer[] = [
    { nom: 'À Terre', icone: '⏬', unique: true, malus: { points: -20, quand: 'déplacement' }, contreLui: '+20 au Corps à corps' },
    { nom: 'Assourdi', icone: '🔇', malus: { points: -10, quand: 'ouïe' }, contreLui: '+10 par le flanc ou par derrière', finDuRound: 'un État retiré, sauf au premier Round' },
    { nom: 'Aveuglé', icone: '🕶️', malus: { points: -10, quand: 'vue' }, contreLui: '+10 au Corps à corps', finDuRound: 'un État retiré, à partir du prochain Round' },
    { nom: 'Brisé', icone: '😱', malus: { points: -10 }, finDuRound: 'Test de Calme s’il n’est pas Engagé, un État par DR en plus ; caché tout le Round, un État retiré' },
    { nom: 'Empêtré', icone: '🕸️', malus: { points: -10, quand: 'déplacement' } },
    { nom: 'Empoisonné', icone: '🤢', malus: { points: -10 }, finDuRound: '1 Point de Blessure perdu par État, sans réduction ; puis Test de Résistance' },
    { nom: 'En flammes', icone: '🔥', finDuRound: '1d10 Points de Blessure, + 1 par État en plus, moins le Bonus d’Endurance et l’armure la plus faible, 1 au moins' },
    { nom: 'Exténué', icone: '🔋', malus: { points: -10 } },
    { nom: 'Hémorragique', icone: '🩸', malus: { points: -10, quand: 'résister à une infection' }, finDuRound: '1 Point de Blessure perdu par État, sans réduction ; à 0, Inconscient et 10 % de risque de mourir par État' },
    { nom: 'Inconscient', icone: '💤', unique: true, contreLui: 'touché d’office, à la zone choisie, avec une Blessure critique' },
    { nom: 'Sonné', icone: '💫', malus: { points: -10 }, contreLui: '+1 Avantage au Corps à corps, avant l’attaque', finDuRound: 'Test de Résistance, un État par DR en plus' },
    { nom: 'Surpris', icone: '❗', unique: true, contreLui: '+20 au Corps à corps, et il ne se défend pas', finDuRound: 'l’État est retiré' },
];

/** Un État porté, et combien de fois. */
export interface EtatPorte extends EtatDeWarhammer {
    niveau: number;
}

const cle = (nom: string) => nom.trim().toLowerCase();

/** L'État du livre sous ce nom, ou rien : une étiquette posée à la main n'est pas une règle. */
export function etatDeWarhammer(nom: string): EtatDeWarhammer | undefined {
    return ETATS_DE_WARHAMMER.find(e => cle(e.nom) === cle(nom));
}

/** Les États qu'un combattant porte, comptés, dans l'ordre du livre. */
export function etatsPortes(statuts: readonly { name: string }[] | undefined): EtatPorte[] {
    return ETATS_DE_WARHAMMER.flatMap(etat => {
        const n = (statuts ?? []).filter(s => cle(s.name) === cle(etat.nom)).length;
        return n ? [{ ...etat, niveau: etat.unique ? 1 : n }] : [];
    });
}

/** Le malus de cet État, tous ses niveaux comptés ; 0 quand il n'en donne pas. */
export function malusDeLEtat(etat: EtatPorte): number {
    return (etat.malus?.points ?? 0) * etat.niveau;
}

/** « Exténué 2 », « À Terre ». */
export function nommerLEtat(etat: EtatPorte): string {
    return etat.niveau > 1 ? `${etat.nom} ${etat.niveau}` : etat.nom;
}

/**
 * Le malus au Test (C22) : le pire des États qui s'appliquent, jamais leur somme. Un malus qui vaut pour
 * tous les Tests compte d'office ; un malus limité (vue, ouïe, déplacement) attend que le meneur dise
 * que ce Test en est un. `reglages` porte ses choix, dans les deux sens.
 */
export function malusDesEtats(
    etats: readonly EtatPorte[], reglages: Readonly<Record<string, boolean>> = {},
): { points: number; etat?: string } {
    return etats
        .filter(e => reglages[e.nom] ?? (!!e.malus && !e.malus.quand))
        .reduce<{ points: number; etat?: string }>((pire, e) => {
            const points = malusDeLEtat(e);
            return points < pire.points ? { points, etat: nommerLEtat(e) } : pire;
        }, { points: 0 });
}
