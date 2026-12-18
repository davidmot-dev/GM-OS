import React, { useState } from 'react';
import { Swords } from 'lucide-react';
import { useCombatStore } from '../useCombatStore';
import { useDiceStore } from '../../../stores/useDiceStore';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';
import { DiceEngine } from '../../dice/DiceEngine';
import { valeursDuCombattant } from '../ficheDesCombattants';
import { typesDeDegats } from '../logic/TypesDeDegats';
import { champsProposes } from '../../dice/demandeDeJet';
import {
    CHOIX_DARKEOS, audaceDeLaFiche, lancerArkeos, tenterLaBaraka, type ChoixDArkeos, type JetDArkeos,
} from '../../dice/systemes/arkeos';
import { PreparationArkeos, SuitesArkeos } from '../../session/components/fields/ArkeosAuJet';
import type { Combatant } from '../types';
import type { GameDriver } from '../../../types/drivers';
import type { SheetTemplate } from '../../../data/defaultSheetTemplates';

/**
 * **« Affronter » — un adversaire d'Arkeos Adventures** (18/12/2026). David : « on continuera la suite
 * (combat os, archetype, souvenir, après) », puis « fais la suite ».
 *
 * Le Meneur ne lance rien : l'adversaire **est** un niveau de Danger, et c'est le héros qu'il vise qui
 * mise de l'Audace contre lui (p. 37, 40-41). Sa jauge sur la carte tient ce Danger. Une armure ajoute
 * 1 à 3 au Danger à battre (p. 58), réglé à la main. À la fin du tour (p. 55-56) :
 * - le héros l'emporte : ses Touches, Amplitude comprise, **ôtent autant au Danger** de l'adversaire ;
 * - il échoue : il **encaisse** les Touches sur son Audace ;
 * - égalité : statu quo, ou la Baraka, qui met l'un ou l'autre à zéro (p. 53).
 *
 * Mêmes cartes que le panneau de jet (`PreparationArkeos`, `SuitesArkeos`), même logique (`lancerArkeos`).
 * Un seul écrivain de la santé : `applyDamage`, pour l'Audace du héros (par sa fiche) comme pour le
 * Danger de l'adversaire. Chaque coup ne s'applique qu'une fois par mise.
 */
export const AffrontementDArkeos: React.FC<{
    combattant: Combatant;
    cible: Combatant | null;
    driver: Pick<GameDriver, 'jet' | 'combat' | 'ressourcesDeTable'>;
    /** Le gabarit des héros, pour proposer leurs Traits (Action, Réflexion, Interaction). */
    gabarit: SheetTemplate | null;
    campaignId?: string | null;
}> = ({ combattant, cible, driver, gabarit, campaignId }) => {
    const combattants = useCombatStore(s => s.combatants);
    const adversaire = combattants.find(c => c.id === combattant.id) ?? combattant;
    const heros = cible ? combattants.find(c => c.id === cible.id) ?? cible : null;
    const regle = driver.jet?.arkeos ?? {};
    const type = typesDeDegats(driver as GameDriver)[0] ?? '';
    const reserves = useRessourcesDeTableStore();

    const danger = Number.isFinite(adversaire.hp) ? Math.max(0, adversaire.hp as number) : null;
    const valeursDuHeros = heros ? valeursDuCombattant(heros) : {};
    /*
      L'Audace d'un héros lié (PJ ou PNJ de la campagne) se lit sur sa fiche, qui fait foi : `applyDamage` y
      écrit, et ses points de vie la suivent (`hpQuiSuitLaFiche`). Un héros posé sur le seul plateau n'a que
      ses points de vie : c'est eux que `applyDamage` déplace.
    */
    const lie = !!heros && (!!heros.sourcePlayerId || !!heros.sourceEntityId);
    const audace = audaceDeLaFiche(regle, !lie && Number.isFinite(heros?.hp) && regle.audace
        ? { ...valeursDuHeros, [regle.audace]: heros!.hp } : valeursDuHeros);
    const composante = driver.jet?.seuil?.[0];
    const traits = composante && gabarit ? champsProposes(composante, gabarit.sections, valeursDuHeros) : [];
    const ressources = driver.ressourcesDeTable ?? [];
    const intrigue = regle.intrigue && campaignId && ressources.some(r => r.id === regle.intrigue)
        ? reserves.valeur(campaignId, ressources, regle.intrigue) : undefined;

    const [traitChoisi, setTraitChoisi] = useState(traits[0]?.id ?? '');
    const [bonusSaisi, setBonusSaisi] = useState('0');
    const [choix, setChoix] = useState<ChoixDArkeos>(() => ({ ...CHOIX_DARKEOS, danger: danger ?? CHOIX_DARKEOS.danger }));
    const [jet, setJet] = useState<JetDArkeos | null>(null);
    const [mise, setMise] = useState(0);
    const [encaissee, setEncaissee] = useState<number | null>(null);
    const [infligee, setInfligee] = useState<number | null>(null);
    const [motSouvenir, setMotSouvenir] = useState<string | null>(null);

    const bonusDe = (id: string) => Math.trunc(Number(valeursDuHeros[id] ?? 0)) || 0;
    const trait = traits.length ? bonusDe(traitChoisi) : Math.trunc(Number(bonusSaisi)) || 0;
    const nomDuTrait = traits.find(t => t.id === traitChoisi)?.label;

    const miser = () => {
        if (!heros || choix.mise > audace.disponible) return;
        const r = lancerArkeos(trait, choix, audace, () => DiceEngine.roll(6), () => DiceEngine.roll(10));
        setJet(r);
        setMise(m => m + 1);
        setMotSouvenir(null);
        // Le Souvenir utile prend son point d'Intrigue en misant (p. 26, 50), comme au panneau de jet.
        if (choix.souvenir) {
            if (regle.intrigue && campaignId && intrigue !== undefined) {
                const { avertissements } = reserves.depenser(campaignId, ressources, regle.intrigue, 1, `${heros.name} contre ${adversaire.name} : Souvenir utile`);
                setMotSouvenir([`−1 ${ressources.find(x => x.id === regle.intrigue)?.label ?? 'Intrigue'} (Souvenir utile)`, ...avertissements].join(' '));
            }
            setChoix(c => ({ ...c, souvenir: false }));
        }
        const maintenant = new Date();
        useDiceStore.getState().setLastRoll({
            ...r, id: `arkeos-${heros.id}-${maintenant.getTime()}`, timestamp: maintenant,
            title: `${heros.name} affronte ${adversaire.name}${nomDuTrait ? ` · ${nomDuTrait}` : ''}`,
        } as never);
    };

    const encaisser = () => {
        if (!heros || !jet || encaissee === mise) return;
        const perte = jet.arkeos.baraka === 'audace' ? audace.reserve : jet.arkeos.touches;
        if (perte > 0) useCombatStore.getState().applyDamage(perte, type, [heros.id]);
        setEncaissee(mise);
    };
    const infliger = () => {
        if (!jet || infligee === mise || danger === null) return;
        const coup = jet.arkeos.baraka === 'danger' ? danger : jet.arkeos.touches;
        if (coup > 0) useCombatStore.getState().applyDamage(coup, type, [adversaire.id]);
        // La mise suivante part du Danger restant : en Résolution étendue, on rejoue jusqu'à ce qu'il tombe à zéro.
        setChoix(c => ({ ...c, danger: Math.max(0, danger - coup) }));
        setInfligee(mise);
    };

    const a = jet?.arkeos;
    const coup = a ? (a.baraka === 'danger' ? danger ?? 0 : a.bilan === 'reussite' ? a.touches : 0) : 0;
    const champ = 'w-14 rounded border border-app-border bg-app-bg px-1 py-0.5 text-center';
    return (
        <section data-affrontement data-affrontement-arkeos data-ouvert-sur-le-jet className="space-y-2 rounded-xl border border-accent/60 p-3 text-ui-11">
            <h4 className="text-ui-10 font-black uppercase tracking-widest text-app-text">
                {heros ? `${heros.name} affronte ${adversaire.name}` : `Affronter ${adversaire.name}`}
            </h4>
            {!heros ? (
                <p data-sans-cible className="text-etat-alerte">La carte ne vise aucun héros : choisir sa cible, puis revenir.</p>
            ) : (
                <>
                    <p data-cible-de-l-attaque={heros.id} className="text-app-muted">
                        Le Meneur ne lance pas : {heros.name} mise de l’Audace contre le Danger de {adversaire.name}
                        {danger === null ? ', à régler ci-dessous' : `, ${danger} sur sa jauge`}. Une armure y ajoute 1 à 3 (p. 37, 55-58).
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                        {traits.length > 0 ? (
                            <label className="flex items-center gap-1">Trait de {heros.name}
                                <select aria-label="Trait du héros" className="rounded border border-app-border bg-app-bg px-1 py-0.5" value={traitChoisi}
                                    onChange={e => setTraitChoisi(e.target.value)}>
                                    {traits.map(t => <option key={t.id} value={t.id}>{t.label} (+{bonusDe(t.id)})</option>)}
                                </select>
                            </label>
                        ) : (
                            <label className="flex items-center gap-1" title="Aucun Trait lisible sur sa fiche : le bonus d'Archétype, de 0 à 2 (p. 7).">Bonus d’Archétype
                                <input aria-label="Bonus d'Archétype" className={champ} type="number" min={0} max={2} value={bonusSaisi} onChange={e => setBonusSaisi(e.target.value)} />
                            </label>
                        )}
                    </div>
                    <PreparationArkeos choix={choix} setChoix={setChoix} trait={trait} audace={audace}
                        {...(intrigue !== undefined ? { intrigue } : {})} />
                    <button type="button" onClick={miser} data-miser-arkeos disabled={choix.mise > audace.disponible}
                        className="flex items-center gap-1.5 rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent disabled:opacity-40">
                        <Swords size={12} /> Miser pour {heros.name}
                    </button>
                    {audace.disponible <= 0 && <p className="text-etat-alerte">{heros.name} n’a plus d’Audace à miser : hors d’état d’agir (p. 61).</p>}
                    {motSouvenir && <p data-souvenir-retire className="text-app-muted">{motSouvenir}</p>}
                    {jet && a && (
                        <div data-resultat-affrontement-arkeos className="space-y-2">
                            <p className="font-black text-app-text">{jet.totalDisplay}</p>
                            <SuitesArkeos key={mise} jet={jet} audace={audace.reserve} encaisser={encaisser} encaissees={encaissee === mise}
                                baraka={gagnee => setJet(j => j && tenterLaBaraka(j, gagnee))} />
                            {danger !== null && (coup > 0 || infligee === mise) && (infligee === mise ? (
                                <p data-touches-infligees className="font-black text-etat-succes">
                                    Danger de {adversaire.name} : {danger}{danger === 0 ? ' — vaincu, ou hors d’état de nuire' : ''}.
                                </p>
                            ) : (
                                <button type="button" onClick={infliger} data-infliger-arkeos
                                    className="flex items-center gap-1.5 rounded-lg border border-accent/60 px-3 py-1 font-black uppercase tracking-wider text-accent">
                                    <Swords size={12} /> {a.baraka === 'danger' ? `Danger de ${adversaire.name} : ${danger} → 0`
                                        : `Infliger ${coup} Touche${coup > 1 ? 's' : ''} : Danger de ${adversaire.name} ${danger} → ${Math.max(0, danger - coup)}`}
                                </button>
                            ))}
                        </div>
                    )}
                </>
            )}
        </section>
    );
};
