import { identiteEnVigueur } from './identiteVisuelle';
import { piloteDuPersonnage, type PersonnageDeJeu, type CampagneDeJeu } from '../session/logic/piloteDuPersonnage';
import type { GameDriver, IdentiteVisuelle } from '../../types/drivers';
import type { Campaign } from '../../types/campaign.types';

/**
 * **L'identité visuelle d'un personnage — celle de SON jeu**, pas celle de la
 * campagne ouverte. David, 2026-12-11 : *« quand je génère une image pour un
 * joueur, l'identité visuelle ajoutée est celle du pilote actif et pas celle du
 * pilote du personnage »*. Un portrait de Dune partait en néon de Blade Runner
 * parce que la campagne ouverte était Blade Runner.
 *
 * Le jeu se trouve par `piloteDuPersonnage`, la règle déjà suivie par le jet
 * de la fiche — *deux résolutions du même pilote finiraient par diverger*.
 *
 * ⚠️ **La campagne ne complète que si elle est du même jeu.** Celle du
 * personnage d'abord, sinon celle qui est ouverte. Une campagne d'un autre jeu
 * n'apporte rien, même si le personnage y est rattaché : son style « Los
 * Angeles 2037 » n'a rien à faire sur un portrait de Dune.
 *
 * Pure, sans magasin : le portrait (`crossDomainHelpers`, dans le magasin de
 * session) et la fenêtre d'invite la lisent toutes deux, et la fenêtre doit
 * montrer exactement ce qui part au générateur.
 */
export function identiteDuPersonnage(
    personnage: PersonnageDeJeu | null | undefined,
    campagnes: readonly (CampagneDeJeu & { identiteVisuelle?: Campaign['identiteVisuelle'] })[],
    pilotesPersonnalises: readonly GameDriver[] = [],
    campagneOuverte?: string | null,
): IdentiteVisuelle | null {
    if (!personnage) return null;
    const pilote = piloteDuPersonnage(personnage, campagnes, pilotesPersonnalises, campagneOuverte);
    const memeJeu = (id: string | null | undefined) => {
        const campagne = campagnes.find(c => c.id === id);
        return campagne && (!pilote || campagne.system === pilote.id) ? campagne : undefined;
    };
    const campagne = personnage.campaignId ? memeJeu(personnage.campaignId) : memeJeu(campagneOuverte);
    return identiteEnVigueur(pilote, campagne);
}
