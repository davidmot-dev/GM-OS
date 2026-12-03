import { z } from 'zod';
import { baseSchema, baseVide, charge, de, entier, exigerMJ, identifiant, lire, migrer, noter, preparer, refletCommande, refletDe, terminer, type Commande, type Contexte, type Lecteur } from './commun';
import { armureNommee, avertissementDuHarnois, EMPLACEMENTS, champsDEtat, caracteristiquesDuDestrier, epuisement, guerisonDuCheval, lireLeCheval, montureDuJour, pansage, TABLE_DES_CHEVAUX, MONTURE_DU_JOUR } from '../../../src/modules/combat/logic/ecurieDePendragon';
import { blesserLeDestrier, lireLeDestrier, semaineDuCheval } from '../../../src/modules/combat/logic/destrierDePendragon';
import { premiersSoins } from '../../../src/modules/combat/logic/soinsDePendragon';
import { jugerPendragon } from '../../../src/modules/dice/systemes/pendragon';
import {
    ecrireLaPersonnalite, etapeDeLAge, familleDuCheval, familleDuType, heriterLaPersonnalite, lireLaPersonnalite, robeNommee, tirerLaPersonnalite,
    lireLElevage, TOURS, typeDuPoulainRefuse,
} from '../../../src/modules/combat/logic/elevageDePendragon';

/*
  L'élevage (03/12/2026, « ok fait l'élevage » ; registre § 312, spécification 2026-12-03-elevage-pendragon.md).
  Les poulains vivent ici jusqu'à leur placement sur une ligne de la fiche (décision de David) ; robe, âge,
  personnalité et tours des cinq chevaux s'écrivent sur la fiche par le reçu habituel. Les champs par défaut
  gardent valides les registres d'avant.
*/
const poulainSchema = z.object({
    id: identifiant, personnageId: identifiant, nom: z.string().min(1).max(200), type: z.string().min(1).max(200),
    robe: z.string().max(50), age: entier.min(0).max(40), personnalite: z.array(z.string().max(100)).max(20),
    tours: z.array(z.string().max(100)).max(6), parents: z.array(z.string().max(200)).max(2),
}).strict();
export type Poulain = z.infer<typeof poulainSchema>;

const schema = z.object({ ...baseSchema, soins: z.array(z.object({ personnageId: identifiant, cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']), blessureId: identifiant }).strict()).max(3000),
    poulains: z.array(poulainSchema).max(500).default([]),
    placement: z.object({ transactionId: identifiant, poulainId: identifiant }).strict().nullable().default(null),
}).strict();
export const creerEtat = () => ({ ...baseVide(), soins: [], poulains: [], placement: null } as z.infer<typeof schema>);
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
/** Un poulain placé ne quitte la liste qu'une fois l'écriture de sa ligne appliquée. */
export const terminerEcriture = (d: unknown, p: string, t: string, ok: boolean, f: boolean, detail: string) => {
    const s = terminer(schema, d, p, t, ok, f, detail), place = s.placement;
    if (place?.transactionId === t) { if (ok) s.poulains = s.poulains.filter(x => x.id !== place.poulainId); s.placement = null; }
    return validerEtat(s);
};
const action = z.object({ personnageId: identifiant, cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']),
    operation: z.enum(['monter', 'type', 'blessure', 'semaine', 'epuisement', 'pansage', 'marechal', 'soins', 'calmer', 'personnalite', 'robe', 'age', 'tours', 'harnois']),
    type: z.string().max(200).optional(), points: entier.min(0).optional(), round: entier.min(0).optional(),
    robe: z.string().max(50).optional(), age: entier.min(0).max(40).optional(), tours: z.array(z.string().max(100)).max(6).optional(),
    harnois: z.string().max(100).optional(),
    valeur: entier.min(0).max(100).optional(), blessureId: identifiant.optional(), motif: z.string().min(1).max(4000),
}).strict();
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte, alea = Math.random) {
    const s = validerEtat(d); exigerMJ(l); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (cmd.id === 'elevage') { elever(s, cmd, contexte, alea); return validerEtat(s); }
    if (cmd.id !== 'agir' || s.ecriture) throw new Error('Terminer le bilan en attente avant une nouvelle décision.');
    const a = charge(action, cmd), r = refletDe(s, a.personnageId), c = champsDEtat(a.cheval), e = lireLeDestrier(r.champs, a.cheval);
    const cheval = lireLeCheval(r.champs, a.cheval);
    let patch: Record<string, unknown> = {}, resultat = a.motif;
    if (a.operation !== 'type' && !cheval.present) throw new Error('Renseigner ce cheval sur la fiche.');
    switch (a.operation) {
        case 'monter': if (e.etat === 'mort' || e.pv !== null && e.perdus >= e.pv) throw new Error('Cette monture est morte ou mourante.'); patch[MONTURE_DU_JOUR] = a.cheval; break;
        case 'type': {
            const t = TABLE_DES_CHEVAUX.find(t => t.nom === a.type); if (!t) throw new Error('Type de cheval inconnu.');
            if (a.cheval === 'war') { if (!t.entraine) throw new Error('Le destrier doit être entraîné au combat.'); patch = caracteristiquesDuDestrier(t); }
            else {
                patch[`horses_${a.cheval}_type`] = t.nom;
                if (!(Number(r.champs[`horses_${a.cheval}_movement`]) > 0)) patch[`horses_${a.cheval}_movement`] = t.mouvement;
                if (a.cheval === 'best') {
                    if (!(Number(r.champs.horses_best_hp) > 0)) patch.horses_best_hp = t.pv;
                    if (!(Number(r.champs.horses_best_constitution) > 0)) patch.horses_best_constitution = t.con;
                }
            }
            resultat += ` · ${t.nom}. Les blessures et caractéristiques personnalisées conservées sont à examiner.`; break;
        }
        case 'blessure': {
            if (a.points === undefined || a.round === undefined) throw new Error('Points nets et round requis.');
            const b = blesserLeDestrier(e, a.points, a.round); patch = b.maj; resultat += ` · ${b.texte}`; break;
        }
        case 'semaine': { if (e.etat === 'mort') throw new Error('Un cheval mort ne guérit pas.'); const b = semaineDuCheval(e); patch = b.maj; resultat += ` · ${b.texte}`; break; }
        case 'marechal': patch[c.pansage] = 0; break;
        case 'epuisement': {
            if (e.con === null) throw new Error('CON du cheval requise.');
            const jet = jugerPendragon(de(20, alea), e.con), b = epuisement(jet.issue), gravite = ['', 'fatigue', 'epuise', 'mort'];
            patch[c.etat] = gravite[Math.max(gravite.indexOf(e.etat), gravite.indexOf(b.etat))]; resultat += ` · d20 ${jet.de}, ${b.texte}`; break;
        }
        case 'pansage': case 'soins': case 'calmer': {
            if (a.valeur === undefined) throw new Error('Valeur du soigneur ou du cavalier requise.');
            if (e.etat === 'mort') throw new Error('Un cheval mort ne peut être soigné ou calmé.');
            const valeur = a.valeur + (a.operation === 'calmer' ? e.pansage - e.perdus : 0), jet = jugerPendragon(de(20, alea), valeur);
            if (a.operation === 'pansage') { const b = pansage(jet.issue); patch[c.pansage] = Math.min(e.pansage, b.malus); resultat += ` · ${b.texte}`; }
            if (a.operation === 'calmer') { if (!cheval.entraine) throw new Error('Seul un cheval de guerre se calme ainsi.'); patch[c.calme] = jet.issue === 'critique' || jet.issue === 'succes'; }
            if (a.operation === 'soins') {
                if (!a.blessureId || a.points === undefined || a.points < 1 || a.points > e.perdus) throw new Error('Identifier une blessure non soignée et sa perte restante.');
                if (s.soins.some(x => x.personnageId === a.personnageId && x.cheval === a.cheval && x.blessureId === a.blessureId)) throw new Error('Cette blessure a déjà reçu sa tentative.');
                const b = premiersSoins(jet, guerisonDuCheval(e.con), a.points, () => de(3, alea));
                patch[c.perdus] = Math.max(0, e.perdus - b.rendus + b.perte); resultat += ` · ${b.texte} Affaiblissement éventuel à suivre avec le MJ.`;
                s.soins.push({ personnageId: a.personnageId, cheval: a.cheval, blessureId: a.blessureId });
            }
            resultat += ` · d20 ${jet.de} contre ${valeur} : ${jet.issue}.`; break;
        }
        // L'élevage (03/12/2026) : ce qui fait un cheval, écrit sur sa ligne (p. 184-187).
        case 'personnalite': {
            const traits = tirerLaPersonnalite(f => de(f, alea));
            patch[c.personnalite] = ecrireLaPersonnalite(traits); resultat += ` · personnalité (table 10.5) : ${traits.join(', ')}.`; break;
        }
        case 'robe': {
            const robe = robeNommee(a.robe); if (!robe) throw new Error('Robe inconnue (p. 185-186).');
            patch[c.robe] = robe.nom; resultat += ` · robe ${robe.nom}${robe.gloire ? `, ${robe.gloire} de Gloire passive par an` : ''}.`; break;
        }
        case 'age': {
            if (a.age === undefined) throw new Error('Âge requis.');
            patch[c.age] = a.age; resultat += ` · ${a.age} ans : ${etapeDeLAge(a.age)}.`; break;
        }
        case 'tours': {
            const tours = (a.tours ?? []).filter(t => TOURS.includes(t));
            patch[c.tours] = tours.join(' ; '); resultat += ` · tours : ${tours.length ? tours.join(', ') : 'aucun'} (+${25 * tours.length} % du prix, p. 185).`; break;
        }
        // L'armure portée (03/12/2026, table 10.7) : avertir sans refuser quand la FOR manque (décision de David).
        case 'harnois': {
            const h = a.harnois ? armureNommee(a.harnois) : null;
            if (a.harnois && !h) throw new Error('Armure inconnue de la table 10.7.');
            patch[c.harnois] = h?.nom ?? '';
            const alerte = avertissementDuHarnois(h ?? null, cheval.for);
            resultat += h ? ` · ${h.nom} : armure +${h.armure}, ${cheval.armureNaturelle + h.armure} au total (table 10.7).${alerte ? ` ⚠ ${alerte}` : ''}` : ' · plus d’armure portée.'; break;
        }
    }
    preparer(s, r, patch, resultat); noter(s, `${r.nom} · ${cheval.libelle} : ${resultat}`);
    return validerEtat(s);
}
const parent = z.union([
    z.object({ source: z.literal('fiche'), cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']) }).strict(),
    z.object({ source: z.literal('poulain'), id: identifiant }).strict(),
]);
const elevage = z.discriminatedUnion('operation', [
    z.object({ operation: z.literal('naissance'), personnageId: identifiant, nom: z.string().min(1).max(200), type: z.string().min(1).max(200),
        robe: z.string().max(50), parents: z.array(parent).min(1).max(2), motif: z.string().min(1).max(4000) }).strict(),
    z.object({ operation: z.literal('annee'), personnageId: identifiant, motif: z.string().min(1).max(4000) }).strict(),
    z.object({ operation: z.literal('placer'), personnageId: identifiant, poulainId: identifiant,
        cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']), motif: z.string().min(1).max(4000) }).strict(),
]);

/**
 * **L'élevage** (p. 184-187) : une naissance — le type et la robe choisis par le meneur, refusés si le livre
 * l'interdit, la personnalité héritée (1D6 de 1 à 3 par trait) — ; une année qui passe ; un poulain placé
 * sur une ligne de la fiche, par le reçu habituel.
 */
function elever(s: z.infer<typeof schema>, cmd: Commande, contexte: Contexte, alea: () => number) {
    const a = charge(elevage, cmd);
    if (!contexte.personnages.some(p => p.id === a.personnageId)) throw new Error('Chevalier absent de la campagne.');
    const poulainDe = (id: string) => {
        const p = s.poulains.find(x => x.id === id && x.personnageId === a.personnageId);
        if (!p) throw new Error('Poulain introuvable dans l’écurie de ce chevalier.'); return p;
    };
    if (a.operation === 'annee') {
        const siens = s.poulains.filter(p => p.personnageId === a.personnageId);
        for (const p of siens) p.age = Math.min(40, p.age + 1);
        noter(s, `Une année passe pour ${siens.length} poulain(s) ou jeune(s) cheval(aux) : ${siens.map(p => `${p.nom}, ${p.age} ans (${etapeDeLAge(p.age)})`).join(' ; ') || 'aucun'}. ${a.motif}`);
        return;
    }
    if (a.operation === 'naissance') {
        if (s.poulains.length >= 500) throw new Error('Écurie pleine ; archiver le registre.');
        const lus = a.parents.map(p => {
            if (p.source === 'poulain') { const x = poulainDe(p.id); const t = TABLE_DES_CHEVAUX.find(l => l.nom === x.type) ?? null; return { libelle: x.nom, famille: familleDuType(t), traits: x.personnalite, robe: x.robe }; }
            const r = refletDe(s, a.personnageId), cheval = lireLeCheval(r.champs, p.cheval);
            if (!cheval.present) throw new Error('Renseigner ce parent sur la fiche.');
            return { libelle: cheval.libelle, famille: familleDuCheval(cheval), traits: lireLaPersonnalite(r.champs[champsDEtat(p.cheval).personnalite]), robe: String(r.champs[champsDEtat(p.cheval).robe] ?? '') };
        });
        const refus = typeDuPoulainRefuse(a.type, lus.map(p => p.famille)); if (refus) throw new Error(refus);
        if (a.robe && !robeNommee(a.robe)) throw new Error('Robe inconnue (p. 185-186).');
        const heritage = heriterLaPersonnalite(lus.map(p => p.traits), f => de(f, alea));
        const poulain: Poulain = { id: `poulain-${s.revision}`, personnageId: a.personnageId, nom: a.nom, type: a.type, robe: robeNommee(a.robe)?.nom ?? '',
            age: 0, personnalite: heritage.traits, tours: [], parents: lus.map(p => p.libelle) };
        s.poulains.push(poulain);
        noter(s, `Naissance de ${a.nom} (${a.type}${poulain.robe ? `, ${poulain.robe}` : ''}), de ${poulain.parents.join(' et ')} · héritage (1D6 de 1 à 3, p. 187) : ${heritage.jets.map(j => `${j.trait} ${j.d6} ${j.transmis ? 'transmis' : 'non'}`).join(', ') || 'aucun trait'}. ${a.motif}`);
        return;
    }
    // Placer : la ligne de la fiche reçoit le poulain, son état repart de zéro ; il quitte la liste à l'application.
    if (s.ecriture) throw new Error('Terminer le bilan en attente avant une nouvelle décision.');
    const p = poulainDe(a.poulainId), t = TABLE_DES_CHEVAUX.find(l => l.nom === p.type);
    if (!t) throw new Error('Type de cheval inconnu.');
    if (a.cheval === 'war' && !t.entraine) throw new Error('Le destrier doit être un cheval de combat.');
    const r = refletDe(s, a.personnageId), c = champsDEtat(a.cheval);
    const patch: Record<string, unknown> = a.cheval === 'war' ? caracteristiquesDuDestrier(t) : {
        [`horses_${a.cheval}_type`]: t.nom, [`horses_${a.cheval}_movement`]: t.mouvement,
        ...(a.cheval === 'best' ? { horses_best_name: p.nom, horses_best_hp: t.pv, horses_best_constitution: t.con } : {}),
    };
    Object.assign(patch, {
        [c.robe]: p.robe, [c.age]: p.age, [c.personnalite]: ecrireLaPersonnalite(p.personnalite), [c.tours]: p.tours.join(' ; '),
        [c.perdus]: 0, [c.perdusDuRound]: 0, [c.round]: 0, [c.calme]: false, [c.etat]: '', [c.pansage]: 0,
    });
    preparer(s, r, patch, `${a.motif} · ${p.nom} (${t.nom}, ${p.age} ans : ${etapeDeLAge(p.age)}) prend la ligne « ${lireLeCheval(r.champs, a.cheval).libelle} ».`);
    s.placement = { transactionId: s.ecriture!.id, poulainId: p.id };
    noter(s, `${r.nom} · placement de ${p.nom} préparé.`);
}

export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d), reflets = s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId);
    return { type: 'ecurie' as const, role: l.role, revision: s.revision, personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId), reflets,
        poulains: s.poulains.filter(p => l.role === 'mj' || p.personnageId === l.personnageId),
        ecuries: reflets.map(r => ({ personnageId: r.personnageId, monture: montureDuJour(r.champs), chevaux: EMPLACEMENTS.map(e => ({ ...lireLeCheval(r.champs, e), sante: lireLeDestrier(r.champs, e), elevage: lireLElevage(r.champs, e) })) })),
        ecriture: l.role === 'mj' ? s.ecriture : null, journal: l.role === 'mj' ? s.journal : [] };
}
export type VueEcurie = ReturnType<typeof vuePour>;
