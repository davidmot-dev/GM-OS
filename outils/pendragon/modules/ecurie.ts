import { z } from 'zod';
import { baseSchema, baseVide, charge, de, entier, exigerMJ, identifiant, lire, migrer, noter, preparer, refletCommande, refletDe, terminer, type Commande, type Contexte, type Lecteur } from './commun';
import { EMPLACEMENTS, champsDEtat, caracteristiquesDuDestrier, epuisement, guerisonDuCheval, lireLeCheval, montureDuJour, pansage, TABLE_DES_CHEVAUX, MONTURE_DU_JOUR } from '../../../src/modules/combat/logic/ecurieDePendragon';
import { blesserLeDestrier, lireLeDestrier, semaineDuCheval } from '../../../src/modules/combat/logic/destrierDePendragon';
import { premiersSoins } from '../../../src/modules/combat/logic/soinsDePendragon';
import { jugerPendragon } from '../../../src/modules/dice/systemes/pendragon';

const schema = z.object({ ...baseSchema, soins: z.array(z.object({ personnageId: identifiant, cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']), blessureId: identifiant }).strict()).max(3000) }).strict();
export const creerEtat = () => ({ ...baseVide(), soins: [] } as z.infer<typeof schema>);
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
export const terminerEcriture = (d: unknown, p: string, t: string, ok: boolean, f: boolean, detail: string) => terminer(schema, d, p, t, ok, f, detail);
const action = z.object({ personnageId: identifiant, cheval: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']),
    operation: z.enum(['monter', 'type', 'blessure', 'semaine', 'epuisement', 'pansage', 'marechal', 'soins', 'calmer']),
    type: z.string().max(200).optional(), points: entier.min(0).optional(), round: entier.min(0).optional(),
    valeur: entier.min(0).max(100).optional(), blessureId: identifiant.optional(), motif: z.string().min(1).max(4000),
}).strict();
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte, alea = Math.random) {
    const s = validerEtat(d); exigerMJ(l); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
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
    }
    preparer(s, r, patch, resultat); noter(s, `${r.nom} · ${cheval.libelle} : ${resultat}`);
    return validerEtat(s);
}
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d), reflets = s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId);
    return { type: 'ecurie' as const, role: l.role, revision: s.revision, personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId), reflets,
        ecuries: reflets.map(r => ({ personnageId: r.personnageId, monture: montureDuJour(r.champs), chevaux: EMPLACEMENTS.map(e => ({ ...lireLeCheval(r.champs, e), sante: lireLeDestrier(r.champs, e) })) })),
        ecriture: l.role === 'mj' ? s.ecriture : null, journal: l.role === 'mj' ? s.journal : [] };
}
export type VueEcurie = ReturnType<typeof vuePour>;
