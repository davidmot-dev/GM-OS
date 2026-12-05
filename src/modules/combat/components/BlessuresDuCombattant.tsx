import React from 'react';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useJournalStore } from '../../journal/useJournalStore';
import { LOCALISATIONS } from '../../dice/systemes/runequest';
import { blessuresDe, cleDesBlessures, etatsDesBlessures, totalDuCombattant } from '../blessuresQuiDurent';
import { roundsRestants, type EtatDeBlessure, type Hemorragie } from '../logic/blessuresDeRuneQuest';
import { useBlessuresDeRuneQuestStore } from '../useBlessuresDeRuneQuestStore';
import { useCombatStore } from '../useCombatStore';
import type { Combatant } from '../types';

/**
 * **Les blessures qui durent, sur la carte du combattant** — RuneQuest, registre § 317, T5
 * (05/12/2026), dessiné sur Stitch (`Stitch/runequest-blessures-carte/`) et choisi par David (« ok
 * pour les vignettes stitch »). Sous les coups localisés :
 * - les états relus sur la fiche, chacun avec sa raison (C7) ;
 * - une ligne par hémorragie : le décompte, et « Hémorragie arrêtée » — Premiers soins réussis ou
 *   soin magique, dits à la table (Q3, C4) ;
 * - le bandeau de la mort annoncée : **Mort** pose le statut, **Écarter** retire l'annonce. Rien
 *   n'est posé sans le meneur (Q2, C5).
 */
const TEINTES: Record<EtatDeBlessure, string> = {
    inconscient: 'border-etat-danger/60 bg-etat-danger/15 text-etat-danger',
    'ne-peut-agir': 'border-etat-danger/60 bg-etat-danger/15 text-etat-danger',
    'hors-combat': 'border-etat-danger/60 bg-etat-danger/15 text-etat-danger',
    neutralise: 'border-etat-danger/60 bg-etat-danger/15 text-etat-danger',
    'au-sol': 'border-etat-alerte/60 bg-etat-alerte/15 text-etat-alerte',
};

const nomDeLaZone = (cle: string) => LOCALISATIONS.find(l => l.cle === cle)?.label.toLowerCase() ?? cle;

/** Le statut « Mort » de la carte (`dead`, 💀), comme le menu des statuts le pose. */
const MORT = { name: 'dead', icon: '💀', duration: 0 };

const BlessuresDuCombattant: React.FC<{ combatant: Combatant; valeurs: Record<string, unknown> }> = ({ combatant, valeurs }) => {
    const pilote = useSessionOSStore(s => s.getActiveDriver());
    const regle = pilote?.combat?.coupsLocalises;
    const cle = cleDesBlessures(combatant);
    // Un objet du magasin, ou rien : ce sélecteur ne fabrique pas de tableau (pas de boucle de rendu).
    const notees = useBlessuresDeRuneQuestStore(s => s.parCombattant[cle]);
    const round = useCombatStore(s => s.round);
    if (!regle) return null;

    const blessures = blessuresDe(notees ? { [cle]: notees } : {}, cle);
    const etats = etatsDesBlessures(regle, valeurs, totalDuCombattant(pilote, valeurs, combatant.hp), blessures);
    const { hemorragies, mortAnnoncee } = blessures;
    if (etats.length === 0 && hemorragies.length === 0 && !mortAnnoncee) return null;

    const magasin = useBlessuresDeRuneQuestStore.getState;
    const consigner = (title: string, content: string) => useJournalStore.getState().addEvent({
        type: 'COMBAT', title, content, sceneId: useCombatStore.getState().sceneId ?? undefined,
    });
    const arreter = (h: Hemorragie) => {
        magasin().arreterLHemorragie(cle, h.zone, round);
        consigner(`${combatant.name} — hémorragie arrêtée`,
            `L’hémorragie (${nomDeLaZone(h.zone)}) est arrêtée au round ${round} : Premiers soins réussis ou soin magique (p. 149).`);
    };
    const confirmerLaMort = () => {
        useCombatStore.getState().addStatus(combatant.id, MORT);
        magasin().ecarterLAnnonce(cle);
        consigner(`${combatant.name} — mort`, `${mortAnnoncee} — confirmé par le meneur.`);
    };

    return (
        <div data-blessures-qui-durent className="mx-3 my-1 space-y-1.5 text-ui-10">
            <span className="stitch-label text-app-text">Blessures qui durent</span>
            {etats.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {etats.map(e => (
                        <span key={e.etat} data-etat-de-blessure={e.etat} className="flex items-center gap-1.5 break-words">
                            <span className={`px-1.5 py-0.5 rounded-md border font-bold uppercase tracking-wide ${TEINTES[e.etat]}`}>{e.libelle}</span>
                            <span className="text-app-text/70">{e.raison}</span>
                        </span>
                    ))}
                </div>
            )}
            {hemorragies.map(h => {
                const restants = roundsRestants(h, round);
                return h.arretee ? (
                    <p key={`${h.zone}-${h.debut}`} data-hemorragie={h.zone} data-arretee className="text-app-text/45">
                        Hémorragie — {nomDeLaZone(h.zone)} : arrêtée{h.arreteeAuRound !== undefined ? ` au round ${h.arreteeAuRound}` : ''}
                    </p>
                ) : (
                    <div key={`${h.zone}-${h.debut}`} data-hemorragie={h.zone} className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-app-text">Hémorragie — {nomDeLaZone(h.zone)}</span>
                        <span className="h-1.5 w-24 shrink-0 overflow-hidden rounded-sm bg-app-border/30" aria-hidden>
                            <span className="block h-full bg-etat-danger" style={{ width: `${Math.round((100 * restants) / h.duree)}%` }} />
                        </span>
                        <span data-rounds-restants={restants} className="text-app-text/70">
                            {restants > 0 ? `meurt dans ${restants} round${restants > 1 ? 's' : ''} sans soin` : 'délai écoulé (p. 148)'}
                        </span>
                        <button type="button" onClick={() => arreter(h)}
                            title="Premiers soins réussis (un round) ou soin magique : l’hémorragie et la perte de PV de cette zone s’arrêtent (p. 148-149)."
                            className="ml-auto px-2 py-0.5 rounded-md border border-app-border/50 font-bold hover:border-accent/50 hover:text-accent">
                            Hémorragie arrêtée
                        </button>
                    </div>
                );
            })}
            {mortAnnoncee && (
                <div data-mort-annoncee role="alert" className="flex flex-wrap items-center gap-2 rounded-md bg-accent px-2 py-1.5 text-app-on-accent">
                    <span className="min-w-0 flex-1 break-words">Mort annoncée — {mortAnnoncee}</span>
                    <button type="button" onClick={confirmerLaMort}
                        className="px-2 py-0.5 rounded-md bg-app-on-accent font-bold uppercase tracking-wide text-accent">
                        Mort
                    </button>
                    <button type="button" onClick={() => magasin().ecarterLAnnonce(cle)}
                        title="Un soin est arrivé à temps, ou la table en décide autrement : l’annonce se retire."
                        className="px-2 py-0.5 rounded-md border border-app-on-accent/70 font-bold uppercase tracking-wide">
                        Écarter
                    </button>
                </div>
            )}
        </div>
    );
};

export default BlessuresDuCombattant;
