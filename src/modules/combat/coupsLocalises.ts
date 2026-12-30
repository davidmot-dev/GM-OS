import i18next from 'i18next';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { HealthInterpreter } from '../session/logic/HealthInterpreter';
import { useJournalStore } from '../journal/useJournalStore';
import { gmToast } from '../../stores/useToastStore';
import { useCombatStore } from './useCombatStore';
import type { Combatant } from './types';
import type { DamageImpact, HealthSystem } from '../../types/entity.types';
import { coupLocaliseSelonLeJeu } from './logic/coupsDeRuneQuest';
import { champDeSantePrincipale, santeAffichee } from './logic/SanteDuCombattant';
import { raconterLImpact } from './logic/RecitDeLImpact';
import { noterLaBlessure } from './blessuresQuiDurent';

/**
 * **Porter un coup localisé à un combattant** — RuneQuest, 2026-10-30. Une seule
 * porte pour la carte du combattant et pour le panneau de jet.
 *
 * Un PJ ou un PNJ de la Galerie passe par `handleApplyImpact`, qui applique la règle
 * (`coupLocaliseSelonLeJeu`), écrit la fiche, reflète le plateau et consigne : le
 * même chemin que tous les dégâts. Le combattant autonome — l'adversaire fabriqué
 * dans Combat-OS — n'a pas de fiche de campagne : la même règle s'applique ici, sur
 * le plateau.
 */
export function porterUnCoupLocalise(c: Combatant, zone: string, points: number, soin = false, sansArmure = false): void {
    if (!soin) useCombatStore.getState().consignerLOuvertureDuCombat();
    // Un coup critique ignore l'armure (RQ-A3, 03/11/2026) : la règle le lit sur l'impact.
    const impact = { value: Math.max(0, Math.trunc(points)), isRecovery: soin, location: zone, ...(sansArmure ? { sansArmure } : {}) };
    const session = useSessionOSStore.getState();
    if (c.isPlayer && c.sourcePlayerId) return session.handleApplyImpact(c.sourcePlayerId, 'pc', impact);
    if (c.sourceEntityId) return session.handleApplyImpact(c.sourceEntityId, 'npc', impact);

    const pilote = session.getActiveDriver();
    const regle = coupLocaliseSelonLeJeu(pilote?.combat?.coupsLocalises, c.sheetData, impact);
    if (!regle) return;
    // Les blessures qui durent (§ 317) : le combattant autonome est sur le plateau, au round en cours.
    noterLaBlessure(c.id, pilote?.combat?.coupsLocalises, c.sheetData, regle, useCombatStore.getState().round);
    appliquerSurLePlateau(c, regle.impact, regle.fiche, regle.texte);
}

/**
 * **Retirer des points au total, sans zone** — la perte de 1 PV par round d'une zone vitale au double
 * (RuneQuest, p. 148 ; registre § 317, T3, 05/12/2026). Par la même porte que les coups : la fiche
 * d'un PJ ou d'un PNJ de la Galerie, ou le plateau pour le combattant autonome.
 *
 * `precisions` ne change rien au compte : la zone et le calcul que le journal doit dire (Warhammer, T6).
 */
export function perdreAuTotal(c: Combatant, points: number, precisions: Pick<DamageImpact, 'location' | 'calcul'> = {}): void {
    const impact = { value: Math.max(0, Math.trunc(points)), ...precisions };
    if (impact.value === 0) return;
    const session = useSessionOSStore.getState();
    if (c.isPlayer && c.sourcePlayerId) return session.handleApplyImpact(c.sourcePlayerId, 'pc', impact);
    if (c.sourceEntityId) return session.handleApplyImpact(c.sourceEntityId, 'npc', impact);
    appliquerSurLePlateau(c, impact, {});
}

/** Le combattant autonome n'a pas de fiche de campagne : l'impact s'applique sur le plateau. */
function appliquerSurLePlateau(c: Combatant, impact: DamageImpact, fiche: Record<string, number>, texte?: string): void {
    const pilote = useSessionOSStore.getState().getActiveDriver();
    const avant = (santeAffichee(c) ?? HealthInterpreter.createDefault('hp')) as HealthSystem;
    const healthSystem = HealthInterpreter.calculateNextState(avant, impact);
    const hp = Number(healthSystem.data.current ?? c.hp);
    // La jauge de la carte lit la fiche : le total s'y écrit aussi.
    const principale = champDeSantePrincipale(pilote);
    useCombatStore.getState().updateCombatant(c.id, {
        hp, healthSystem,
        sheetData: { ...(c.sheetData ?? {}), ...fiche, ...(principale ? { [principale]: hp } : {}) },
    });
    useCombatStore.getState().noterUnCoup(c.id, impact);
    if (texte) gmToast(`${c.name} — ${texte}`, 'info');
    useJournalStore.getState().addEvent({
        type: 'COMBAT',
        title: i18next.t('modules:session.events.impact_title', { name: c.name }),
        content: `${texte ? `${texte}\n` : ''}${raconterLImpact(impact, { hp, maxHp: c.hpMax, healthSystem })}`,
        sceneId: useCombatStore.getState().sceneId ?? undefined,
    });
}
