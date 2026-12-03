import { z } from 'zod';
import { baseSchema, baseVide, charge, cle, de, entier, exigerMJ, identifiant, lire, migrer, nombre, noter, preparer, refletCommande, refletDe, terminer, texte, type Commande, type Contexte, type Lecteur } from './commun';
import { gloireFestin, nombreCartes, notoriete, passeDeJoute, placement, SIEGES, TAILLES_FESTIN, tournoiAbrege, VETEMENTS } from './reglesCour';
import { jugerPendragon } from '../../../src/modules/dice/systemes/pendragon';

const cavalier = z.object({ nom: z.string().min(1).max(200), personnageId: identifiant.nullable(), charge: entier.min(0).max(100), dex: entier.min(0).max(100), equitation: entier.min(0).max(100), degatsCheval: entier.min(0).max(20), gloire: entier.min(0), autorise: z.literal(true) }).strict();
const tournoi = z.object({ id: identifiant, nom: z.string().min(1).max(200), date: texte, taille: entier.min(0).max(5), periode: z.enum(['enfant-roi', 'autre']), modificateur: entier.min(-100).max(100), conditions: texte, notes: texte, resultats: z.array(z.object({ id: identifiant, personnageId: identifiant, epreuve: z.enum(['joute', 'melee']), donnees: z.json(), gain: entier.min(0), verse: z.boolean(), pertesProposees: z.boolean() }).strict()).max(1000) }).strict();
const rencontre = z.object({ id: identifiant, tournoiId: identifiant, cavaliers: z.tuple([cavalier, cavalier]), regle: z.enum(['tradition', 'points', 'desarconnement']), barriere: z.boolean(), emoussees: z.boolean(), passes: z.array(z.json()).max(100), scores: z.tuple([entier, entier]), lances: z.tuple([entier, entier]), touches: z.tuple([entier, entier]), gagnant: entier.min(0).max(1).nullable(), clos: z.boolean(), verse: z.boolean(), historique: z.array(texte).max(100) }).strict();
const invite = z.object({ id: identifiant, personnageId: identifiant, nom: z.string().min(1).max(200), att: entier.min(0).max(100), gloire: entier.min(0), initial: entier.min(-100).max(100), courant: entier.min(-1000).max(100), gagne: entier.min(-1000).max(1000), siege: entier.min(0).max(3), solAggrave: z.boolean(), tours: entier.min(0).max(100), actif: z.boolean(), dernierTour: entier.min(0).max(100),
    tirages: z.array(z.object({ reference: z.string().min(1).max(200), hote: z.boolean(), modificateur: entier.min(-100).max(100) }).strict()).max(6), carteJouee: z.boolean(), cessionTentee: z.boolean(), gainAnnexe: entier.min(0), checks: z.array(cle).max(100), verse: z.boolean(), historique: z.array(texte).max(500) }).strict();
const festin = z.object({ id: identifiant, nom: z.string().min(1).max(200), date: texte, taille: entier.min(0).max(3), tours: entier.min(2).max(100), tour: entier.min(0).max(100), notes: texte, invites: z.array(invite).max(100), clos: z.boolean(), recompenses: z.array(z.object({ id: identifiant, base: entier.min(0), bonus: entier.min(0) }).strict()).max(100) }).strict();
const schema = z.object({ ...baseSchema, tournois: z.array(tournoi).max(200), rencontres: z.array(rencontre).max(1000), festins: z.array(festin).max(200), suiviBilan: z.object({ nature: z.enum(['gloire-tournoi', 'pertes-tournoi', 'gloire-joute', 'gloire-festin']), id: identifiant }).strict().nullable() }).strict();
export const creerEtat = () => ({ ...baseVide(), tournois: [], rencontres: [], festins: [], suiviBilan: null } as z.infer<typeof schema>);
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
export function terminerEcriture(d: unknown, p: string, t: string, ok: boolean, f: boolean, detail: string) {
    const s = terminer(schema, d, p, t, ok, f, detail), suivi = s.suiviBilan;
    if (!ok && suivi) {
        if (suivi.nature === 'gloire-joute') { const x = s.rencontres.find(x => x.id === suivi.id); if (x) x.verse = false; }
        else if (suivi.nature === 'gloire-festin') { const x = s.festins.flatMap(f => f.invites).find(x => x.id === suivi.id); if (x) x.verse = false; }
        else { const x = s.tournois.flatMap(t => t.resultats).find(x => x.id === suivi.id); if (x) { if (suivi.nature === 'pertes-tournoi') x.pertesProposees = false; else x.verse = false; } }
    }
    s.suiviBilan = null; return validerEtat(s);
}
const action = z.discriminatedUnion('type', [
    z.object({ type: z.literal('tournoi'), nom: tournoi.shape.nom, date: texte, taille: tournoi.shape.taille, periode: tournoi.shape.periode, modificateur: tournoi.shape.modificateur, conditions: texte, notes: texte }).strict(),
    z.object({ type: z.literal('abrege'), tournoiId: identifiant, personnageId: identifiant, epreuve: z.enum(['joute', 'melee']), attribut: cle, chargeMinimum: entier.min(0).max(100), autorise: z.literal(true) }).strict(),
    z.object({ type: z.literal('recompense-tournoi'), tournoiId: identifiant, resultatId: identifiant }).strict(),
    z.object({ type: z.literal('pertes-tournoi'), tournoiId: identifiant, resultatId: identifiant }).strict(),
    z.object({ type: z.literal('rencontre'), tournoiId: identifiant, cavaliers: rencontre.shape.cavaliers, regle: rencontre.shape.regle, barriere: z.boolean(), emoussees: z.boolean() }).strict(),
    z.object({ type: z.literal('passe'), rencontreId: identifiant }).strict(),
    z.object({ type: z.literal('departager'), rencontreId: identifiant, gagnant: entier.min(0).max(1), motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('recompense-joute'), rencontreId: identifiant }).strict(),
    z.object({ type: z.literal('festin'), nom: festin.shape.nom, date: texte, taille: festin.shape.taille, tours: festin.shape.tours, notes: texte }).strict(),
    z.object({ type: z.literal('inviter'), festinId: identifiant, personnageId: identifiant, vetement: entier.min(0).max(7), mode: entier.min(0).max(8) }).strict(),
    z.object({ type: z.literal('tour'), festinId: identifiant }).strict(),
    z.object({ type: z.literal('carte'), festinId: identifiant, inviteId: identifiant, reference: z.string().min(1).max(200), hote: z.boolean(), modificateur: entier.min(-100).max(100) }).strict(),
    z.object({ type: z.literal('jouer'), festinId: identifiant, inviteId: identifiant, effet: entier.min(-100).max(100), decision: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('activite'), festinId: identifiant, inviteId: identifiant, attribut: z.enum(['skills_romance_value', 'skills_gaming_value', 'skills_intrigue_value', 'traits_indulgent']), libelle: z.enum(['Flirter', 'Jouer', 'Commérer', 'Ripaille']) }).strict(),
    z.object({ type: z.literal('sortir'), festinId: identifiant, inviteId: identifiant, force: z.boolean(), motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('ceder'), festinId: identifiant, inviteId: identifiant }).strict(),
    z.object({ type: z.literal('clore'), festinId: identifiant, departage: identifiant.optional() }).strict(),
    z.object({ type: z.literal('recompense-festin'), festinId: identifiant, inviteId: identifiant }).strict(),
    z.object({ type: z.literal('cour'), personnageId: identifiant, attribut: cle, modificateur: entier.min(-100).max(100), motif: z.string().min(1).max(4000), prive: z.boolean() }).strict(),
]);
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte, alea = Math.random) {
    const s = validerEtat(d); exigerMJ(l); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (cmd.id !== 'agir' || s.ecriture) throw new Error('Terminer le bilan en attente avant une nouvelle décision de cour.');
    const a = charge(action, cmd), resultatId = `cour-${s.revision}`;
    const campagne = (id: string) => { if (!contexte.personnages.some(p => p.id === id)) throw new Error('Chevalier absent de la campagne.'); };
    const gain = (id: string, points: number, motif: string, checks: string[] = []) => { campagne(id); const r = refletDe(s, id); const patch: Record<string, unknown> = { [r.regle.gloire]: nombre(r, r.regle.gloire) + points }; for (const k of checks) { const e = r.regle.experience[k]; if (e) patch[e] = true; } preparer(s, r, patch, motif); };
    switch (a.type) {
        case 'tournoi': s.tournois.push({ id: resultatId, nom: a.nom, date: a.date, taille: a.taille, periode: a.periode, modificateur: a.modificateur, conditions: a.conditions, notes: a.notes, resultats: [] }); break;
        case 'abrege': {
            const t = s.tournois.find(t => t.id === a.tournoiId); if (!t) throw new Error('Tournoi introuvable.'); campagne(a.personnageId);
            if (t.resultats.some(r => r.personnageId === a.personnageId && r.epreuve === a.epreuve) || s.rencontres.some(r => r.tournoiId === t.id && r.cavaliers.some(c => c.personnageId === a.personnageId))) throw new Error('Épreuve déjà jouée ou joute détaillée engagée.');
            const r = refletDe(s, a.personnageId); if (!a.attribut.startsWith('skills_') || !a.attribut.endsWith('_value')) throw new Error('Compétence de Charge ou d’arme requise.');
            if (a.epreuve === 'joute' && a.attribut !== 'skills_charge_value') throw new Error('La joute utilise Charge.');
            const ndt = a.chargeMinimum + t.modificateur, resultat = tournoiAbrege(nombre(r, a.attribut), ndt, t.taille, alea);
            t.resultats.push({ id: resultatId, personnageId: r.personnageId, epreuve: a.epreuve, donnees: z.json().parse({ ndt, ...resultat }), gain: resultat.gain, verse: false, pertesProposees: false });
            noter(s, `${t.nom} · ${r.nom} · ${a.epreuve} : ${resultat.gain} Gloire proposée, ${resultat.perte} dégâts cumulés à reporter dans Combat-OS, sans armure ; guérison naturelle seulement.`); break;
        }
        case 'recompense-tournoi': {
            const t = s.tournois.find(t => t.id === a.tournoiId), r = t?.resultats.find(r => r.id === a.resultatId); if (!r || r.verse) throw new Error('Récompense absente ou déjà proposée.'); gain(r.personnageId, r.gain, `Tournoi abrégé · ${t!.nom} · ${r.epreuve}`); r.verse = true; s.suiviBilan = { nature: 'gloire-tournoi', id: r.id }; break;
        }
        case 'pertes-tournoi': {
            const t = s.tournois.find(t => t.id === a.tournoiId), x = t?.resultats.find(r => r.id === a.resultatId); if (!x || x.pertesProposees) throw new Error('Pertes absentes ou déjà proposées.');
            const r = refletDe(s, x.personnageId), perte = z.object({ perte: entier.min(0) }).parse(x.donnees).perte;
            // Cumul de petites blessures : pas de nouvelle case de Premiers soins, ni de majeure unique.
            const pvApres = nombre(r, 'combat_current_hp') - perte, total = nombre(r, 'combat_max_hp');
            if (total <= 0) throw new Error('Total des points de vie à compléter avant les pertes.');
            const seuil = Number(r.champs.combat_unconscious) > 0 ? nombre(r, 'combat_unconscious') : Math.floor(total / 4 + 0.5), inconscient = pvApres < seuil;
            preparer(s, r, { combat_current_hp: pvApres, ...(inconscient ? { combat_weakened: true } : {}) }, `Tournoi abrégé · ${perte} dégâts cumulés sans armure ; guérison naturelle seulement. ${inconscient ? 'Sous le seuil d’Inconscience : Affaibli.' : ''} ${pvApres <= 0 ? 'Mort imminente à examiner par le MJ.' : ''}`);
            x.pertesProposees = true; s.suiviBilan = { nature: 'pertes-tournoi', id: x.id }; break;
        }
        case 'rencontre': {
            const t = s.tournois.find(t => t.id === a.tournoiId); if (!t) throw new Error('Tournoi introuvable.');
            a.cavaliers.forEach(c => { if (c.personnageId) campagne(c.personnageId); });
            if (a.cavaliers[0].personnageId && a.cavaliers[0].personnageId === a.cavaliers[1].personnageId) throw new Error('Deux cavaliers distincts requis.');
            if (t.resultats.some(r => r.epreuve === 'joute' && a.cavaliers.some(c => c.personnageId === r.personnageId))) throw new Error('Joute déjà jouée par procédure abrégée.');
            s.rencontres.push({ id: resultatId, tournoiId: t.id, cavaliers: a.cavaliers, regle: a.regle, barriere: a.barriere, emoussees: a.emoussees, passes: [], scores: [0, 0], lances: [0, 0], touches: [0, 0], gagnant: null, clos: false, verse: false, historique: [] }); break;
        }
        case 'passe': {
            const r = s.rencontres.find(r => r.id === a.rencontreId); if (!r || r.clos) throw new Error('Rencontre close ou absente.');
            const p = passeDeJoute(r.cavaliers[0], r.cavaliers[1], r.barriere, alea); r.passes.push(z.json().parse(p));
            p.effets.forEach((e, i) => { r.scores[i] += e.points; r.lances[i] += e.lances; r.touches[i] += e.touches; });
            const vainqueurs = [0, 1].filter(i => !p.effets[i]!.disqualifie && (p.effets[1 - i]!.disqualifie || (r.regle !== 'points' && p.effets[1 - i]!.desarconne && !p.effets[i]!.desarconne) || r.regle === 'tradition' && r.lances[i]! >= 3 && r.lances[1 - i]! < 3));
            if (vainqueurs.length === 1) { r.gagnant = vainqueurs[0]!; r.clos = true; }
            else if (p.effets.every(e => e.disqualifie) || r.regle === 'points' && r.passes.length >= 3 || p.effets.some(e => e.desarconne || e.disqualifie || e.chevalATerre)) {
                r.clos = true;
                if (!p.effets.some(e => e.disqualifie) && r.regle === 'points' && r.passes.length >= 3) { const diff = r.scores[0] - r.scores[1] || r.touches[0] - r.touches[1]; r.gagnant = diff === 0 ? null : diff > 0 ? 0 : 1; }
            }
            r.historique.push(`Passe ${r.passes.length} · ${r.scores.join(' / ')} points, ${r.lances.join(' / ')} lances. Blessures, chevaux à terre et incidents à reporter/examiner dans Combat-OS.`); break;
        }
        case 'departager': { const r = s.rencontres.find(r => r.id === a.rencontreId); if (!r?.clos || r.gagnant !== null || r.verse) throw new Error('Seule une rencontre close indécise peut être départagée.'); r.gagnant = a.gagnant; r.historique.push(`Décision MJ : ${a.motif}`); break; }
        case 'recompense-joute': { const r = s.rencontres.find(r => r.id === a.rencontreId); if (!r?.clos || r.gagnant === null || r.verse) throw new Error('Vainqueur sans récompense antérieure requis.'); const c = r.cavaliers[r.gagnant]!, adverse = r.cavaliers[1 - r.gagnant]!; if (!c.personnageId) throw new Error('Vainqueur PNJ : consigner son trophée dans la fiction.'); gain(c.personnageId, Math.floor(adverse.gloire / (r.emoussees ? 20 : 10) + 0.5), 'Victoire en joute · Maître p. 58'); r.verse = true; s.suiviBilan = { nature: 'gloire-joute', id: r.id }; break; }
        case 'festin': if (a.tours < TAILLES_FESTIN[a.taille]!.tours) throw new Error('Nombre de tours inférieur au minimum de la table 3.2.'); else s.festins.push({ id: resultatId, nom: a.nom, date: a.date, taille: a.taille, tours: a.tours, tour: 0, notes: a.notes, invites: [], clos: false, recompenses: [] }); break;
        case 'inviter': {
            const f = s.festins.find(f => f.id === a.festinId); if (!f || f.tour || f.clos) throw new Error('Inviter avant le premier tour.'); campagne(a.personnageId);
            if (f.invites.some(i => i.personnageId === a.personnageId)) throw new Error('Convive déjà invité.');
            const r = refletDe(s, a.personnageId), att = nombre(r, 'attributes_appearance'), gloire = nombre(r, r.regle.gloire), p = placement(gloire, f.taille, alea), initial = Math.min(att, VETEMENTS[a.vetement]!.bonus + a.mode);
            f.invites.push({ id: resultatId, personnageId: r.personnageId, nom: r.nom, att, gloire, initial, courant: initial, gagne: 0, siege: p.siege, solAggrave: p.solAggrave, tours: 0, actif: true, dernierTour: 0, tirages: [], carteJouee: false, cessionTentee: false, gainAnnexe: 0, checks: [], verse: false, historique: [`Placement : ${SIEGES[p.siege]} · dés ${p.jets.map(j => j.de).join(', ')}. ${p.rappel}`] }); break;
        }
        case 'tour': {
            const f = s.festins.find(f => f.id === a.festinId); if (!f || f.clos || !f.invites.length || f.tour >= f.tours) throw new Error('Aucun tour supplémentaire.');
            if (f.invites.some(i => i.actif && i.tirages.length && !i.carteJouee)) throw new Error('Jouer la carte tirée avant de passer au tour suivant.');
            f.tour++; for (const i of f.invites.filter(i => i.actif)) { i.tours++; i.tirages = []; i.carteJouee = false; const bonus = [2, 1, 0, i.solAggrave ? -2 : -1][i.siege]!; i.courant = Math.min(i.att, i.courant + bonus); i.historique.push(`Tour ${f.tour} : siège ${bonus >= 0 ? '+' : ''}${bonus}, Engouement ${i.courant}.`); } break;
        }
        case 'clore': {
            const f = s.festins.find(f => f.id === a.festinId); if (!f || f.clos || !f.tour || f.tour < f.tours && f.invites.some(i => i.actif)) throw new Error('Jouer les tours prévus ou enregistrer le départ des convives.');
            if (f.invites.some(i => i.tirages.length && !i.carteJouee)) throw new Error('Une carte reste à jouer.');
            f.recompenses = gloireFestin(f.taille, f.invites, a.departage); f.clos = true; break;
        }
        case 'cour': {
            const r = refletDe(s, a.personnageId); if (!a.attribut.startsWith('skills_')) throw new Error('Choisir une compétence de cour.');
            const jet = jugerPendragon(de(20, alea), nombre(r, a.attribut) + a.modificateur); noter(s, `${r.nom} · ${a.motif} : d20 ${jet.de}, ${jet.issue}.`, a.prive);
            if (jet.croixDExperience && r.regle.experience[a.attribut]) preparer(s, r, { [r.regle.experience[a.attribut]!]: true }, a.motif); break;
        }
        default: {
            const f = s.festins.find(f => f.id === a.festinId), i = f?.invites.find(i => i.id === a.inviteId);
            if (!f || !i) throw new Error('Convive introuvable.');
            if (a.type === 'recompense-festin') { if (!f.clos || i.verse) throw new Error('Festin clos et récompense non proposée requis.'); const r = f.recompenses.find(r => r.id === i.id)!; gain(i.personnageId, r.base + r.bonus + i.gainAnnexe, `Festin · ${f.nom}`, i.checks); i.verse = true; s.suiviBilan = { nature: 'gloire-festin', id: i.id }; break; }
            if (f.clos || !f.tour || !i.actif) throw new Error('Tour de festin actif requis.');
            const total = i.att + i.courant + notoriete(i.gloire), capacite = nombreCartes(total);
            if (a.type === 'carte') {
                if (i.carteJouee || i.dernierTour === f.tour || i.tirages.some(c => c.hote) || i.tirages.length >= capacite) throw new Error('Tirage terminé pour ce tour.');
                i.tirages.push({ reference: a.reference, hote: a.hote, modificateur: a.modificateur }); break;
            }
            if (a.type === 'jouer') {
                if (i.carteJouee || i.dernierTour === f.tour || !i.tirages.length) throw new Error('Aucune carte à jouer.'); const c = i.tirages.at(-1)!;
                const brut = a.effet + c.modificateur, delta = brut < 0 && i.siege === 0 ? brut * 2 : brut;
                const apres = Math.min(i.att, i.courant + delta); i.gagne += apres - i.courant; i.courant = apres; i.carteJouee = true; i.dernierTour = f.tour;
                i.historique.push(`Tour ${f.tour} · ${c.reference}${c.hote ? ' (hôte)' : ''} : ${a.decision}. Modificateur carte ${c.modificateur}, autre effet ${a.effet}, Engouement ${delta} avant plafond ATT. Cartes non jouées remélangées ; jouée écartée.`); break;
            }
            if (a.type === 'activite') {
                if (i.dernierTour === f.tour || i.tirages.length) throw new Error('Une activité ou carte par tour.');
                const attendu = { Flirter: 'skills_romance_value', Jouer: 'skills_gaming_value', Commérer: 'skills_intrigue_value', Ripaille: 'traits_indulgent' };
                if (attendu[a.libelle] !== a.attribut) throw new Error('Attribut incompatible avec cette activité.');
                const r = refletDe(s, i.personnageId), jet = jugerPendragon(de(20, alea), nombre(r, a.attribut) + i.courant);
                if (jet.issue === 'critique' || jet.issue === 'succes') i.checks = [...new Set([...i.checks, a.attribut])];
                if (jet.issue === 'critique') i.gainAnnexe += Math.max(0, total);
                i.dernierTour = f.tour; i.historique.push(`Tour ${f.tour} · ${a.libelle} : d20 ${jet.de}, ${jet.issue}${jet.issue === 'critique' ? `, ${total} Gloire` : ''}.`); break;
            }
            if (a.type === 'ceder') {
                if (i.cessionTentee) throw new Error('La tentative de céder sa place a déjà été jouée pour ce festin.');
                const r = refletDe(s, i.personnageId); if (nombre(r, 'traits_proud') >= 16 || i.siege === 3) throw new Error('Fier célèbre/exalté ou déjà au sol : impossible de céder volontairement.');
                i.cessionTentee = true;
                const jet = jugerPendragon(de(20, alea), nombre(r, 'traits_modest'));
                if (jet.issue === 'critique' || jet.issue === 'succes') { i.siege++; i.checks = [...new Set([...i.checks, 'traits_modest'])]; i.gainAnnexe += jet.issue === 'critique' ? 20 : 10; }
                else if (jet.issue === 'echec-critique') preparer(s, r, { identity_honour: Math.max(0, nombre(r, 'identity_honour') - 1) }, 'Céder sa place · échec critique de Modeste');
                i.historique.push(`Place cédée : d20 ${jet.de}, ${jet.issue}.`); break;
            }
            if (a.type === 'sortir') {
                if (i.tirages.length && !i.carteJouee) throw new Error('Résoudre la carte avant le départ.');
                const r = refletDe(s, i.personnageId);
                if (!a.force) {
                    const jet = jugerPendragon(de(20, alea), nombre(r, 'skills_courtesy_value') + i.courant);
                    if (jet.issue === 'critique' || jet.issue === 'succes') { i.checks = [...new Set([...i.checks, 'skills_courtesy_value'])]; if (jet.issue === 'critique') i.gainAnnexe += 10; }
                    else if (jet.issue === 'echec') i.courant = Math.max(0, i.courant - de(3, alea));
                    else { i.courant = 0; preparer(s, r, { identity_honour: Math.max(0, nombre(r, 'identity_honour') - 1) }, 'Départ du festin · échec critique de Courtoisie'); }
                    i.historique.push(`Départ : d20 ${jet.de}, ${jet.issue}.`);
                }
                i.actif = false; i.historique.push(`${a.force ? 'Départ forcé' : 'Congé'} : ${a.motif}`); break;
            }
        }
    }
    return validerEtat(s);
}
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d);
    return { type: 'cour' as const, role: l.role, revision: s.revision, personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId), reflets: s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId), ecriture: l.role === 'mj' ? s.ecriture : null,
        tournois: s.tournois.map(t => ({ ...t, notes: l.role === 'mj' ? t.notes : '', resultats: t.resultats.filter(r => l.role === 'mj' || r.personnageId === l.personnageId) })),
        rencontres: s.rencontres.filter(r => l.role === 'mj' || r.cavaliers.some(c => c.personnageId === l.personnageId)).map(r => l.role === 'mj' ? r : ({ ...r, passes: r.passes.map(p => z.json().parse({ effets: (p as { effets: unknown }).effets })), cavaliers: r.cavaliers.map(c => ({ ...c, charge: 0, dex: 0, equitation: 0, degatsCheval: 0, gloire: 0 })) as typeof r.cavaliers })),
        festins: s.festins.map(f => ({ ...f, notes: l.role === 'mj' ? f.notes : '', invites: f.invites.filter(i => l.role === 'mj' || i.personnageId === l.personnageId), recompenses: f.recompenses.filter(r => l.role === 'mj' || f.invites.some(i => i.id === r.id && i.personnageId === l.personnageId)) })), journal: l.role === 'mj' ? s.journal : s.journal.filter(j => !j.prive) };
}
export type VueCour = ReturnType<typeof vuePour>;
