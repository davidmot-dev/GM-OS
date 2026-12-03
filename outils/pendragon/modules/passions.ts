import { z } from 'zod';
import { jugerPendragon } from '../../../src/modules/dice/systemes/pendragon';
import { inspirationNee, peutRecevoirLInspiration } from '../../../src/modules/dice/systemes/inspirationDePendragon';
import { consommerInvocation, invocationDejaFaite, lireSuiviPassions, malusAfflictions, malusHonneur, suiviPassionsSchema, type SuiviPassions } from '../../../src/modules/dice/systemes/afflictionsDePendragon';
import { baseSchema, baseVide, charge, cle, CLE_PASSIONS_PENDRAGON, de, ecritureSchema, entier, exigerMJ, identifiant, lire, migrer, nombre, noter, preparer, refletCommande, refletDe, regleDe, terminer, texte, type Commande, type Contexte, type Lecteur } from './commun';
const schema = z.object({ ...baseSchema, suivis: z.array(z.object({ personnageId: identifiant, suivi: suiviPassionsSchema }).strict()).max(100), reprise: ecritureSchema.nullable().default(null) }).strict();
export type EtatPassions = z.infer<typeof schema>;
export const creerEtat = (): EtatPassions => ({ ...baseVide(), suivis: [], reprise: null });
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
export function terminerEcriture(d: unknown, p: string, t: string, a: boolean, f: boolean, detail: string) {
    const avant = validerEtat(d), s = terminer(schema, avant, p, t, a, f, detail);
    s.reprise = a ? null : avant.ecriture; return validerEtat(s);
}
export function dureeAffliction(type: 'melancolie' | 'folie', valeur: number, d6: number): { restant: number; unite: 'heure' | 'jour' | 'semaine' | 'mois' | 'an' } {
    if (type === 'melancolie') return valeur <= 4 ? { restant: d6, unite: 'heure' } : valeur <= 15 ? { restant: 1, unite: 'jour' } : valeur <= 20 ? { restant: d6, unite: 'jour' } : { restant: d6, unite: 'semaine' };
    return valeur <= 4 ? { restant: 1, unite: 'semaine' } : valeur <= 15 ? { restant: d6, unite: 'semaine' } : valeur <= 20 ? { restant: d6, unite: 'mois' } : { restant: d6, unite: 'an' };
}
const actionSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('jour'), jour: z.string().min(1).max(200) }).strict(),
    z.object({ type: z.literal('invoquer'), passion: cle, attribut: cle.optional(), danger: z.boolean() }).strict(),
    z.object({ type: z.literal('crise'), danger: z.boolean() }).strict(),
    z.object({ type: z.literal('ouvrir-crise'), passion: cle, modificateur: z.union([z.literal(0), z.literal(5), z.literal(10)]), motif: texte }).strict(),
    z.object({ type: z.literal('malheur'), origine: z.string().min(1).max(200), duree: entier.min(1).max(10000), unite: z.enum(['heure', 'jour', 'semaine', 'mois', 'an']), annee: entier.nonnegative(), motif: texte }).strict(),
    z.object({ type: z.literal('avancer'), afflictionId: identifiant, quantite: entier.min(1).max(10000), unite: z.enum(['heure', 'jour', 'semaine', 'mois', 'an']) }).strict(),
    z.object({ type: z.literal('remede'), afflictionId: identifiant, genre: z.enum(['danger-fini', 'soins-mensuels', 'guerison']), motif: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('fin-inspiration') }).strict(),
    z.object({ type: z.literal('publier') }).strict(),
]);
export type ActionPassions = z.infer<typeof actionSchema>;
export function appliquerCommande(d: unknown, cmd: Commande, l: Lecteur, contexte: Contexte, alea = Math.random): EtatPassions {
    const s = validerEtat(d); exigerMJ(l); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (cmd.id !== 'agir') throw new Error('Commande de passion inconnue.');
    if (s.ecriture) throw new Error('Confirmer ou reprendre l’écriture de fiche avant de poursuivre.');
    const c = charge(z.object({ personnageId: identifiant, action: actionSchema }).strict(), cmd), r = refletDe(s, c.personnageId);
    if (s.reprise && (s.reprise.personnageId !== c.personnageId || c.action.type !== 'publier')) throw new Error('Reprendre les conséquences du résultat conservé avant une nouvelle action.');
    let entree = s.suivis.find(x => x.personnageId === c.personnageId);
    const natif = lireSuiviPassions({ [CLE_PASSIONS_PENDRAGON]: r.passions });
    if (!entree) { entree = { personnageId: c.personnageId, suivi: natif ?? { jour: 'Jour à préciser', usages: [], afflictions: [], crise: null, malheurAnnees: [] } }; s.suivis.push(entree); }
    // Les usages du panneau natif sont réunis avec le registre, y compris après annulation d'une écriture.
    const suivi: SuiviPassions = entree.suivi;
    for (const u of natif?.usages ?? []) if (!suivi.usages.some(x => x.jour === u.jour && x.passion === u.passion)) suivi.usages.push(u);
    if (natif?.crise && !suivi.crise && !s.reprise) suivi.crise = natif.crise;
    const a = c.action, patch: Record<string, unknown> = {}, lancer = (n: number) => de(n, alea);
    const passionValide = (k: string) => { if (!r.regle.passions.includes(k)) throw new Error('Passion absente du pilote.'); return nombre(r, k); };
    const gloire = (n: number) => { patch[r.regle.gloire] = Number(patch[r.regle.gloire] ?? nombre(r, r.regle.gloire)) + n; };
    let motif = '';
    if (s.reprise) {
        const w = s.reprise;
        for (const [k, v] of Object.entries(w.apres)) {
            // Après une annulation attestée sans reçu, conserver le delta du résultat ; une Gloire
            // gagnée entre-temps ne doit pas être remplacée par une ancienne valeur absolue.
            patch[k] = typeof v === 'number' && typeof w.avant[k] === 'number' ? nombre(r, k) + v - Number(w.avant[k]) : v;
        }
        patch[CLE_PASSIONS_PENDRAGON] = suivi; preparer(s, r, patch, `Reprise du résultat conservé : ${w.motif}`);
        s.reprise = null; return validerEtat(s);
    }
    switch (a.type) {
        case 'jour': suivi.jour = a.jour; motif = `Jour fictionnel : ${a.jour}. Les afflictions ne guérissent pas automatiquement.`; break;
        case 'invoquer': {
            if (suivi.jour === 'Jour à préciser') throw new Error('Préciser le jour fictionnel avant une invocation.');
            if (suivi.crise) throw new Error('Résoudre la Crise précédente.');
            if (r.inspiration) throw new Error('Terminer l’Inspiration précédente avant une nouvelle invocation.');
            if (invocationDejaFaite(suivi, a.passion)) throw new Error('Passion déjà invoquée ce jour.');
            const valeur = passionValide(a.passion);
            if (a.attribut && !peutRecevoirLInspiration(a.attribut, r.regle)) throw new Error('Choisir une compétence ou un trait éligible.');
            const effets = { __passionsPendragon: suivi, __honneurPendragon: r.honneur };
            const modificateur = malusAfflictions(effets, a.passion, r.regle) + malusHonneur(effets, a.passion);
            const jet = lancer(20), issue = jugerPendragon(jet, valeur + modificateur).issue;
            suivi.usages = consommerInvocation(suivi, a.passion).usages;
            const inspiration = inspirationNee(issue, a.passion, r.libelles[a.passion] ?? a.passion, regleDe(r));
            if (inspiration) { patch.__inspirationPendragon = { ...inspiration, ...(a.attribut ? { attribut: a.attribut } : {}) }; const croix = r.regle.experience[a.passion]; if (croix) patch[croix] = true; }
            if (issue === 'echec') suivi.crise = { passion: a.passion, valeur, modificateur: 0 };
            if (issue === 'echec-critique') patch[a.passion] = Math.max(0, valeur - 1);
            motif = `Invocation ${r.libelles[a.passion] ?? a.passion} : d20 ${jet}, ${issue}. ${issue === 'echec' ? 'Test distinct de Crise requis.' : issue === 'echec-critique' ? 'Passion −1 (table 4.2) ; Crise éventuelle à décider explicitement par le MJ.' : 'Inspiration native.'}`; break;
        }
        case 'ouvrir-crise':
            suivi.crise = { passion: a.passion, valeur: passionValide(a.passion), modificateur: a.modificateur }; motif = `Crise à tester : ${a.motif}, modificateur +${a.modificateur}.`; break;
        case 'crise': {
            const crise = suivi.crise; if (!crise) throw new Error('Aucun test de Crise en attente.');
            const jet = lancer(20), issue = jugerPendragon(jet, crise.valeur + crise.modificateur).issue;
            motif = `Crise : d20 ${jet}, valeur ${crise.valeur} +${crise.modificateur} : ${issue}.`;
            if (issue === 'critique' || issue === 'succes') {
                const type = issue === 'critique' ? 'folie' : 'melancolie', d6 = lancer(6), duree = dureeAffliction(type, crise.valeur, d6);
                suivi.afflictions.push({ id: `aff-${s.revision}`, type, origine: crise.passion, ...duree, reportee: type === 'melancolie' && a.danger });
                gloire(type === 'folie' && duree.unite === 'an' ? 100 : 25);
                motif += ` ${type}, d6 ${d6} : ${duree.restant} ${duree.unite}(s). ${a.danger && type === 'melancolie' ? 'Report après le danger mortel.' : ''}`;
            } else if (issue === 'echec-critique') patch[crise.passion] = Math.max(0, nombre(r, crise.passion) - 1);
            suivi.crise = null; break;
        }
        case 'malheur':
            if (!a.motif.trim()) throw new Error('Origine et durée fictionnelle à justifier.');
            suivi.afflictions.push({ id: `aff-${s.revision}`, type: 'malheur', origine: a.origine, restant: a.duree, unite: a.unite, reportee: false });
            if (!suivi.malheurAnnees.includes(a.annee)) { gloire(10); suivi.malheurAnnees.push(a.annee); }
            motif = `Malheur : ${a.motif}, ${a.duree} ${a.unite}(s), −2 aux compétences/passions. Gloire 10 une seule fois par an.`; break;
        case 'avancer': {
            const f = suivi.afflictions.find(x => x.id === a.afflictionId); if (!f || f.reportee) throw new Error('Affliction absente ou encore reportée.');
            if (f.unite !== a.unite) throw new Error('Avancer dans l’unité de la durée ; aucune conversion de calendrier implicite.');
            f.restant = Math.max(0, f.restant - a.quantite); motif = `${f.type} : ${a.quantite} ${a.unite}(s) écoulé(s), reste ${f.restant}.`; break;
        }
        case 'remede': {
            const f = suivi.afflictions.find(x => x.id === a.afflictionId); if (!f || !f.restant) throw new Error('Affliction inactive.');
            if (a.genre === 'danger-fini') { if (!f.reportee) throw new Error('Aucun report.'); f.reportee = false; }
            else if (a.genre === 'soins-mensuels') { if (f.type !== 'folie' || f.unite !== 'an') throw new Error('Un mois de soins réduit un an de Folie ; durées courtes à arbitrer selon p. 80.'); f.restant = Math.max(0, f.restant - 1); }
            else f.restant = 0;
            motif = `Remède ${a.genre} : ${a.motif}.`; break;
        }
        case 'fin-inspiration': patch.__inspirationPendragon = null; motif = 'Fin de la situation inspirante ; les usages quotidiens sont conservés.'; break;
        case 'publier': motif = 'Reprise des effets mécaniques conservés dans le registre.'; break;
    }
    patch[CLE_PASSIONS_PENDRAGON] = suivi; preparer(s, r, patch, motif); noter(s, `${r.personnageId} — ${motif}`, true);
    return validerEtat(s);
}
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d);
    return { type: 'passions' as const, role: l.role, revision: s.revision,
        personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId),
        reflets: s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId),
        suivis: s.suivis.filter(r => l.role === 'mj' || r.personnageId === l.personnageId),
        journal: l.role === 'mj' ? s.journal : [], ecriture: l.role === 'mj' ? s.ecriture : null, reprise: l.role === 'mj' ? s.reprise : null };
}
export type VuePassions = ReturnType<typeof vuePour>;
