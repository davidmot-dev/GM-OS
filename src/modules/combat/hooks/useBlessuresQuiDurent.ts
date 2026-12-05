import { useEffect } from 'react';
import { LOCALISATIONS } from '../../dice/systemes/runequest';
import { useJournalStore } from '../../journal/useJournalStore';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { gmToast } from '../../../stores/useToastStore';
import { blessuresDe, cleDesBlessures, totalDuCombattant } from '../blessuresQuiDurent';
import { perdreAuTotal } from '../coupsLocalises';
import { auPassageDuRound, roundsRestants } from '../logic/blessuresDeRuneQuest';
import { zonesDuCombattant } from '../logic/coupsDeRuneQuest';
import { porteLEtiquetteDeMort } from '../logic/RecitDuCombat';
import type { Combatant } from '../types';
import { useBlessuresDeRuneQuestStore } from '../useBlessuresDeRuneQuestStore';
import { useCombatStore } from '../useCombatStore';

/**
 * **Le round qui passe, et la fin du combat** — RuneQuest, les blessures qui durent, registre § 317,
 * T3 (05/12/2026).
 *
 * ⛔ **On suit le numéro du round, pas `nextTurn`.** En RuneQuest, « Round suivant » des rangs
 * d'action avance le round d'un bloc (`avancerLeRound`), sans passer par le tour suivant de Combat-OS :
 * s'accrocher au tour aurait manqué la moitié des rounds (C2). Chaque round franchi se traite **une
 * seule fois** : le dernier traité est gardé au magasin, persisté (C9). Un retour en arrière ne traite
 * rien ; un round qui repart à 1 ou une autre scène recale le compte sans rien traiter.
 *
 * À chaque round franchi, pour chaque combattant encore en vie : la mort s'annonce si le total était à
 * 0 ou moins, ou si une hémorragie arrive à son terme (Q2 : le meneur confirme) ; puis chaque zone
 * vitale au double retire 1 PV au total, par la porte des dégâts, avec sa ligne au journal (C3).
 *
 * Quand le plateau se vide — « Fin de combat », « Vider » —, chaque hémorragie encore en cours
 * s'écrit au journal, puis les blessures du combat s'effacent (Q4, C12). Un plateau **garé** sous sa
 * scène n'est pas fini : ses blessures restent.
 *
 * Fenêtre du meneur seule (`App.tsx`) : le hub retirerait un second PV.
 */

const nomDeLaZone = (cle: string) => LOCALISATIONS.find(l => l.cle === cle)?.label.toLowerCase() ?? cle;

/** Seules la tête, la poitrine et l'abdomen saignent (p. 148). */
const HEMORRAGIE_DE: Record<string, string> = { tete: 'de la tête', poitrine: 'de la poitrine', abdomen: 'de l’abdomen' };

/** Le statut « Mort » (`dead` de la carte, ou `mort`) : la règle commune du récit et de la Galerie. */
const estMort = (c: Combatant) => porteLEtiquetteDeMort(c);

/** La fiche tenue par la campagne pour un PJ ou un PNJ de la Galerie, sinon celle du plateau. */
function ficheDe(c: Combatant): Record<string, unknown> | undefined {
    const session = useSessionOSStore.getState();
    if (c.sourcePlayerId) {
        return session.players.flatMap(p => p.characters).find(x => x.id === c.sourcePlayerId)?.sheetData ?? c.sheetData;
    }
    if (c.sourceEntityId) return session.entities.find(e => e.id === c.sourceEntityId)?.sheetData ?? c.sheetData;
    return c.sheetData;
}

/** Le passage au round `round` : annonces, puis pertes au double. */
function passerLeRound(round: number): void {
    const session = useSessionOSStore.getState();
    const pilote = session.getActiveDriver();
    const regle = pilote?.combat?.coupsLocalises;
    if (!regle) return;
    const { combatants, sceneId } = useCombatStore.getState();
    for (const c of combatants) {
        if (estMort(c)) continue;
        const cle = cleDesBlessures(c);
        const fiche = ficheDe(c);
        const total = totalDuCombattant(pilote, fiche, c.hp);
        const magasin = useBlessuresDeRuneQuestStore.getState();
        const { hemorragies, mortAnnoncee } = blessuresDe(magasin.parCombattant, cle);
        const passage = auPassageDuRound(zonesDuCombattant(regle, fiche), total, hemorragies, round);
        const raisons = [
            ...(passage.mortDuTotal ? [`${total} PV au total à la fin du round : mort, sauf soin qui le ramène au-dessus de 0 (p. 146-147)`] : []),
            ...passage.echues.map(h => `meurt d’hémorragie : ${nomDeLaZone(h.zone)} hors d’usage depuis ${h.duree} rounds sans soin (p. 148)`),
        ];
        if (raisons.length > 0 && !mortAnnoncee) {
            magasin.annoncerLaMort(cle, raisons[0]);
            gmToast(`${c.name} — ${raisons[0]}. À confirmer sur sa carte.`, 'info');
        }
        if (passage.pertes.length > 0) {
            const n = passage.pertes.length;
            useJournalStore.getState().addEvent({
                type: 'COMBAT',
                title: `${c.name} — ${n} PV perdu${n > 1 ? 's' : ''} au round ${round}`,
                content: `${passage.pertes.map(nomDeLaZone).join(', ')} au double : 1 PV perdu au total par zone et par round, jusqu’aux Premiers soins ou à un soin magique (p. 148).`,
                sceneId: sceneId ?? undefined,
            });
            perdreAuTotal(c, n);
        }
    }
}

/** La fin du combat : les hémorragies en cours au journal, puis le décompte se vide (C12). */
function fermerLeCombat(combatants: readonly Combatant[], round: number, sceneId: string | null | undefined): void {
    const magasin = useBlessuresDeRuneQuestStore.getState();
    const lignes = combatants.flatMap(c => blessuresDe(magasin.parCombattant, cleDesBlessures(c)).hemorragies
        .filter(h => !h.arretee)
        .map(h => `${c.name} — hémorragie ${HEMORRAGIE_DE[h.zone] ?? nomDeLaZone(h.zone)} en cours, ${roundsRestants(h, round)} rounds restaient (p. 148).`));
    if (lignes.length > 0) {
        useJournalStore.getState().addEvent({
            type: 'COMBAT',
            title: 'Fin du combat — hémorragies en cours',
            content: `${lignes.join('\n')}\nLa suite se joue à la table : Premiers soins, ou la mort au terme du délai.`,
            sceneId: sceneId ?? undefined,
        });
    }
    magasin.clore();
}

/** S'abonne au plateau ; rend de quoi se désabonner. Exporté pour l'essai. */
export function suivreLesBlessures(): () => void {
    const magasin = useBlessuresDeRuneQuestStore.getState();
    if (magasin.dernierRoundTraite === undefined) magasin.noterLeRoundTraite(useCombatStore.getState().round);
    return useCombatStore.subscribe((etat, precedent) => {
        const autreScene = etat.sceneId !== precedent.sceneId;
        const gare = !!precedent.sceneId && etat.combatsGares?.[precedent.sceneId]?.combatants === precedent.combatants;
        if (precedent.combatants.length > 0 && etat.combatants.length === 0 && !gare) {
            fermerLeCombat(precedent.combatants, precedent.round, precedent.sceneId);
        }
        if (etat.round === precedent.round && !autreScene) return;
        const { dernierRoundTraite, noterLeRoundTraite } = useBlessuresDeRuneQuestStore.getState();
        const dernier = dernierRoundTraite ?? precedent.round;
        if (autreScene || etat.round === 1 || etat.round < 1) {
            noterLeRoundTraite(etat.round);
            return;
        }
        if (etat.round <= dernier) return;
        // Noté d'abord : les pertes repassent par le plateau, qui rappelle cet abonné.
        noterLeRoundTraite(etat.round);
        for (let r = dernier + 1; r <= etat.round; r++) passerLeRound(r);
    });
}

/** Monté dans `App.tsx`, au poste du meneur seulement, comme `useSuiviSanteVoyageur`. */
export function useBlessuresQuiDurent(actif: boolean): void {
    useEffect(() => (actif ? suivreLesBlessures() : undefined), [actif]);
}
