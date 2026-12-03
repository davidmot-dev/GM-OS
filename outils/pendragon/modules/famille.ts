import { z } from 'zod';
import { baseSchema, baseVide, charge, entier, exigerDossier, exigerMJ, identifiant, lire, migrer, noter, refletCommande, refletDe, texte, type Commande, type Contexte, type Lecteur } from './commun';

const annee = entier.min(1).max(9999);
const membre = z.object({ id: identifiant, dossierId: identifiant, nom: z.string().trim().min(1).max(200), naissance: annee, deces: annee.nullable(), personnageId: identifiant.nullable(), particularite: z.string().max(200), notes: texte }).strict().refine(m => m.deces === null || m.deces >= m.naissance, 'Décès antérieur à la naissance.');
const lien = z.object({ id: identifiant, dossierId: identifiant, de: identifiant, vers: identifiant, nature: z.enum(['parent', 'conjoint', 'alliance', 'inimitie']), date: annee, notes: texte }).strict();
const evenement = z.object({ id: identifiant, dossierId: identifiant, date: annee, texte, prive: z.boolean() }).strict();
export const creationSchema = z.object({ id: identifiant, campagneId: identifiant, personnageId: identifiant, membreId: identifiant, nom: z.string().min(1).max(200),
    naissance: annee, gloire: entier.min(0).max(4000), dateReference: annee, parents: z.array(z.object({ nom: z.string().min(1).max(200), gloire: entier.min(0), chevalier: z.boolean() }).strict()).min(1).max(2),
    particularite: z.string().max(200), decisions: texte, statut: z.literal('a-completer'),
}).strict();
export type Creation = z.infer<typeof creationSchema>;
const schema = z.object({ ...baseSchema, membres: z.array(membre).max(2000), liens: z.array(lien).max(4000), evenements: z.array(evenement).max(3000),
    propositions: z.array(z.object({ id: identifiant, dossierId: identifiant, texte }).strict()).max(1000), creation: creationSchema.nullable() }).strict();
export type EtatFamille = z.infer<typeof schema>;
export const creerEtat = (): EtatFamille => ({ ...baseVide(), membres: [], liens: [], evenements: [], propositions: [], creation: null });
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
export const gloireParentale = (parents: Creation['parents']) => Math.min(4000, Math.floor(Math.max(0, ...parents.filter(p => p.chevalier).map(p => p.gloire)) / 4 + 0.5));
const action = z.discriminatedUnion('type', [
    z.object({ type: z.literal('membre'), dossierId: identifiant, nom: z.string().trim().min(1).max(200), naissance: annee, deces: annee.nullable(), personnageId: identifiant.nullable(), particularite: z.string().max(200), notes: texte }).strict(),
    z.object({ type: z.literal('modifier'), membreId: identifiant, nom: z.string().trim().min(1).max(200), naissance: annee, deces: annee.nullable(), particularite: z.string().max(200), notes: texte }).strict(),
    z.object({ type: z.literal('lien'), dossierId: identifiant, de: identifiant, vers: identifiant, nature: lien.shape.nature, date: annee, notes: texte }).strict(),
    z.object({ type: z.literal('evenement'), dossierId: identifiant, date: annee, texte: z.string().min(1).max(4000), prive: z.boolean() }).strict(),
    z.object({ type: z.literal('proposer'), dossierId: identifiant, texte: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('succession'), dossierId: identifiant, membreId: identifiant, dateReference: annee, parents: creationSchema.shape.parents, particularite: z.string().max(200), decisions: z.string().min(1).max(4000) }).strict(),
]);
function verifierLignee(s: EtatFamille) {
    for (const m of s.membres) membre.parse(m);
    const parId = new Map(s.membres.map(m => [m.id, m]));
    if (parId.size !== s.membres.length) throw new Error('Identifiant de membre dupliqué.');
    for (const l of s.liens) {
        const de = parId.get(l.de), vers = parId.get(l.vers);
        if (!de || !vers || de.dossierId !== l.dossierId || vers.dossierId !== l.dossierId || de.id === vers.id) throw new Error('Lien familial incohérent.');
        if (l.date < Math.max(de.naissance, vers.naissance)) throw new Error('Lien antérieur à la naissance d’un membre.');
        if (l.nature === 'conjoint' && [de, vers].some(m => m.deces !== null && m.deces < l.date)) throw new Error('Union postérieure au décès.');
    }
    const parents = s.liens.filter(l => l.nature === 'parent');
    for (const l of parents) {
        const p = s.membres.find(m => m.id === l.de)!, e = s.membres.find(m => m.id === l.vers)!;
        if (p.naissance >= e.naissance || p.deces !== null && p.deces < e.naissance - 1) throw new Error('Dates incompatibles avec la filiation.');
    }
    const enfants = new Map<string, string[]>(); parents.forEach(l => enfants.set(l.de, [...(enfants.get(l.de) ?? []), l.vers]));
    const couleurs = new Map<string, number>();
    const parcourir = (id: string) => { if (couleurs.get(id) === 1) throw new Error('Cycle de filiation interdit.'); if (couleurs.get(id) === 2) return; couleurs.set(id, 1); for (const enfant of enfants.get(id) ?? []) parcourir(enfant); couleurs.set(id, 2); };
    s.membres.forEach(m => parcourir(m.id));
}
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d); s.revision++;
    if (s.creation) throw new Error('Terminer la création préparée au poste MJ.');
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (cmd.id !== 'agir') throw new Error('Commande familiale inconnue.');
    const a = charge(action, cmd);
    if (a.type === 'proposer') { exigerDossier(l, a.dossierId); if (!contexte.personnages.some(p => p.id === a.dossierId)) throw new Error('Dossier absent.'); s.propositions.push({ id: `prop-${s.revision}`, dossierId: a.dossierId, texte: a.texte }); return validerEtat(s); }
    exigerMJ(l);
    if (a.type !== 'modifier' && !contexte.personnages.some(p => p.id === a.dossierId)) throw new Error('Dossier absent de la campagne.');
    switch (a.type) {
        case 'membre':
            if (a.personnageId && !contexte.personnages.some(p => p.id === a.personnageId)) throw new Error('Personnage lié absent de la campagne.');
            s.membres.push(membre.parse({ id: `mem-${s.revision}`, dossierId: a.dossierId, nom: a.nom, naissance: a.naissance, deces: a.deces, personnageId: a.personnageId, particularite: a.particularite, notes: a.notes })); break;
        case 'modifier': {
            const m = s.membres.find(m => m.id === a.membreId); if (!m) throw new Error('Membre introuvable.');
            Object.assign(m, { nom: a.nom, naissance: a.naissance, deces: a.deces, particularite: a.particularite, notes: a.notes }); break;
        }
        case 'lien': {
            if (a.de === a.vers || ![a.de, a.vers].every(id => s.membres.some(m => m.id === id && m.dossierId === a.dossierId))) throw new Error('Deux membres distincts de cette lignée sont requis.');
            if (s.liens.some(x => x.nature === a.nature && x.de === a.de && x.vers === a.vers)) throw new Error('Lien déjà inscrit.');
            s.liens.push({ id: `lien-${s.revision}`, dossierId: a.dossierId, de: a.de, vers: a.vers, nature: a.nature, date: a.date, notes: a.notes }); break;
        }
        case 'evenement': s.evenements.push({ id: `evt-${s.revision}`, dossierId: a.dossierId, date: a.date, texte: a.texte, prive: a.prive }); break;
        case 'succession': {
            const m = s.membres.find(m => m.id === a.membreId && m.dossierId === a.dossierId), r = refletDe(s, a.dossierId);
            if (!m || m.deces !== null || m.personnageId) throw new Error('Héritier vivant sans fiche existante requis.');
            if (a.dateReference < m.naissance || a.dateReference > m.naissance + 14) throw new Error('Dater les valeurs aux 14 ans de l’enfant ou au décès antérieur du parent.');
            if (/dou[eé]/i.test(a.particularite)) throw new Error('Doué se relance pour le descendant ; inscrire le nouveau résultat choisi par le MJ.');
            s.creation = creationSchema.parse({ id: `succ-${s.revision}`, campagneId: r.campagneId, personnageId: a.dossierId, membreId: m.id, nom: m.nom, naissance: m.naissance, gloire: gloireParentale(a.parents), dateReference: a.dateReference, parents: a.parents, particularite: a.particularite, decisions: a.decisions, statut: 'a-completer' });
            noter(s, `Succession préparée pour ${m.nom} ; nouvelle fiche à compléter, prédécesseur conservé.`, true); break;
        }
    }
    verifierLignee(s); return validerEtat(s);
}
export function terminerEcriture(d: unknown, p: string, t: string, ok: boolean, force: boolean, detail: string) {
    const s = validerEtat(d), c = s.creation;
    if (force || !c || c.id !== t || c.personnageId !== p) throw new Error('Création familiale attendue avec reçu durable.');
    if (ok) {
        const { personnageCreeId } = z.object({ personnageCreeId: identifiant }).strict().parse(JSON.parse(detail));
        const m = s.membres.find(m => m.id === c.membreId); if (!m) throw new Error('Héritier introuvable.'); m.personnageId = personnageCreeId;
    }
    noter(s, `${ok ? 'Nouvelle fiche créée' : 'Création annulée'} : ${c.nom}. ${c.decisions}`, true);
    s.creation = null; s.reflets = s.reflets.filter(r => r.personnageId !== p); s.revision++; return validerEtat(s);
}
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d), permis = (id: string) => l.role === 'mj' || id === l.personnageId;
    return { type: 'famille' as const, role: l.role, revision: s.revision, personnages: contexte.personnages.filter(p => permis(p.id)), reflets: s.reflets.filter(r => permis(r.personnageId)), ecriture: null,
        membres: s.membres.filter(m => permis(m.dossierId)).map(m => ({ ...m, notes: l.role === 'mj' ? m.notes : '' })),
        liens: s.liens.filter(m => permis(m.dossierId)).map(m => ({ ...m, notes: l.role === 'mj' ? m.notes : '' })),
        evenements: s.evenements.filter(e => permis(e.dossierId) && (l.role === 'mj' || !e.prive)), propositions: s.propositions.filter(e => permis(e.dossierId)), creation: l.role === 'mj' ? s.creation : null };
}
export type VueFamille = ReturnType<typeof vuePour>;
