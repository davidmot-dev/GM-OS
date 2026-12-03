import { z } from 'zod';
import { baseSchema, baseVide, charge, CLE_HONNEUR_PENDRAGON, entier, exigerMJ, identifiant, lire, migrer, nombre, preparer, refletCommande, refletDe, terminer, texte, type Commande, type Contexte, type Lecteur } from './commun';
const personne = z.object({ nom: z.string().min(1).max(200), personnageId: identifiant.optional() }).strict();
const mouvement = z.object({ montant: entier.nonnegative(), date: texte, motif: texte }).strict();
const faveur = z.object({ id: identifiant, creancier: personne, debiteur: personne, origine: texte, valeur: entier.min(1), restant: entier.nonnegative(), statut: z.enum(['active', 'remboursee', 'refusee', 'deces']), mouvements: z.array(mouvement).max(500) }).strict();
const fait = z.object({ id: identifiant, nature: z.enum(['secret', 'public', 'reparation']), points: entier.min(-100).max(100), motif: texte, date: texte, revele: z.boolean() }).strict();
const honneur = z.object({ personnageId: identifiant, public: entier.min(0).max(1000), reference: entier.min(0).max(1000), faits: z.array(fait).max(1000) }).strict();
const engagement = z.object({ id: identifiant, genre: z.enum(['serment', 'accusation', 'reparation']), parties: z.array(personne).min(1).max(10), texte, date: texte, statut: z.enum(['ouvert', 'accompli', 'rompu', 'confirme', 'infirme']), etape: entier.min(0).max(3), enjeu: entier.min(0).max(10), prive: z.boolean(), historique: z.array(texte).max(100) }).strict();
const schema = z.object({ ...baseSchema, faveurs: z.array(faveur).max(1000), honneurs: z.array(honneur).max(100), engagements: z.array(engagement).max(1000) }).strict();
export type EtatHonneur = z.infer<typeof schema>;
export const creerEtat = (): EtatHonneur => ({ ...baseVide(), faveurs: [], honneurs: [], engagements: [] });
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
export function terminerEcriture(d: unknown, p: string, t: string, ok: boolean, f: boolean, detail: string) {
    const avant = validerEtat(d), valeur = avant.ecriture?.apres.identity_honour;
    const s = terminer(schema, avant, p, t, ok, f, detail), h = s.honneurs.find(x => x.personnageId === p);
    if (ok && h && typeof valeur === 'number') h.reference = valeur;
    return validerEtat(s);
}
const commandeSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('faveur'), creancier: personne, debiteur: personne, origine: z.string().min(1).max(4000), valeur: entier.min(1).max(10000), acceptee: z.literal(true) }).strict(),
    z.object({ type: z.literal('regler'), faveurId: identifiant, montant: entier.min(1), date: texte, motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('eteindre'), faveurId: identifiant, raison: z.enum(['refusee', 'deces']), date: texte, motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('fait'), personnageId: identifiant, nature: z.enum(['secret', 'public', 'reparation']), points: entier.min(-100).max(100), motif: z.string().min(1).max(4000), date: texte }).strict(),
    z.object({ type: z.literal('reveler'), personnageId: identifiant, faitId: identifiant, motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('publier-honneur'), personnageId: identifiant }).strict(),
    z.object({ type: z.literal('engagement'), genre: z.enum(['serment', 'accusation', 'reparation']), parties: z.array(personne).min(1).max(10), texte: z.string().min(1).max(4000), date: texte, enjeu: entier.min(0).max(10), prive: z.boolean() }).strict(),
    z.object({ type: z.literal('suite'), engagementId: identifiant, issue: z.enum(['avancer', 'accompli', 'rompu', 'confirme', 'infirme']), motif: z.string().min(1).max(4000), date: texte }).strict(),
]);
export type ActionHonneur = z.infer<typeof commandeSchema>;
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte): EtatHonneur {
    const s = validerEtat(d); exigerMJ(l); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (cmd.id !== 'agir') throw new Error('Commande d’Honneur inconnue.');
    if (s.ecriture) throw new Error('Terminer l’écriture de fiche en attente.');
    const a = charge(commandeSchema, cmd);
    const exigerPersonne = (p: z.infer<typeof personne>) => { if (p.personnageId && !contexte.personnages.some(x => x.id === p.personnageId)) throw new Error('Personnage absent de la campagne.'); };
    switch (a.type) {
        case 'faveur':
            exigerPersonne(a.creancier); exigerPersonne(a.debiteur);
            if (a.creancier.nom === a.debiteur.nom || a.creancier.personnageId && a.creancier.personnageId === a.debiteur.personnageId) throw new Error('Une faveur lie deux personnes distinctes.');
            s.faveurs.push({ id: `fav-${s.revision}`, creancier: a.creancier, debiteur: a.debiteur, origine: a.origine, valeur: a.valeur, restant: a.valeur, statut: 'active', mouvements: [] }); break;
        case 'regler': {
            const f = s.faveurs.find(x => x.id === a.faveurId); if (!f || f.statut !== 'active') throw new Error('Faveur inactive ou introuvable.');
            if (a.montant > f.restant) throw new Error('Règlement supérieur au restant.');
            f.restant -= a.montant; if (!f.restant) f.statut = 'remboursee'; f.mouvements.push({ montant: a.montant, date: a.date, motif: a.motif }); break;
        }
        case 'eteindre': {
            const f = s.faveurs.find(x => x.id === a.faveurId); if (!f || f.statut !== 'active') throw new Error('Une faveur éteinte ne peut être réclamée à nouveau.');
            f.statut = a.raison; f.mouvements.push({ montant: f.restant, date: a.date, motif: `${a.raison} : ${a.motif}` }); f.restant = 0; break;
        }
        case 'fait': case 'reveler': case 'publier-honneur': {
            const r = refletDe(s, a.personnageId); let h = s.honneurs.find(x => x.personnageId === a.personnageId);
            const natif = nombre(r, 'identity_honour');
            if (!h) { h = { personnageId: a.personnageId, public: natif, reference: natif, faits: [] }; s.honneurs.push(h); }
            // Conserver les variations externes (expérience, hiver), sans rejouer les actes du registre.
            h.public = Math.max(0, h.public + natif - h.reference); h.reference = natif;
            if (a.type === 'fait') {
                if (a.nature === 'secret' && a.points >= 0) throw new Error('Une faute secrète porte une perte d’Honneur.');
                h.faits.push({ id: `fait-${s.revision}`, nature: a.nature, points: a.points, motif: a.motif, date: a.date, revele: a.nature !== 'secret' });
                if (a.nature !== 'secret') h.public = Math.max(0, h.public + a.points);
            } else if (a.type === 'reveler') {
                const f = h.faits.find(x => x.id === a.faitId); if (!f || f.revele || f.nature !== 'secret') throw new Error('Faute secrète non révélée requise.');
                f.revele = true; h.public = Math.max(0, h.public + f.points);
                // Le motif de révélation reste privé jusqu'à une narration volontaire du MJ.
                f.motif += `\nRévélation : ${a.motif}`;
            }
            const malus = -h.faits.filter(f => f.nature === 'secret' && !f.revele).reduce((n, f) => n + f.points, 0);
            preparer(s, r, { identity_honour: h.public, [CLE_HONNEUR_PENDRAGON]: { malus } }, 'Mise à jour de l’Honneur public et de sa valeur de test'); break;
        }
        case 'engagement':
            a.parties.forEach(exigerPersonne);
            if (a.genre === 'accusation' && a.enjeu < 1) throw new Error('Une accusation met en jeu 1 à 10 points.');
            s.engagements.push({ id: `eng-${s.revision}`, genre: a.genre, parties: a.parties, texte: a.texte, date: a.date, enjeu: a.enjeu, prive: a.prive, etape: 0, statut: 'ouvert', historique: [] }); break;
        case 'suite': {
            const e = s.engagements.find(x => x.id === a.engagementId); if (!e || e.statut !== 'ouvert') throw new Error('Engagement clos ou absent.');
            if (a.issue === 'avancer') { if (e.genre !== 'accusation' || e.etape >= 3) throw new Error('Aucune étape supplémentaire.'); e.etape++; }
            else { if ((a.issue === 'confirme' || a.issue === 'infirme') && (e.genre !== 'accusation' || e.etape !== 3)) throw new Error('Résoudre les quatre phases avant la culpabilité.'); e.statut = a.issue; }
            e.historique.push(`${a.date} — ${a.issue} : ${a.motif}. Conséquences d’Honneur à proposer séparément.`); break;
        }
    }
    return validerEtat(s);
}
export const PHASES_ACCUSATION = ['Rumeur · Intrigue', 'Accusation publique · Éloquence', 'Témoignage · Juste', 'Culpabilité · résolution spéciale du MJ'];
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d), concerne = (ps: z.infer<typeof personne>[]) => l.role === 'mj' || !!l.personnageId && ps.some(p => p.personnageId === l.personnageId);
    return { type: 'honneur' as const, role: l.role, revision: s.revision,
        personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId),
        reflets: s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId),
        faveurs: s.faveurs.filter(f => concerne([f.creancier, f.debiteur])),
        honneurs: s.honneurs.filter(h => l.role === 'mj' || h.personnageId === l.personnageId).map(h => ({ ...h, faits: l.role === 'mj' ? h.faits : [] })),
        engagements: s.engagements.filter(e => l.role === 'mj' || !e.prive && concerne(e.parties)),
        phases: PHASES_ACCUSATION, ecriture: l.role === 'mj' ? s.ecriture : null };
}
export type VueHonneur = ReturnType<typeof vuePour>;
