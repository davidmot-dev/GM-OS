/** Diffractions obsidionales p. 129–135. Les pistes de faction restent distinctes de la Traque globale. */
export const exiger = (v, message = 'Données des Sources invalides.') => { if (!v) throw new Error(message); };
export const copier = v => JSON.parse(JSON.stringify(v));
export const entier = (v, min = 0, max = 100_000) => Number.isSafeInteger(v) && v >= min && v <= max;
export const identifiant = v => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(v) && !Object.hasOwn(Object.prototype, v) && v !== 'prototype';
export const texte = (v, max = 2000) => typeof v === 'string' && v.length <= max;
export const seulement = (v, cles) => !!v && typeof v === 'object' && !Array.isArray(v)
    && [Object.prototype, null].includes(Object.getPrototypeOf(v)) && Object.keys(v).every(k => cles.includes(k));
export const ATOUTS = Object.freeze({
    'assets.life.asylum': 'Asile', 'assets.life.infirmary': 'Infirmerie', 'assets.life.creed': 'Credo', 'assets.life.legends': 'Légendes',
    'assets.erudition.library': 'Bibliothèque', 'assets.erudition.files': 'Fichier', 'assets.erudition.laboratory': 'Laboratoire', 'assets.erudition.informants': 'Informateurs',
    'assets.social.false_identities': 'Fausses identités', 'assets.social.staff': 'Personnel', 'assets.social.expert': 'Expert', 'assets.social.unity': 'Unité',
    'assets.technical.passages': 'Passages', 'assets.technical.workshop': 'Atelier', 'assets.technical.clean_room': 'Salle blanche', 'assets.technical.observatory': 'Observatoire',
    'assets.soul.museum': 'Musée', 'assets.soul.interrogation_room': 'Chambre d’interrogation', 'assets.soul.truth_fragments': 'Fragments de vérité', 'assets.soul.refuge': 'Refuge',
    'assets.action.armory': 'Armurerie', 'assets.action.vehicles': 'Véhicules', 'assets.action.access_level': 'Accréditation', 'assets.action.fortifications': 'Fortifications',
    'assets.status.capital': 'Capital', 'assets.status.standing': 'Statut', 'assets.status.network': 'Réseau', 'assets.status.front_companies': 'Sociétés écrans',
});
export const FACTIONS = [['goran', 'Goran'], ['dragomir', 'Dragomir'], ['borgo', 'Borgo'], ['dargan', 'Dargaň'], ['strigoi', 'Strigoï'],
    ['administration', 'Administration'], ['libus', 'Population de Libuš'], ['josefov', 'Josefov']];
export const EXEMPLES = [
    { id: 'doga', nom: 'École Doga', atout: 'assets.erudition.library', gain: 1, marque: 'dragomir', exclusion: '',
        conditions: 'Accès à l’école, à sa bibliothèque et à ses professeurs.', reference: 'Diffractions p. 130' },
    { id: 'cube', nom: 'Le Cube', atout: 'assets.erudition.files', gain: 2, marque: 'administration', exclusion: '',
        conditions: 'Survie, difficulté = niveau de Fichier, pour se repérer. Échec : une heure perdue par marge d’échec. À résoudre par la Loi.', reference: 'Diffractions p. 130' },
    { id: 'stojan', nom: 'Laboratoire Stojan', atout: 'assets.erudition.laboratory', gain: 1, marque: 'borgo', exclusion: '',
        conditions: 'Forêt : Ténèbres opposées à la plus haute Lumière ; les conséquences et l’éventuel Autre de classe 6 restent à résoudre par la Loi.', reference: 'Diffractions p. 131' },
    { id: 'imprimerie', nom: 'Imprimerie Libušska', atout: 'assets.social.false_identities', gain: 1, marque: 'strigoi', exclusion: 'dragomir',
        conditions: 'Marqué Strigoï (p. 135) ; Exclusion Dragomir selon l’exemple explicite p. 129.', reference: 'Diffractions p. 129 et 135' },
];
export function validerPiste(p) {
    exiger(seulement(p, ['traque', 'sequelles']) && entier(p.traque) && entier(p.sequelles, 0, p.traque), 'Piste invalide : la Traque ne descend pas sous ses points permanents.');
}
export function disponible(source, factions) {
    return source.controle && (!source.exclusion || factions.find(f => f.id === source.exclusion)?.cabale.traque < 5);
}
export function contribution(source, factions) { return disponible(source, factions) ? source.gain : 0; }
export function contributions(sources, factions) {
    const total = {}; for (const s of sources) total[s.atout] = (total[s.atout] ?? 0) + contribution(s, factions); return total;
}
export function effetFaveur(piste, grande) {
    validerPiste(piste);
    return grande ? { traque: piste.traque, sequelles: Math.max(0, piste.sequelles - 1) }
        : { traque: Math.max(piste.sequelles, piste.traque - 2), sequelles: piste.sequelles };
}
export function payerFaveur(contacts, affectations, factions, indices, grande, perdu) {
    exiger(Array.isArray(indices) && indices.length > 0 && new Set(indices).size === indices.length, 'Sélectionner des Contacts distincts.');
    const selection = indices.map(i => contacts.find(c => c.i === i));
    exiger(selection.every(c => c && !c.perdu && c.points > 0), 'Contact absent, perdu ou sans Faveurs.');
    const faction = affectations.find(a => a.i === indices[0])?.faction;
    exiger(faction && indices.every(i => affectations.find(a => a.i === i)?.faction === faction), 'Les Contacts doivent appartenir à la même faction.');
    exiger(factions.find(f => f.id === faction)?.cabale.traque < 5, 'Traque de faction à 5 ou plus : Contacts indisponibles.');
    let reste = grande ? 3 : 1;
    exiger(selection.reduce((s, c) => s + c.points, 0) >= reste, 'Faveurs insuffisantes.');
    const patch = {}, contributeurs = [];
    for (const c of selection) {
        const pris = Math.min(c.points, reste); if (!pris) continue;
        contributeurs.push(c.i); patch[`network.contacts.${c.i}.favours`] = c.points - pris; reste -= pris;
    }
    exiger(grande ? contributeurs.includes(perdu) : perdu === null, 'Choisir le Contact perdu parmi ceux qui paient effectivement.');
    if (grande) patch[`network.contacts.${perdu}.favours`] = 0;
    return { faction, patch, perdu: grande ? perdu : null, contributeurs };
}
