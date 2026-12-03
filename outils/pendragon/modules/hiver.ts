import { z } from 'zod';
import { baseSchema, baseVide, charge, cle, de, entier, exigerDossier, exigerMJ, identifiant, lire, migrer, nombre, preparer, refletCommande, refletDe, refletSchema, terminer, texte, type Commande, type Contexte, type Lecteur, type Reflet } from './commun';
import { BENEDICTIONS, conception, deriveesHiver, diminutionsAge, entretien, ETAPES_HIVER, experience, multiples, SOURCES_HIVER, survieCheval, survieEnfant, tragedie } from './reglesHiver';
const dossierSchema = z.object({
    id: identifiant, personnageId: identifiant, annee: entier.nonnegative(), age: entier.min(1).max(150),
    etape: entier.min(0).max(11), statut: z.enum(['ouvert', 'propose', 'clos']),
    base: refletSchema, patch: z.record(cle, z.union([z.number(), z.string(), z.boolean()])),
    faits: z.array(z.object({ cle: z.string().min(1).max(600), etape: entier, texte })).max(500),
    notes: z.array(texte).max(100), notesMJ: texte, niveau: texte, prestige: entier.nonnegative(),
}).strict();
const schema = z.object({ ...baseSchema, dossiers: z.array(dossierSchema).max(1000) }).strict();
export type EtatHiver = z.infer<typeof schema>;
export const creerEtat = (): EtatHiver => ({ ...baseVide(), dossiers: [] });
export const validerEtat = (d: unknown) => lire(schema, d);
export const migrerEtat = (d: unknown, v: number) => migrer(schema, d, v);
export const arreterEffets = validerEtat;
const ciblage = z.object({ dossierId: identifiant }).strict();
const operation = z.discriminatedUnion('type', [
    z.object({ type: z.literal('evenement') }).strict(),
    z.object({ type: z.literal('experience'), champ: cle, compenser: cle.optional() }).strict(),
    z.object({ type: z.literal('entretien'), livres: z.number().min(0).max(100000), foyer: z.enum(['seul', 'ecuyer', 'famille']) }).strict(),
    z.object({ type: z.literal('age') }).strict(),
    z.object({ type: z.literal('entourage'), nom: z.string().min(1).max(200), genre: z.enum(['ecuyer', 'demoiselle', 'autre', 'competence']), age: entier.min(1).max(150), valeur: entier.min(0).max(100), service17: entier.min(0).max(4).default(0), service21: entier.min(0).max(130).default(0) }).strict(),
    z.object({ type: z.literal('cheval'), monture: z.enum(['war', 'best', 'squire', 'other_0', 'other_1']), modificateur: entier.min(-20).max(0), equitation: entier.min(0).max(100) }).strict(),
    z.object({ type: z.literal('formation'), genre: z.enum(['trait', 'passion', 'caracteristique', 'competences', 'competence', 'embonpoint']), allocations: z.array(z.object({ champ: cle, points: entier.min(-1).max(6) }).strict()).min(1).max(8), compenser: cle.optional(), autoriser35: z.boolean(), embonpoint: entier.min(0).max(2), bonusEvenement: entier.min(0).max(2) }).strict(),
    z.object({ type: z.literal('bonus-formation'), allocations: z.array(z.object({ champ: cle, points: entier.min(1).max(2) }).strict()).min(1).max(2), justification: z.string().min(1).max(4000) }).strict(),
    z.object({ type: z.literal('gloire'), annuelle: entier.nonnegative(), passive: entier.nonnegative(), hiver: entier.nonnegative() }).strict(),
    z.object({ type: z.literal('prestige'), champ: cle, sens: z.union([z.literal(-1), z.literal(1)]), compenser: cle.optional() }).strict(),
    z.object({ type: z.literal('prestige-naissance'), nom: z.string().min(1).max(200), garantie: z.enum(['heritier', 'conception', 'sante', 'sexe']), sexe: z.enum(['garçon', 'fille']), enfantDuPJ: z.literal(true) }).strict(),
    z.object({ type: z.literal('conception'), nom: z.string().min(1).max(200), con: entier.min(0).max(100), age: entier.min(16).max(100), derniereNaissance: z.boolean(), premiere: z.boolean(), modificateur: entier.min(-100).max(20), sterile: z.boolean() }).strict(),
    z.object({ type: z.literal('enfant'), nom: z.string().min(1).max(200), age: entier.min(1).max(5), modificateur: entier.min(-20).max(0), beni: z.boolean() }).strict(),
]);
export type OperationHiver = z.infer<typeof operation>;
function changer(d: z.infer<typeof dossierSchema>, champ: string, valeur: number) {
    const r = d.base;
    if (!r.regle.experience[champ] && !r.regle.caracteristiques.includes(champ) && !r.regle.passions.includes(champ) && !r.regle.opposes[champ]) throw new Error('Cet Attribut ne peut être augmenté ici.');
    d.patch[champ] = valeur;
    const oppose = r.regle.opposes[champ];
    if (oppose) d.patch[oppose] = Math.max(0, 20 - valeur);
}
function courant(d: z.infer<typeof dossierSchema>): Reflet { return { ...d.base, champs: { ...d.base.champs, ...d.patch } }; }
function compenserCour(d: z.infer<typeof dossierSchema>, champ: string, compenser?: string, appliquer = true) {
    const r = courant(d);
    if (!r.regle.passions.includes(champ) || Number(r.champs[champ]) >= 20 || !champ.startsWith('passions_')) return;
    const cour = champ.split('_').slice(0, 2).join('_') + '_';
    const total = r.regle.passions.filter(k => k.startsWith(cour)).reduce((n, k) => n + Math.min(20, Number(r.champs[k]) || 0), 0);
    if (total < 40) return;
    if (!compenser || compenser === champ || !compenser.startsWith(cour) || !r.regle.passions.includes(compenser) || nombre(r, compenser) < 1) throw new Error('Cour à 40 (hors bonus de critique) : choisir une autre passion de la même cour à diminuer avant le dé ou la récompense.');
    if (appliquer) changer(d, compenser, nombre(r, compenser) - 1);
}
function calculer(d: z.infer<typeof dossierSchema>, o: OperationHiver, alea: () => number) {
    const r = courant(d), valeur = (k: string) => nombre(r, k), lancer = (n: number) => de(n, alea);
    const etape = ({ evenement: 1, experience: 2, entretien: 3, age: 4, entourage: 5, cheval: 6, formation: 7, 'bonus-formation': 7, gloire: 8, prestige: 9, 'prestige-naissance': 9, conception: 10, enfant: 10 })[o.type];
    if (d.etape !== etape) throw new Error('Ce calcul appartient à une autre étape de l’hiver.');
    const marque = o.type === 'experience' ? `exp-${o.champ}` : o.type === 'entourage' ? `ent-${o.genre}-${o.nom}` : o.type === 'cheval' ? `cheval-${o.monture}` : o.type === 'conception' || o.type === 'enfant' ? `${o.type}-${o.nom}` : o.type === 'prestige-naissance' ? `garantie-${o.nom}-${o.garantie}` : o.type === 'prestige' ? `prestige-${d.faits.length}` : o.type;
    if (d.faits.some(f => f.cle === marque)) throw new Error('Ce calcul annuel est déjà conservé ; aucune relance.');
    let resultat = '';
    switch (o.type) {
        case 'evenement': {
            const jet = lancer(20), table = ['Chaste ou Luxurieux', 'Énergique', 'Indulgent ou Rancunier', 'Généreux', 'Honnête ou Trompeur', 'Juste', 'Miséricordieux', 'Modeste ou Fier', 'Prudent ou Téméraire', 'Croyant', 'Sobre', 'Confiant', 'Valeureux', 'Hommage ou Allégeance (Seigneur)', 'Amour (Famille)', 'Honneur', 'Hospitalité', 'Rang', 'Passion Célèbre ou Exaltée', 'Choix du joueur'];
            resultat = `Événement personnel : d20 ${jet}, ${table[jet - 1]} (table 14.1). Jouer le test et les conséquences p. 222–226, puis consigner la décision MJ.`; break;
        }
        case 'experience': {
            const coche = r.regle.experience[o.champ];
            if (!coche || r.champs[coche] !== true || r.regle.caracteristiques.includes(o.champ)) throw new Error('Aucune croix d’expérience pour cet Attribut.');
            compenserCour(d, o.champ, o.compenser, false);
            const jet = lancer(20), avant = valeur(o.champ), apres = experience(avant, jet);
            if (apres > avant) compenserCour(d, o.champ, o.compenser);
            changer(d, o.champ, apres); d.patch[coche] = false;
            resultat = `${r.libelles[o.champ] ?? o.champ} : d20 ${jet}, ${avant} → ${apres}. Croix traitée.`; break;
        }
        case 'entretien':
            d.niveau = entretien(o.livres, o.foyer); resultat = `Entretien £${o.livres}, foyer ${o.foyer} : ${d.niveau}. Pauvre/Démuni : arbitrer les pertes et leur restauration (p. 228–229) avant validation.`; break;
        case 'age': {
            const age = d.age + 1; d.age = age;
            if (age < 35) { resultat = `Âge : ${age} ans ; pas de sénescence.`; break; }
            const a = lancer(6), b = lancer(6), pertes = diminutionsAge(a + b), jets: number[] = [];
            for (let i = 0; i < pertes; i++) {
                const jet = lancer(6); jets.push(jet); if (jet === 6) continue;
                let champ = ['attributes_size', 'attributes_dexterity', 'attributes_strength', 'attributes_constitution', 'attributes_appearance'][jet - 1];
                if (Number(d.patch[champ] ?? r.champs[champ]) <= 5 && champ !== 'attributes_constitution') champ = 'attributes_constitution';
                d.patch[champ] = Number(d.patch[champ] ?? r.champs[champ]) - 1;
            }
            resultat = `Âge ${age} : 2d6 ${a}+${b} = ${pertes} diminution(s) ; d6 [${jets}]. À 5 : infirmité/décrépitude ; CON ≤0 : décès. Le MJ confirme les conséquences et valeurs dérivées.`;
            const con = Number(d.patch.attributes_constitution ?? r.champs.attributes_constitution);
            if (con > 0 && con <= 5) { const jet = lancer(6); resultat += ` Décrépitude : d6 ${jet} contre CON ${con}, ${jet > con ? 'décès' : 'survit à cet hiver'}.`; }
            break;
        }
        case 'entourage': {
            const age = o.age + 1, jet = o.genre === 'competence' && o.valeur < 15 || o.genre === 'ecuyer' && age < 21 ? 0 : lancer(20);
            resultat = `${o.nom}, âge ${age}, d20 ${jet || 'non lancé (automatique)'} : `;
            if (o.genre === 'competence') resultat += o.valeur < 15 || o.valeur < 20 && jet >= 17 || o.valeur >= 20 && jet === 20 ? `compétence ${o.valeur} → ${o.valeur + 1}.` : 'pas de progression.';
            else if (o.genre === 'demoiselle') resultat += jet + o.service17 * 2 + o.service21 * 5 >= 20 ? `mariage (bonus de service +${o.service17 * 2 + o.service21 * 5}).` : `reste dans l’entourage (bonus de service +${o.service17 * 2 + o.service21 * 5}).`;
            else if (o.genre === 'ecuyer') resultat += age < 21 ? 'reste écuyer.' : `départ pour adoubement ; un écuyer noble peut rester, puis part si d20 ≤ âge −20 +5 (${age - 15}). Décision MJ requise.`;
            else resultat += jet === 1 ? 'décès.' : jet === 2 ? 'départ personnel.' : jet === 3 ? 'meilleure offre.' : 'reste.';
            break;
        }
        case 'cheval': { const jet = lancer(20), eq = jet + o.modificateur === 2 ? lancer(20) : null;
            resultat = `${o.monture} : d20 ${jet} ${o.modificateur}, ${eq === null ? '' : `Équitation d20 ${eq}, `}${survieCheval(jet, o.modificateur, eq === null ? undefined : { de: eq, valeur: o.equitation })} Répercuter la décision dans l’écurie existante.`; break; }
        case 'formation': {
            const a = o.allocations;
            if (new Set(a.map(x => x.champ)).size !== a.length) throw new Error('Un Attribut figure deux fois.');
            if (o.genre === 'competences') {
                if (o.bonusEvenement > 0 && d.faits.some(f => f.cle === 'bonus-formation')) throw new Error('Bonus Énergique déjà utilisé.');
                if (a.reduce((n, x) => n + x.points, 0) > 6 + o.bonusEvenement || a.some(x => x.points < 1 || !x.champ.startsWith('skills_') || valeur(x.champ) >= 15 || valeur(x.champ) + x.points > 15)) throw new Error('Six points (plus bonus d’événement explicite), sous le plafond de 15.');
            } else if (a.length !== 1 || ![-1, 1].includes(a[0].points)) throw new Error('Une seule amélioration annuelle.');
            for (const x of a) {
                const v = valeur(x.champ), n = v + x.points;
                if (o.genre === 'trait' && (!r.regle.opposes[x.champ] || x.points !== 1 || n > 19)) throw new Error('Un trait +1, maximum 19 (opposé minimum 1).');
                if (o.genre === 'passion') {
                    if (!r.regle.passions.includes(x.champ) || n < 0 || n > 20) throw new Error('Passion ±1, maximum 20.');
                    if (x.points > 0) {
                        const cour = x.champ.split('_').slice(0, 2).join('_') + '_';
                        const total = r.regle.passions.filter(k => k.startsWith(cour)).reduce((n, k) => n + Math.min(20, Number(r.champs[k]) || 0), 0);
                        if (total >= 40) {
                            if (!o.compenser || o.compenser === x.champ || !o.compenser.startsWith(cour) || !r.regle.passions.includes(o.compenser) || valeur(o.compenser) < 1) throw new Error('Cour à 40 : choisir une autre passion de la même cour à diminuer.');
                            changer(d, o.compenser, valeur(o.compenser) - 1);
                        }
                    }
                }
                if (o.genre === 'caracteristique' && (!r.regle.caracteristiques.includes(x.champ) || x.champ === 'attributes_size' || x.points !== 1 || d.age > 35 || d.age === 35 && !o.autoriser35)) throw new Error('FOR/DEX/CON/ATT seulement, limite de 35 ans soumise au MJ.');
                if (o.genre === 'competence' && (!x.champ.startsWith('skills_') || v < 15 || n > 20 || x.points !== 1)) throw new Error('Une compétence de 15 ou plus, +1, maximum 20.');
                if (o.genre === 'embonpoint') {
                    if (d.age <= 21 || x.points !== 1) throw new Error('Embonpoint après 21 ans, trois fois au plus.');
                    changer(d, 'attributes_size', valeur('attributes_size') + 1);
                    if (o.embonpoint > 0) changer(d, 'attributes_dexterity', valeur('attributes_dexterity') - 1);
                    if (o.embonpoint === 2) changer(d, 'attributes_constitution', valeur('attributes_constitution') - 1);
                    const signe = ['Corpulent', 'Adipeux', 'Obèse'][o.embonpoint];
                    const champSigne = ['identity_distinctive_signs_0', 'identity_distinctive_signs_1'].find(k => !r.champs[k] || /Corpulent|Adipeux|Obèse/i.test(String(r.champs[k])));
                    if (champSigne && Object.hasOwn(r.libelles, champSigne)) d.patch[champSigne] = signe;
                } else changer(d, x.champ, n);
            }
            resultat = `Formation ${o.genre} : ${a.map(x => `${r.libelles[x.champ] ?? x.champ} ${x.points > 0 ? '+' : ''}${x.points}`).join(', ')}. Une option annuelle consommée.${o.genre === 'competences' && o.bonusEvenement > 0 ? ' bonus intégré' : ''}`; break;
        }
        case 'bonus-formation': {
            if (o.allocations.reduce((n, x) => n + x.points, 0) > 2 || new Set(o.allocations.map(x => x.champ)).size !== o.allocations.length) throw new Error('Deux points bonus au plus, sans compétence répétée.');
            if (d.faits.some(f => f.cle === 'formation' && f.texte.includes('bonus intégré'))) throw new Error('Le bonus est déjà intégré à la formation.');
            for (const x of o.allocations) { if (!x.champ.startsWith('skills_') || valeur(x.champ) + x.points > 15) throw new Error('Points bonus dans les compétences, maximum 15.'); changer(d, x.champ, valeur(x.champ) + x.points); }
            resultat = `Bonus Énergique : ${o.allocations.map(x => `${r.libelles[x.champ] ?? x.champ} +${x.points}`).join(', ')}. Accord MJ : ${o.justification}`; break;
        }
        case 'gloire': {
            const avant = valeur(r.regle.gloire), gain = o.annuelle + o.passive + o.hiver, apres = avant + gain;
            d.patch[r.regle.gloire] = apres; d.patch.identity_session_glory = 0;
            d.prestige += Math.floor(apres / 1000) - Math.floor(avant / 1000);
            const ligne = Array.from({ length: 37 }, (_, i) => i).find(i => !r.champs[`history_${i}_year`]);
            if (ligne !== undefined) Object.assign(d.patch, { [`history_${ligne}_year`]: d.annee, [`history_${ligne}_new_glory`]: gain, [`history_${ligne}_total_glory`]: apres, [`history_${ligne}_living_standard`]: d.niveau, [`history_${ligne}_event`]: `Phase d’hiver ${d.annee}` });
            resultat = `Gloire : ${avant} + annuelle ${o.annuelle} + passive ${o.passive} + hiver ${o.hiver} = ${apres}. Prestige disponible : ${d.prestige}. ${ligne === undefined ? 'Historique de fiche plein : bilan conservé dans ce registre.' : ''}`; break;
        }
        case 'prestige':
            if (d.prestige < 1 || o.sens < 0 && !r.regle.passions.includes(o.champ)) throw new Error('Récompense indisponible ou diminution autre qu’une passion.');
            if (o.sens > 0) compenserCour(d, o.champ, o.compenser);
            changer(d, o.champ, Math.max(0, valeur(o.champ) + o.sens)); d.prestige--; resultat = `Prestige : ${r.libelles[o.champ] ?? o.champ} ${o.sens > 0 ? '+1' : '−1'}. Reste ${d.prestige}. Toute nouvelle Gloire passive attend le prochain hiver.`; break;
        case 'prestige-naissance':
            if (d.prestige < 1) throw new Error('Aucune récompense de prestige disponible.');
            d.prestige--; resultat = `Garantie ${o.garantie} : ${o.nom}, enfant du PJ${o.garantie === 'sexe' || o.garantie === 'heritier' ? ` ; sexe désiré : ${o.sexe}` : ''}. Une récompense dépensée (p. 233–234).`; break;
        case 'conception': {
            const garanties = d.faits.filter(f => f.cle.startsWith(`garantie-${o.nom}-`));
            const heritier = garanties.some(f => f.cle === `garantie-${o.nom}-heritier`), conceptionGarantie = heritier || garanties.some(f => f.cle === `garantie-${o.nom}-conception`);
            if (conceptionGarantie) { resultat = `${o.nom} : conception garantie par prestige. ${heritier ? 'Héritier sain, sexe désiré selon la garantie conservée.' : 'Naissance garantie ; santé et sexe à résoudre avec le MJ selon les autres garanties et les circonstances.'}`; break; }
            if (o.sterile) { resultat = `${o.nom} : union stérile, pas de dé.`; break; }
            const jet = o.con - Math.max(0, o.age - 35) - (o.derniereNaissance ? 10 : 0) + o.modificateur > 0 ? lancer(20) : 0;
            const c = conception(o.con, o.age, o.derniereNaissance, o.modificateur, jet);
            resultat = `${o.nom} : CON modifiée ${c.valeur}, d20 ${jet || 'non lancé'}. ${c.texte}`;
            if (c.issue === 'critique') { const d6 = lancer(6), d20 = lancer(20); resultat += ` d6 ${d6}, d20 ${d20} : ${d6 <= 4 ? multiples(d20) : `${d6 === 5 ? 'Garçon' : 'Fille'} béni(e), ${BENEDICTIONS[d20 - 1]}`}.`; if (d6 <= 4 && d20 === 20) { const jets = [lancer(6), lancer(6), lancer(6)]; resultat += ` 3d6 [${jets}] : ${jets.map(j => j % 2 ? 'garçon' : 'fille').join(', ')}${new Set(jets).size === 1 ? ', triplés identiques' : ''}.`; } }
            if (c.issue === 'echec-critique' && !o.derniereNaissance) { const d6 = lancer(6); resultat += ` d6 ${d6} : ${tragedie(d6, o.premiere)}`; if (d6 + Number(o.premiere) === 5) { const sexe = lancer(6); resultat += ` Sexe : d6 ${sexe}, ${sexe % 2 ? 'garçon' : 'fille'}.`; } resultat += ' PJ : lutte CON/FOR/TAI si accord ; Maïeutique peut changer une seule issue fatale (p. 235).'; }
            if (garanties.length) resultat += ` Garanties de santé/sexe à appliquer à ce résultat : ${garanties.map(f => f.texte).join(' ')}`;
            break;
        }
        case 'enfant': {
            const jet = o.beni ? null : lancer(20), sain = o.beni || survieEnfant(o.age, jet!, o.modificateur);
            resultat = `${o.nom}, ${o.age} an(s) : ${o.beni ? 'naissance bénie, sans dé' : `d20 ${jet}, modificateur ${o.modificateur}`} : ${sain ? 'enfant sain' : `décès, cause d6 ${lancer(6)} (1–3 maladie ; 4–5 accident ; 6 disparition)`}. Démuni : arbitrer p. 228 / table 14.9 avant le jet.`; break;
        }
    }
    d.faits.push({ cle: marque, etape: d.etape, texte: resultat });
}
export function appliquerCommande(donnees: unknown, cmd: Commande, l: Lecteur, contexte: Contexte, alea = Math.random): EtatHiver {
    const s = validerEtat(donnees); s.revision++;
    if (cmd.id === 'reflet') { refletCommande(s, cmd, l, contexte); return validerEtat(s); }
    if (s.ecriture) throw new Error('Une écriture attend sa confirmation au poste MJ.');
    if (cmd.id === 'ouvrir') {
        exigerMJ(l);
        const c = charge(z.object({ personnageId: identifiant, annee: entier.nonnegative(), age: entier.min(1).max(149), prestige: entier.nonnegative() }).strict(), cmd);
        const r = refletDe(s, c.personnageId);
        if (s.dossiers.some(d => d.personnageId === c.personnageId && (d.annee >= c.annee || d.statut !== 'clos'))) throw new Error('Hiver déjà ouvert/archivé ou année antérieure.');
        s.dossiers.push({ id: `hiver-${s.revision}`, ...c, etape: 0, statut: 'ouvert', base: r, patch: {}, faits: [], notes: [], notesMJ: '', niveau: '', prestige: c.prestige });
        return validerEtat(s);
    }
    const c = charge(z.object({ dossierId: identifiant, operation: operation.optional(), texte: texte.optional(), champ: cle.optional(), valeur: z.union([z.number().finite(), z.string().max(4000), z.boolean()]).optional(), source: texte.optional() }).strict(), cmd);
    const d = s.dossiers.find(d => d.id === c.dossierId); if (!d) throw new Error('Dossier introuvable.');
    exigerDossier(l, d.personnageId);
    if (d.statut !== 'ouvert') throw new Error('Cet hiver est en lecture seule.');
    if (cmd.id === 'note') { if (!c.texte?.trim()) throw new Error('Texte requis.'); d.notes.push(c.texte); }
    else {
        exigerMJ(l);
        if (cmd.id === 'calculer' && c.operation) calculer(d, c.operation, alea);
        else if (cmd.id === 'decision' && c.texte?.trim() && c.source?.trim()) {
            if (c.champ) { if (!Object.hasOwn(d.base.libelles, c.champ) || c.champ.startsWith('__') || c.valeur === undefined) throw new Error('Champ de fiche inconnu.'); d.patch[c.champ] = c.valeur; }
            d.faits.push({ cle: `decision-${s.revision}`, etape: d.etape, texte: `Décision MJ (${c.source}) : ${c.texte}` });
        } else if (cmd.id === 'recalculer-derivees' && c.texte?.trim()) {
            // Le MJ examine les exceptions (blessure mortelle, bonus surnaturel) avant cette décision.
            const calcul = deriveesHiver(courant(d).champs);
            for (const [k, v] of Object.entries(calcul)) if (Object.hasOwn(d.base.libelles, k)) d.patch[k] = v;
            if (Object.hasOwn(d.base.libelles, 'combat_current_hp')) d.patch.combat_current_hp = Math.min(Number(d.patch.combat_current_hp ?? d.base.champs.combat_current_hp), calcul.combat_max_hp);
            d.faits.push({ cle: `derivees-${s.revision}`, etape: d.etape, texte: `Caractéristiques dérivées recalculées (p. 48–49), PV actuels sans guérison. Exceptions examinées : ${c.texte}` });
        } else if (cmd.id === 'reconcilier' && c.texte?.trim()) {
            d.base = refletDe(s, d.personnageId);
            d.faits.push({ cle: `reconciliation-${s.revision}`, etape: d.etape, texte: `Relecture de la fiche et confirmation des valeurs proposées : ${c.texte}` });
        } else if (cmd.id === 'note-mj') d.notesMJ = c.texte ?? '';
        else if (cmd.id === 'valider-etape') {
            charge(ciblage, cmd);
            if (d.etape >= 11) throw new Error('Les onze étapes sont déjà validées.');
            d.faits.push({ cle: `validation-${d.etape}`, etape: d.etape, texte: `${ETAPES_HIVER[d.etape]} validée par le MJ (${SOURCES_HIVER[d.etape]}).` }); d.etape++;
        } else if (cmd.id === 'clore') {
            charge(ciblage, cmd); if (d.etape !== 11) throw new Error('Valider les onze étapes avant le bilan final.');
            preparer(s, d.base, d.patch, `Hiver ${d.annee} — ${d.base.nom}`); d.statut = 'propose';
        } else throw new Error('Commande d’hiver inconnue ou incomplète.');
    }
    return validerEtat(s);
}
export function terminerEcriture(d: unknown, p: string, t: string, ok: boolean, force: boolean, detail: string) {
    const s = terminer(schema, d, p, t, ok, force, detail);
    const dossier = s.dossiers.find(x => x.personnageId === p && x.statut === 'propose');
    if (dossier) dossier.statut = ok ? 'clos' : 'ouvert';
    return validerEtat(s);
}
export function vuePour(d: unknown, l: Lecteur, contexte: Contexte) {
    const s = validerEtat(d);
    return { type: 'hiver' as const, role: l.role, revision: s.revision, etapes: ETAPES_HIVER, sources: SOURCES_HIVER,
        personnages: contexte.personnages.filter(p => l.role === 'mj' || p.id === l.personnageId),
        reflets: s.reflets.filter(r => l.role === 'mj' || r.personnageId === l.personnageId),
        dossiers: s.dossiers.filter(x => l.role === 'mj' || x.personnageId === l.personnageId).map(x => ({ ...x, notesMJ: l.role === 'mj' ? x.notesMJ : '' })),
        ecriture: l.role === 'mj' ? s.ecriture : null };
}
export type VueHiver = ReturnType<typeof vuePour>;
