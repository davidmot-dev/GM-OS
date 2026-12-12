import { GridEngine, type GridPoint, type RangeCategory } from './GridEngine';
import type { Combatant } from '../../combat/useCombatStore';
import type { MapToken, DangerZone } from '../../map/types';
import type { TacticalConfig } from '../../../types/drivers';
import { decrireLaSante } from '../../combat/logic/SanteDuCombattant';
import { postureEnvers } from '../../combat/logic/OrdreDuTour';
import { porteeEntre, type RaisonSansBande } from '../../map/echelle/porteeEntre';
import { valeurEstSupposee, type EchelleDeCarte } from '../../map/echelle/echelle';

/**
 * Pourquoi une portée n'est pas calculée, dit au modèle (T17 du chantier de l'échelle). Le
 * rapport est rédigé en français, comme le reste de l'invite.
 */
const POURQUOI_SANS_PORTEE: Record<RaisonSansBande, string> = {
    zones: 'ce jeu compte en zones, la bande se choisit sans se mesurer',
    abstraite: 'ce jeu juge la portée sans la mesurer',
    arme: "la portée dépend de l'arme choisie, que ce rapport ne connaît pas",
    'portee-illisible': "la portée de l'arme ne se lit pas",
    'hors-de-portee': "la cible est hors de portée de l'arme",
    'sans-valeur': "la carte est sans échelle (valeur d'une case inconnue), les distances sont en cases",
    'unite-inconnue': "l'unité de distance du jeu ne se lit pas",
};

/** Un combattant placé sur la carte, vu depuis l'acteur. */
export interface CibleDuRapport {
    combatant: Combatant;
    token?: MapToken;
    distance: number;
    unite: string;
    cases: number;
    rangeCategory: RangeCategory | null;
    rangeLabel: string | null;
    /** La valeur d'une case n'est que supposée (genre, convention) : « environ ». */
    supposee: boolean;
}

export interface TacticalContext {
    actor: Combatant;
    actorToken?: MapToken;
    /**
     * Ce que ce jeu COMPTE — « cases », « zones », « mètres ».
     *
     * Portée par le contexte et non relue du pilote au moment d'écrire : le
     * rapport se compose à partir de ce qu'on lui donne, et c'est ce qui le
     * rend testable sans pilote.
     */
    uniteDeDistance: string;
    /**
     * Ceux qui ne sont d'aucun camp — **nommés plutôt que rangés en cibles**.
     *
     * Le rapport les taisait en les comptant parmi les ennemis. Les dire permet
     * au meneur de voir qu'une faction n'a pas été précisée, et au modèle de ne
     * pas proposer de les attaquer.
     */
    neutres: { combatant: Combatant; token?: MapToken; distance: number; unite: string; supposee: boolean }[];
    /**
     * **Ce que le rapport SAIT, distingué de ce qu'il SUPPOSE.**
     *
     * Le rapport présentait tout au même rang : une distance mesurée sur une
     * grille calibrée et une distance calculée sur une grille par défaut de
     * 50 px s'y lisaient pareil. *Un conseil de placement fondé sur une unité
     * arbitraire est faux sans jamais se plaindre.*
     */
    /**
     * **Qui est là, indépendamment de toute carte.**
     *
     * Les listes `enemies`, `allies` et `neutres` ne se remplissent que si
     * l'acteur a un jeton : sans carte, le rapport ne nommait **personne**. Le
     * Cortex ignorait jusqu'à l'existence des adversaires, et ne pouvait donc
     * pas conseiller « sur la seule base des PV, des états et du moral » —
     * il n'avait pas les PV des autres.
     *
     * Cet effectif se construit toujours, et ne porte **aucune distance**.
     */
    effectifs: {
        hostiles: Combatant[];
        allies: Combatant[];
        neutres: Combatant[];
    };
    /**
     * **Le combat se joue-t-il sans carte ?**
     *
     * Vrai quand *aucun* combattant n'a de jeton. À distinguer d'un acteur seul
     * absent de la carte, qui est un **défaut** : ici rien ne manque, c'est une
     * façon de jouer — David, le 2026-08-23 : *« oui je joue souvent des combats
     * sans cartes »*.
     *
     * *Un mode assumé ne s'excuse pas.* Le rapport cesse alors d'annoncer une
     * absence et se contente de dire ce qu'il sait.
     */
    sansCarte: boolean;
    fiabilite: {
        /** Comment le jeton de l'acteur a été trouvé — ou pas du tout. */
        acteurResoluPar: 'identifiant' | 'nom' | null;
        /** Ceux que l'analyse n'a pas pu placer, nommés au lieu d'être tus. */
        sansJeton: string[];
        /** La grille est-elle affichée, donc vraisemblablement calibrée ? */
        grilleActivee?: boolean;
        gridSize: number;
        /**
         * Ce que l'on sait de l'échelle de la carte (T17) : quand elle est rangée, c'est elle
         * qui fait foi, et la grille affichée ne dit plus rien. `null` : pas d'échelle rangée,
         * la grille reste le seul signal, comme avant le chantier.
         */
        echelle: 'sure' | 'supposee' | 'sans-valeur' | null;
        /** Pourquoi des portées n'ont pas été calculées — dit une fois, pas à chaque ligne. */
        porteesNonCalculees: RaisonSansBande[];
    };
    /**
     * Une cible, **à la distance et dans l'unité que dit `porteeEntre`** (T8 du chantier
     * de l'échelle) : l'unité du jeu quand la bande est calculée, celle de la carte — ou
     * des cases — quand le jeu la fait choisir au meneur. Sans bande, `rangeCategory` et
     * `rangeLabel` valent `null` et le rapport n'en invente pas. `cases` garde la mesure
     * sur la grille, que le flanquement lit.
     */
    enemies: CibleDuRapport[];
    /**
     * **Les alliés portent leur bande, exactement comme les cibles.**
     *
     * Elle était calculée pour eux aussi — `getRangeInfo` tourne une fois par
     * combattant — puis **jetée**, et la ligne du soutien retombait alors sur
     * un seuil chiffré (`< 2 cases`) qui ne veut rien dire hors d'une grille.
     * *Une valeur déjà calculée qu'on jette se remplace toujours par une
     * approximation, et l'approximation, elle, n'a pas de pilote.*
     */
    allies: CibleDuRapport[];
    isFlanked: boolean;
    flankedBy: string[];
    nearbyDangerZones: DangerZone[];
    factionStatus: {
        alliesHealthPercent: number;
        enemiesHealthPercent: number;
    };
    macroContext?: string; // Neural Liaison snapshot
}

/**
 * Service chargé de traduire l'état brut des stores (Combat + Map) 
 * en un rapport narratif compréhensible par l'IA.
 */
export class TacticalNarrativeService {
    
    /**
     * Génère un rapport contextuel complet pour un combattant donné.
     */
    static getSituationalReport(
        actor: Combatant,
        allCombatants: Combatant[],
        allTokens: MapToken[],
        dangerZones: DangerZone[],
        gridSize: number = 50,
        macroContext?: string,
        /**
         * Les portées du pilote — **et sans elles, on décrit un autre jeu**.
         *
         * `GridEngine.getRangeInfo` accepte cette configuration depuis
         * toujours ; deux appelants sur trois la passaient. Celui-ci, qui est
         * précisément **celui qui décrit la scène à l'IA**, l'omettait : il
         * classait les distances avec les bandes par défaut pendant que le
         * pilote en déclarait d'autres.
         *
         * Le piège qui l'a caché si longtemps : les valeurs par défaut de
         * `GridEngine` sont `contact −3, courte 0, moyenne −1, longue −2,
         * extreme −3` — **exactement celles d'Alien**. Le manque était donc
         * invisible sur le seul jeu où on le cherchait. Il ne se serait vu que
         * sur Dune, dont les portées montent de 0 à 4.
         */
        tacticalConfig?: TacticalConfig,
        /**
         * La grille de la carte est-elle affichée ?
         *
         * **Le seul signal disponible sur la calibration.** `gridSize` vaut
         * 50 px par défaut : sur une carte dont la grille n'a jamais été réglée,
         * toutes les distances — donc toutes les portées — sont arbitraires, et
         * le rapport ne le disait nulle part. Une grille affichée a
         * vraisemblablement été réglée ; une grille éteinte, non.
         */
        grilleActivee?: boolean,
        /**
         * L'échelle de la carte chargée — ce qu'une case vaut. Sans elle (carte jamais
         * réglée), la grille affichée fait foi, comme avant le chantier de l'échelle.
         */
        echelle: EchelleDeCarte | null = null,
    ): string {
        const context = this.buildContext(
            actor, allCombatants, allTokens, dangerZones, gridSize, macroContext, tacticalConfig,
            grilleActivee, echelle,
        );
        return this.formatNarrativePrompt(context);
    }

    /**
     * Construit un objet structuré contenant toutes les données tactiques pertinentes.
     */
    /**
     * Le jeton d'un combattant, **et par quoi on l'a trouvé**.
     *
     * *L'appariement par nom est un repli, pas une méthode.* Casse et espaces
     * de bord sont normalisés, rien de plus : « Garde 1 » et « Garde #1 » ne se
     * lient pas. Le dire permet au rapport de qualifier ce qu'il avance —
     * `identifiant` est une mesure, `nom` est une supposition.
     */
    private static jetonDe(tokens: MapToken[], combattant: Combatant): {
        token?: MapToken;
        par: 'identifiant' | 'nom' | null;
    } {
        const parIdentifiant = tokens.find(t => t.linkedCombatantId === combattant.id);
        if (parIdentifiant) return { token: parIdentifiant, par: 'identifiant' };

        /*
          **Un jeton sans nom faisait planter tout le rapport.** `t.name` est
          facultatif sur `MapToken`, et le repli par nom l'appelait sans garde :
          un seul jeton anonyme sur la carte, et le Cortex ne rendait plus rien
          — pas une analyse dégradée, une exception. *Un repli qui suppose ce
          qu'il cherche n'est pas un repli.* Trouvé le 2026-08-23.
        */
        const parNom = tokens.find(t =>
            (t.name ?? '').toLowerCase().trim() === combattant.name.toLowerCase().trim());
        if (parNom) return { token: parNom, par: 'nom' };

        return { token: undefined, par: null };
    }

    private static buildContext(
        actor: Combatant,
        allCombatants: Combatant[],
        allTokens: MapToken[],
        dangerZones: DangerZone[],
        gridSize: number,
        macroContext?: string,
        tacticalConfig?: TacticalConfig,
        grilleActivee?: boolean,
        echelle: EchelleDeCarte | null = null,
    ): TacticalContext {
        // Sans déclaration, « unités » : le mot ne prétend ni grille, ni mètre, ni zone.
        // *On ne remplace pas une convention inventée par une autre.*
        const uniteDuRapport = tacticalConfig?.uniteDeDistance || 'unités';
        const { token: actorToken, par: acteurResoluPar } = this.jetonDe(allTokens, actor);
        
        const allies: TacticalContext['allies'] = [];
        const enemies: TacticalContext['enemies'] = [];
        const neutres: TacticalContext['neutres'] = [];
        const sansJeton: Combatant[] = [];
        const raisonsSansPortee: RaisonSansBande[] = [];

        /*
          **L'effectif se relève avant toute question de carte.** Il ne dépend
          d'aucun jeton, et c'est tout l'intérêt : sans carte, il est la seule
          chose que le rapport puisse dire des autres.
        */
        const effectifs: TacticalContext['effectifs'] = { hostiles: [], allies: [], neutres: [] };
        let combattantsSurLaCarte = actorToken ? 1 : 0;

        allCombatants.forEach(c => {
            if (c.id === actor.id) return;
            if (this.jetonDe(allTokens, c).token) combattantsSurLaCarte++;
            const posture = postureEnvers(c, actor);
            if (posture === 'neutre') effectifs.neutres.push(c);
            else if (posture === 'allie') effectifs.allies.push(c);
            else effectifs.hostiles.push(c);
        });

        /*
          Personne sur la carte — pas même l'acteur — signifie qu'il n'y a pas
          de carte, et non que tout le monde a été oublié. *Une absence
          universelle est une intention, une absence isolée est un oubli.*
        */
        const sansCarte = combattantsSurLaCarte === 0;

        if (actorToken) {
            const actorPoint: GridPoint = { x: actorToken.x, y: actorToken.y };

            allCombatants.forEach(c => {
                if (c.id === actor.id) return;
                
                const { token } = this.jetonDe(allTokens, c);
                if (!token) {
                    /*
                      **Un combattant sans jeton était omis en silence.** Il
                      disparaissait de l'analyse — ni allié, ni cible, ni
                      mention —, et le conseil se fondait alors sur une table
                      incomplète sans que rien ne l'indique. On le NOMME : le
                      meneur voit qui manque, et le modèle sait que sa vue est
                      partielle.
                    */
                    sansJeton.push(c);
                    return;
                }

                /*
                  **La même portée que le pupitre et la règle** (T8, C11) : `porteeEntre`
                  dit la distance dans l'unité que les seuils du pilote comptent, ou pas de
                  bande du tout quand le jeu compte en zones, que la case n'a pas de valeur
                  ou que l'unité du pilote est illisible. Un pilote qui ne dit pas comment il
                  compte garde le calcul d'avant, en cases (C14).
                */
                const portee = porteeEntre(actorPoint, { x: token.x, y: token.y }, {
                    echelle, gridSize, tactical: tacticalConfig,
                });
                const enUnitesDuJeu = portee.unitesComparees !== null;
                const distanceUnits = enUnitesDuJeu
                    ? portee.unitesComparees as number
                    : Math.round((portee.distance.valeur ?? portee.distance.cases) * 10) / 10;
                const uniteAffichee = enUnitesDuJeu
                    ? uniteDuRapport
                    : (portee.distance.valeur !== null ? portee.distance.unite : 'cases');
                const cases = Math.round(portee.distance.cases * 10) / 10;
                const rangeInfo = portee.bande;
                const supposee = portee.distance.supposee;

                /*
                  **Une égalité de factions n'est pas une alliance.** Un PNJ
                  marqué `ally` n'est pas `player` : il tombait donc du côté des
                  cibles, et le Cortex proposait de tuer l'allié que le meneur
                  venait de déclarer. La posture vient désormais de `campDe`,
                  l'unique écriture de « qui est de mon côté » — celle que
                  l'écran d'alternance utilisait déjà.
                */
                const posture = postureEnvers(c, actor);
                // Les neutres ne sont pas des cibles : leur portée n'est pas attendue.
                if (posture !== 'neutre' && portee.raison && !raisonsSansPortee.includes(portee.raison)) {
                    raisonsSansPortee.push(portee.raison);
                }

                if (posture === 'neutre') {
                    // Ni allié ni cible : on le NOMME au lieu de le ranger
                    // d'office parmi les adversaires. *Un neutre listé en cible
                    // fait proposer de l'attaquer.*
                    neutres.push({ combatant: c, token, distance: distanceUnits, unite: uniteAffichee, supposee });
                } else if (posture === 'allie') {
                    allies.push({
                        combatant: c,
                        token,
                        distance: distanceUnits,
                        unite: uniteAffichee,
                        cases,
                        rangeCategory: rangeInfo?.category ?? null,
                        rangeLabel: rangeInfo?.label ?? null,
                        supposee,
                    });
                } else {
                    enemies.push({
                        combatant: c,
                        token,
                        distance: distanceUnits,
                        unite: uniteAffichee,
                        cases,
                        rangeCategory: rangeInfo?.category ?? null,
                        rangeLabel: rangeInfo?.label ?? null,
                        supposee,
                    });
                }
            });
        }

        // Flanking check on actor
        let isFlanked = false;
        let flankedBy: string[] = [];
        if (actorToken) {
            const enemiesData = enemies
                .filter(e => e.token)
                .map(e => ({
                    point: { x: e.token!.x, y: e.token!.y },
                    // Le flanquement se juge sur la grille (1,5 case), quelle que soit
                    // l'unité dans laquelle le jeu compte ses portées.
                    unitsToTarget: e.cases,
                    name: e.combatant.name
                }));
            
            const flankResult = GridEngine.checkFlanking(
                { point: { x: actorToken.x, y: actorToken.y }, name: actor.name },
                enemiesData
            );
            isFlanked = flankResult.isFlanked;
            flankedBy = flankResult.flankers;
        }

        // Danger zones check
        const nearbyDangerZones = actorToken ? dangerZones.filter(dz => {
            const dist = GridEngine.calculateDistance({ x: actorToken.x, y: actorToken.y }, { x: dz.x, y: dz.y });
            const distUnits = GridEngine.pxToUnits(dist, gridSize);
            // Zones typically have a radius or size. We check if actor is within 2 units of the zone edge (simplified)
            return distUnits <= (dz.radius || 2) + 1;
        }) : [];

        /*
          **La déroute se comptait sur la même égalité fautive**, donc un allié
          déclaré gonflait la santé du camp d'en face. La « Morphologie du
          Combat » est l'un des rares éléments stratégiques du rapport : la
          fausser, c'est faire conseiller une retraite devant ses propres
          renforts. Les neutres ne comptent dans aucun des deux camps.
        */
        const myFaction = allCombatants.filter(c => postureEnvers(c, actor) === 'allie');
        const enemyFaction = allCombatants.filter(c => postureEnvers(c, actor) === 'hostile');
        
        const myHealth = GridEngine.checkFactionRout(myFaction);
        const enemyHealth = GridEngine.checkFactionRout(enemyFaction);

        return {
            actor,
            actorToken,
            enemies,
            allies,
            neutres,
            isFlanked,
            flankedBy,
            nearbyDangerZones,
            factionStatus: {
                alliesHealthPercent: Math.round(myHealth.currentPercent),
                enemiesHealthPercent: Math.round(enemyHealth.currentPercent)
            },
            macroContext,
            effectifs,
            sansCarte,
            uniteDeDistance: uniteDuRapport,
            fiabilite: {
                acteurResoluPar,
                sansJeton: sansJeton.map(c => c.name),
                grilleActivee,
                gridSize,
                echelle: !echelle ? null
                    : echelle.valeurDUneCase === null ? 'sans-valeur'
                    : valeurEstSupposee(echelle) ? 'supposee' : 'sure',
                porteesNonCalculees: raisonsSansPortee,
            },
        };
    }

    /**
     * Transforme le contexte en une chaîne de caractères narrative optimisée pour le prompt IA.
     */
    private static formatNarrativePrompt(ctx: TacticalContext): string {
        const { actor, actorToken, enemies, allies, neutres, isFlanked, flankedBy, nearbyDangerZones, factionStatus, macroContext, effectifs, sansCarte } = ctx;
        const fiabilite = ctx.fiabilite;
        // C9 : une distance tirée d'une valeur de case supposée s'annonce « environ ».
        const environ = (c: { supposee: boolean }) => (c.supposee ? 'environ ' : '');

        let prompt = `## ANALYSE TACTIQUE MICRO : ${actor.name}\n`;
        // Quatrième écrit à annoncer des points de vie sans regarder le modèle
        // de santé — trouvé le 2026-08-15 en corrigeant les portées, alors que
        // la cartographie de la veille ne l'avait pas relevé.
        const santeActeur = decrireLaSante(actor);
        prompt += `- Santé : ${santeActeur ?? 'non chiffrée par ce système'}. Faction : ${actor.faction}.\n`;
        
        if (actor.statuses.length > 0) {
            prompt += `- États actifs : ${actor.statuses.map(s => s.name).join(', ')}.\n`;
        }

        if (sansCarte) {
            /*
              **Le combat sans carte est une façon de jouer, pas une panne.**

              David, le 2026-08-23 : *« oui je joue souvent des combats sans
              cartes »*. Le rapport traitait pourtant ce cas comme N absences
              individuelles, et **taisait tout le monde** : les listes d'ennemis
              et d'alliés ne se remplissent que si l'acteur a un jeton. Le Cortex
              devait « conseiller sur la seule base des PV, des états et du
              moral » — sans jamais recevoir les PV des autres.

              *Un mode assumé ne s'excuse pas.* On ne dit plus ce qui manque, on
              dit ce qu'on sait : qui est là, dans quel état, de quel côté.
            */
            prompt += `- Combat SANS CARTE : les positions ne sont pas suivies. `
                + `Ne conseille ni déplacement, ni portée, ni couvert, ni flanquement — `
                + `ces notions n'existent pas ici. Conseille sur la santé, les états, `
                + `le rapport de force et le moral.` + String.fromCharCode(10);

            const decrire = (c: Combatant) => {
                const sante = decrireLaSante(c);
                const etats = c.statuses.length > 0 ? ` [${c.statuses.map(st => st.name).join(', ')}]` : '';
                return `${c.name}${sante ? ` — ${sante}` : ''}${etats}`;
            };

            if (effectifs.hostiles.length > 0) {
                prompt += `- Adversaires : ${effectifs.hostiles.map(decrire).join(' ; ')}.
`;
            } else {
                prompt += `- Aucun adversaire déclaré.
`;
            }
            if (effectifs.allies.length > 0) {
                prompt += `- Alliés : ${effectifs.allies.map(decrire).join(' ; ')}.
`;
            }
            if (effectifs.neutres.length > 0) {
                prompt += `- Ni alliés ni cibles (faction non établie) : `
                    + effectifs.neutres.map(n => n.name).join(', ')
                    + `. Ne propose pas de les attaquer sans que le meneur ait tranché.
`;
            }
        } else if (!actorToken) {
            /*
              **L'information etait la, la consigne manquait.** Le rapport
              ecrivait bien « Absent de la carte » — une ligne discrete parmi
              d'autres — et RIEN n'interdisait au modele de conseiller un
              deplacement quand meme. *Le defaut n'etait pas l'absence
              d'information, c'etait l'absence d'instruction.*

              **Ce cas-ci reste un DÉFAUT** — les autres sont sur la carte, pas
              lui — et se distingue depuis le 2026-08-23 du combat mené sans
              carte, qui est une intention. *Une absence isolée est un oubli, une
              absence universelle est un choix.*
            */
            prompt += `- Note : Absent de la carte Atlas. AUCUNE POSITION CONNUE : `
                + `ne conseille aucun déplacement ni aucune portée. `
                + `Tiens-toi à ce qui ne dépend pas du terrain — santé, états, moral.` + String.fromCharCode(10);
        } else {
            prompt += `- Position : Valide (Atlas).\n`;
            
            if (isFlanked) {
                prompt += `- ALERTE : FLANQUÉ par ${flankedBy.join(' et ')} !\n`;
            }

            if (enemies.length > 0) {
                prompt += `- Proximité Ennemi :\n`;
                enemies.sort((a, b) => a.distance - b.distance).forEach(e => {
                    const santeEnnemi = decrireLaSante(e.combatant);
                    /*
                      **« cases » était écrit en dur, sur tous les systèmes.**
                      Alien compte en zones, d'autres en mètres ou en pieds :
                      *une convention d'un système appliquée à tous.* Le pilote
                      la déclare désormais ; sans elle on écrit « unités », qui
                      ne prétend rien plutôt que d'affirmer une grille.

                      Et la portée s'annonce sous le nom que CE jeu lui donne —
                      « au toucher » plutôt que « Contact ». La Forge collectait
                      ces cinq libellés depuis les fiches, et rien ne les lisait.
                    */
                    // Sans bande calculée (jeu à zones, case sans valeur), on n'en écrit
                    // aucune : la ligne « Portées non calculées » dit pourquoi (T17).
                    prompt += `  * ${e.combatant.name} à ${environ(e)}${e.distance} ${e.unite}`
                        + (e.rangeLabel ? ` [Portée ${e.rangeLabel}]` : '')
                        + (santeEnnemi ? `. Santé : ${santeEnnemi}` : '') + '.\n';
                });
            } else {
                prompt += `- Aucun ennemi sur carte.\n`;
            }

            /*
              **Les nommer, et dire ce qu'on ne sait pas d'eux.** Un combattant
              ajoute sans faction precisee arrive ici : le taire le laisserait
              hors du conseil, le ranger en cible le ferait attaquer. La phrase
              dit les deux — ils existent, et leur camp n'est pas etabli.
            */
            if (neutres.length > 0) {
                prompt += `- Ni alliés ni cibles (faction non établie) : `
                    + neutres.map(n => `${n.combatant.name} à ${environ(n)}${n.distance} ${n.unite}`).join(', ')
                    + '. Ne propose pas de les attaquer sans que le meneur ait tranché.' + String.fromCharCode(10);
            }

            if (allies.length > 0) {
                /*
                  **La dernière ligne qui parlait en « cases ».**

                  La correction du 22/08 a donné aux cibles et aux neutres
                  l'unité déclarée par le pilote ; celle-ci est restée en dur.
                  *Une correction appliquée à trois lignes sur quatre laisse la
                  quatrième mentir avec l'autorité des trois autres.* Le test
                  qui interdit le mot « cases » existait pourtant depuis ce
                  jour-là : il ne mettait simplement **aucun allié en scène**.

                  Et le mot n'était pas le pire : `<= 2` est un nombre d'unités
                  de GRILLE, qui ne désigne rien sur un jeu comptant en zones ou
                  en mètres. **Le soutien direct se lit donc sur la BANDE**,
                  celle que le pilote déclare et qui sert déjà à annoncer les
                  cibles. `category` est canonique et ne change jamais d'un
                  système à l'autre : c'est exactement ce pour quoi elle existe.

                  *On ne remplace pas une convention inventée par une autre, on
                  lit celle du jeu.*
                */
                const closeAllies = allies.filter(
                    a => a.rangeCategory === 'Contact' || a.rangeCategory === 'Courte',
                );
                if (closeAllies.length > 0) {
                    prompt += `- Soutien direct : `
                        + closeAllies
                            .map(a => `${a.combatant.name} à ${environ(a)}${a.distance} ${a.unite}`
                                + (a.rangeLabel ? ` [Portée ${a.rangeLabel}]` : ''))
                            .join(', ')
                        + '.\n';
                }
            }

            /*
              **Sans portée calculée, on dit pourquoi, une fois** (T17 du chantier de l'échelle).
              Le modèle n'en invente pas : la bande d'un jeu à zones se choisit, celle d'un jeu
              à portée d'arme dépend d'une arme que le rapport ne connaît pas.
            */
            if (fiabilite.porteesNonCalculees.length > 0) {
                prompt += `- Portées non calculées : `
                    + fiabilite.porteesNonCalculees.map(r => POURQUOI_SANS_PORTEE[r]).join(' ; ')
                    + `. N'affirme aucune portée ni aucun modificateur de portée : le meneur les juge.`
                    + String.fromCharCode(10);
            }

            if (nearbyDangerZones.length > 0) {
                prompt += `- RISQUES TERRAIN : ${nearbyDangerZones.map(dz => dz.name || 'Zone de danger').join(', ')}.\n`;
            }
        }

        /*
          **Ce qui est mesure, et ce qui est suppose.** Le rapport presentait
          tout au meme rang. Une distance lue sur une grille reglee et une
          distance calculee sur les 50 px par defaut s'y lisaient pareil — et un
          conseil de placement fonde sur une unite arbitraire est faux sans
          jamais se plaindre.

          On ne dit que ce qui EST douteux : un rapport qui se justifie a chaque
          ligne finit non lu, et la ligne qui compte s'y noie.
        */
        const doutes: string[] = [];
        /*
          **Aucun doute à lever quand il n'y a pas de carte.** Ces trois lignes
          parlent toutes de la fiabilité des POSITIONS : sans carte, elles
          n'auraient rien à qualifier, et une liste d'absents comptant tout le
          monde ferait passer une intention pour une avarie. *Un rapport qui se
          justifie de ce qu'il n'a jamais prétendu finit non lu.*

          On saute les doutes, **pas la suite** : la morphologie du combat et le
          contexte global sont justement la matière du mode hors carte. Un
          `return` ici les aurait emportés — c'est-à-dire tout ce qui restait.
        */
        if (!sansCarte) {

        if (fiabilite.acteurResoluPar === 'nom') {
            doutes.push("la position de l'acteur est appariée par son NOM et non par un lien : "
                + 'un homonyme la rendrait fausse');
        }
        /*
          **L'échelle rangée fait foi** (T17) : une carte calée ou réglée à la main n'a pas à
          se justifier d'une grille éteinte. Une valeur seulement supposée se dit ; sans
          échelle rangée, la grille éteinte reste le seul signal, comme avant le chantier.
        */
        if (fiabilite.echelle === 'supposee') {
            doutes.push("l'échelle de la carte est supposée (la valeur d'une case vient du genre de la "
                + "carte ou d'une convention, personne ne l'a vérifiée) : les distances sont approchées");
        }
        if (fiabilite.echelle === null && fiabilite.grilleActivee === false) {
            doutes.push(`la grille de la carte est éteinte : l'échelle vaut ${fiabilite.gridSize} px `
                + 'par défaut, donc les distances et les portées sont indicatives');
        }
        if (fiabilite.sansJeton.length > 0) {
            doutes.push('absents de la carte, donc hors de cette analyse : '
                + fiabilite.sansJeton.join(', '));
        }
        if (doutes.length > 0) {
            prompt += `- FIABILITÉ DES ENTRÉES — ${doutes.join(' ; ')}.` + String.fromCharCode(10);
        }

        }

        prompt += `- Morphologie du Combat : Allies ${factionStatus.alliesHealthPercent}% vs Enemies ${factionStatus.enemiesHealthPercent}%\n`;

        if (macroContext) {
            prompt += `\n## CONTEXTE GLOBAL (Neural Liaison)\n${macroContext}\n`;
        }

        return prompt;
    }
}
