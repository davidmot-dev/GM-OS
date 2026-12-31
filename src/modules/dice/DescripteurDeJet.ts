/**
 * De quoi un jet se compose — le chaînon manquant entre la fiche et les dés.
 *
 * **Le mur qu'il abat.** Un pilote savait dire « 2d20, compte les réussites,
 * seuil 8 ». Mais chez Dune le seuil n'est pas 8 : il vaut **une compétence plus
 * un principe**, choisis test par test, de 8 à 16. `successThreshold` étant un
 * nombre fixe, on y inscrivait le minimum — et lancer avec cette valeur
 * sous-estimait systématiquement le personnage, sans que rien ne le dise.
 *
 * Le pilote ne pouvait pas mieux faire : rien, dans son modèle, ne reliait un
 * jet aux **champs de la fiche**. Cliquer sur « Combat » ne suffisait pas — il
 * fallait aussi savoir quel Principe le joueur invoque, et que les deux
 * s'additionnent.
 *
 * **Ce que le descripteur ajoute, et rien de plus** : la liste des composantes
 * que le joueur choisit, la façon dont elles forment le seuil, et le sens de la
 * comparaison. Il ne décrit ni les modificateurs de situation, ni les cas
 * particuliers — ceux-là restent dans les fiches de règles, que le meneur lit.
 * L'outil calcule ce qui est mécanique ; il n'arbitre pas.
 */

import type { SheetSection } from '../../data/defaultSheetTemplates';
import { modificateursCH } from './systemes/cthulhuHack';
import { potentielActuel, quotaDeLaGarde, seuilDeLaGarde } from './systemes/potentielGarde';
import type { RegleDesJetsAlien } from './systemes/jetsAlien';
import { jetDeNephilim, type ChoixDeNephilim, type JetDeNephilim, type RegleDeNephilim } from './systemes/nephilimRegles';
import { estUnAndroide } from './systemes/paniqueAlien';
import { CHOIX_DE_RUNEQUEST, calculerRuneQuest, type CalculDeRuneQuest, type ChoixDeRuneQuest } from './systemes/runequest';
import { ajustementsDuJet, lireLEtat } from './systemes/progressionDeRuneQuest';
import { reserveDeDegenesis, type ChoixDeDegenesis, type ReserveDeDegenesis } from './systemes/degenesis';
import { affaiblissementDuGroupement, reserveDeVampire, type ChoixDeVampire, type ReserveDeVampire } from './systemes/vampire';
import { composerLaReserveDePenombre } from './systemes/penombre';
import { composerLeJetDeTraveller } from './systemes/traveller';
import { desDeRisqueConseilles, reserveDeShadowrun, rrBornee, type ChoixDeShadowrun, type ReserveDeShadowrun } from './systemes/shadowrun';
import { lireSuiviShadowrun } from './systemes/suiviDeShadowrun';
import { lireMatriceShadowrun, preparerMatriceShadowrun } from './systemes/matriceDeShadowrun';
import { succesAdversesShadowrun } from './systemes/oppositionDeShadowrun';
import { effetsRiggingShadowrun } from './systemes/riggingDeShadowrun';
import { MECANIQUES_DE_CIBLE, type NomDeMecanique } from './systemes';
import type { EchelleDuJet } from './degresDeReussite';
import { bornerLesChances, echelleDeDeltaGreen, MULTIPLICATEUR_DE_CARACTERISTIQUE } from './systemes/deltaGreen';
import { CHOIX_DE_WARHAMMER, calculerWarhammer, lireLeScore, type CalculDeWarhammer, type ChoixDeWarhammer } from './systemes/jetDeWarhammer';
import {
    facesDuNiveau, composerLaPoignee,
    type NomDEchelle, type DeEchelonne, type ModificateurDeDes,
} from './desEchelonnes';

/** Un choix que le joueur fait sur sa fiche au moment de lancer. */
export interface ComposanteDeJet {
    /** Identifiant de la composante — `competence`, `principe`, `attribut`. */
    id: string;
    label: string;
    /**
     * Section de la fiche où choisir. Le joueur retient **un** champ, et c'est
     * sa valeur qui entre dans le calcul.
     */
    sectionId: string;
    /**
     * **Les autres sections où la même composante peut se choisir.**
     *
     * *Le mur du 2026-08-23, signalé par David sur Rêves de Dragons.* Les
     * compétences y sont découpées en sous-groupes — et un sous-groupe **est**
     * une section de la fiche. Une composante qui n'en nomme qu'une seule ne
     * peut donc offrir qu'un sous-groupe : les autres compétences du personnage
     * sont sur sa fiche, visibles, et le menu du jet ne les propose pas. Même
     * chose pour les caractéristiques quand elles sont réparties.
     *
     * **Pourquoi un champ de plus plutôt qu'un `sectionId` devenu pluriel.**
     * Renommer aurait fait repartir tous les pilotes existants d'une composante
     * vide, sans que personne comprenne pourquoi — c'est exactement ce que
     * l'axe N a évité en gardant `layoutConfig`. Ici `sectionId` reste la
     * section principale, celle qu'un pilote d'avant continue de nommer seule.
     *
     * **Ce n'est pas un « ou » entre jeux de composantes.** Le meneur ne choisit
     * pas un attelage caractéristique+compétence parmi plusieurs : il choisit
     * une caractéristique, puis une compétence, chacune pouvant venir de
     * plusieurs sous-groupes. Énumérer les attelages aurait multiplié les cas là
     * où le produit croisé les donne tous.
     */
    sectionsSupplementaires?: string[];
    /**
     * **On peut lancer sans la retenir** — Torg, 2026-10-13 : *« si un personnage
     * tente une action avec une compétence sans entraînement, il réalise le test
     * en utilisant uniquement la valeur de l'attribut associé »*. Non retenue,
     * elle ne compte pour rien et ne bloque pas le bouton.
     */
    facultative?: boolean;
    /**
     * **Elle se retire au lieu de s'ajouter** — Nephilim, 2026-10-18 : le degré
     * d'une formule d'Alchimie (Ka du construct + Œuvre − degré de la formule).
     */
    soustraire?: boolean;
    /**
     * **Seuls les champs dont l'identifiant répond à ce motif** (une expression
     * régulière) sont proposés — Nephilim, 2026-10-18 : dans la section des
     * formules, le degré de chaque formule, pas son aire ni sa durée.
     */
    motif?: string;
}

export type SensDuJet = 'sous-ou-egal' | 'superieur-ou-egal';

/**
 * **Aucun champ de ce descripteur n'est garanti à l'exécution.**
 *
 * C'est la leçon du 2026-08-15, apprise deux fois de suite en ouvrant une fiche
 * d'Alien : `difficulte` manquait, puis `seuil`. Un pilote est **forgé par un
 * modèle de langage** à partir de fiches de règles — le type dit ce qu'on
 * espère, jamais ce qu'on reçoit. Et c'est même la règle du projet : *si les
 * fiches ne disent pas comment fonctionne une mécanique, OMETS le champ.*
 *
 * Tout lecteur doit donc se protéger, y compris de ce que le type déclare
 * obligatoire. Les valeurs de repli sont choisies pour **ne rien inventer** :
 * une réserve absente ne lance rien et le dit, plutôt que de fabriquer des dés
 * que le jeu n'a pas.
 */
export interface DescripteurDeJet {
    /** Réserves signées, équipement et actions d'éclat du livre français d'Alien. */
    alien?: RegleDesJetsAlien;
    /**
     * Composantes additionnées pour former le seuil. Chez Dune : une compétence
     * et un principe. Chez un jeu à compétence seule : une seule composante.
     *
     * **Facultatif** : un jeu à réserve — Alien, où chaque six est une réussite
     * — ne compose aucun seuil depuis la fiche. Son absence faisait planter
     * `PanneauDeJet` (« descripteur.seuil is not iterable »).
     */
    seuil?: ComposanteDeJet[];
    /**
     * **La cible se CALCULE, au lieu de s'additionner.**
     *
     * *Le mur du 2026-08-22.* Chez Rêves de Dragons, la compétence n'est pas
     * dans l'ordonnée de la table de Résolution, elle est dans l'**abscisse** :
     * elle ne s'ajoute pas au pourcentage, elle déplace la colonne, **donc elle
     * multiplie**. Agilité 12 avec +3 vaut 78 % et non 15 — et le descripteur ne
     * savait qu'additionner. *Facteur cinq, dans le sens qui fait échouer les
     * personnages compétents, et rien ne le disait : un résultat faux a l'air
     * d'un résultat.*
     *
     * **Exclusif de `seuil`** : les deux répondent à la même question, et un
     * pilote qui déclarerait les deux dirait deux fois la cible. Quand `cible`
     * est là, c'est elle qui décide.
     *
     * **Aucun nombre de la table n'entre ici.** Le pilote nomme une mécanique,
     * qui vit dans `systemes/` avec ses tables transcrites du livre et ses
     * tests.
     */
    cible?: {
        /** Le nom de la mécanique, tel que le registre `systemes/` le connaît. */
        mecanique: NomDeMecanique;
        /** Ce qui se lit en ordonnée : la caractéristique. Une seule composante. */
        caracteristique: ComposanteDeJet;
        /**
         * Ce qui compose l'abscisse depuis la fiche — la compétence, le malus
         * d'état général. **Additionnées entre elles**, puis servies comme un
         * tout à la mécanique, qui seule sait ce qu'elle en fait.
         */
        ajustement?: ComposanteDeJet[];
    };
    /**
     * Réserve de dés : combien on en lance de base, jusqu'à combien, et à
     * combien de faces.
     *
     * `cout` donne le prix de chaque dé supplémentaire, dans l'ordre — chez
     * Dune, un, deux puis trois points. Le prix n'est pas constant, donc un
     * seul nombre n'aurait pas suffi. `ressource` désigne la réserve de table
     * qui paie ; sans elle, les dés sont gratuits et le panneau ne demande
     * rien.
     */
    reserve?: {
        /** La limite d'un attribut + compétence n'est pas celle d'un jet équipé (Alien). */
        sansPlafond?: boolean;
        /** Dés lancés d'office, avant toute composante et tout achat. */
        base: number;
        /**
         * Composantes **additionnées à la base**, choisies sur la fiche.
         *
         * **Le dernier mur, abattu le 2026-08-15.** Chez Alien la réserve vaut
         * un **attribut plus une compétence** — « lance autant de dés que la
         * somme de ton attribut et de ta compétence » — et le descripteur ne
         * savait composer que des *seuils*. Le pilote n'avait donc qu'un nombre
         * fixe à offrir : tous les jets partaient avec la même poignée de dés,
         * quel que soit le personnage, et rien ne le disait.
         *
         * La preuve que le modèle avait compris la règle est dans le journal :
         * dérivé le 2026-08-12, il a rendu `base: "attribut+comp_level"` — la
         * bonne mécanique, écrite là où le panneau attendait un entier. Et
         * l'invite lui commandait ensuite d'y renoncer : *« en NOMBRES et jamais
         * en formule »*. **C'est l'outil qui ordonnait de perdre la règle**, la
         * même faute que la consigne du zigzag sur les portées.
         *
         * Même forme que `seuil`, à dessein : le joueur retient un champ par
         * composante, et les valeurs s'additionnent. **Les identifiants partagent
         * un seul espace de noms avec ceux du seuil** — `choix.champs` est une
         * carte unique, et deux composantes homonymes désigneraient le même
         * choix.
         */
        composantes?: ComposanteDeJet[];
        max: number;
        faces: number;
        cout?: number[];
        ressource?: string;
        /**
         * **Une seconde réserve, lancée avec la première mais comptée à part.**
         *
         * **Pourquoi elle ne peut pas être une composante ordinaire.** Chez
         * Alien, la réserve reçoit « un nombre de dés de stress égal au Niveau
         * de Stress actuel » — et sur ces dés-là, **un 1 déclenche la Panique**,
         * ce qu'un dé de base ne fait jamais. Les additionner à la première
         * réserve donnerait le bon *nombre* de dés et perdrait la *mécanique* :
         * le compte des réussites serait juste, et la Panique ne se
         * déclencherait jamais. *Un jet qui rend le bon total en perdant sa
         * règle est le pire des deux mondes — il a l'air juste.*
         *
         * `DiceEngine.rollYZE` distingue déjà les deux poules et compte les 1 de
         * la seconde comme des « fléaux » : le moteur savait faire, personne ne
         * lui passait le nombre. C'est la même forme dans toute la famille Year
         * Zero — dés d'équipement ailleurs, dés de stress chez Alien.
         *
         * **Elle n'entre pas dans le plafond de la première.** Le stress
         * s'ajoute par-dessus : le borner reviendrait à effacer la pression que
         * le jeu met précisément là.
         */
        secondaire?: {
            /** Ce que le jeu appelle cette poule — « Stress », « Équipement ». */
            label: string;
            /** Dés lancés d'office dans cette poule. */
            base?: number;
            /** Ce qui s'y ajoute, lu sur la fiche — le Niveau de Stress. */
            composantes?: ComposanteDeJet[];
            /** Ce qu'un 1 déclenche, tel que le jeu le nomme — « Panique ». */
            libelleDuUn?: string;
        };
    };
    /**
     * **Chaque composante donne UN dé, dont la TAILLE se lit sur la fiche.**
     *
     * *Le mur du 2026-08-29, signalé par David à l'écran sur Blade Runner.* Ni
     * `seuil` ni `reserve` ne pouvaient exprimer ce jeu : le premier additionne
     * des nombres — or un attribut y vaut `"B (D10)"` —, le second lance des dés
     * **tous de la même taille**. Le panneau annonçait donc « agilite est absent
     * de la fiche » sur un champ parfaitement rempli.
     *
     * **Exclusif de `seuil` et de `cible`** : il n'y a aucun seuil dans cette
     * famille de jeux. On lance, et on compte les six.
     *
     * L'échelle est **nommée, jamais transcrite ici** — même règle que `cible`,
     * et pour la même raison : un pilote est forgé par un modèle de langage, et
     * une table qu'il recopie est une table qu'il peut recopier de travers.
     */
    desEchelonnes?: {
        /** L'échelle qui traduit la valeur de la fiche en nombre de faces. */
        echelle: NomDEchelle;
        /** Une composante, un dé. Chez Blade Runner : l'attribut et la compétence. */
        composantes: ComposanteDeJet[];
        /**
         * Dés comptés à part, dont les 1 usent le matériel — équipement,
         * artefact. Même rôle que `reserve.secondaire`, autre variante.
         */
        secondaire?: { label: string; libelleDuUn?: string };
        /**
         * Au plus tant de D12 dans la poignée ; **0 : aucun plafond** (Blade Runner,
         * dont le livre n'en a pas). Absent : deux, la règle du SRD Year Zero.
         */
        plafondDesD12?: number;
    };
    /** Chaque dé est-il une réussite en dessous ou au-dessus du seuil ? */
    sens: SensDuJet;
    /** Un dé à cette valeur ou en deçà compte double. Chez Dune, le 1 naturel. */
    critique?: number;
    /** Un dé à cette valeur ou au-delà déclenche une complication. Chez Dune, le 20. */
    complication?: number;
    /**
     * Bornes de la difficulté que le meneur fixe, et sa valeur usuelle.
     *
     * **Facultative depuis le 2026-08-15, et elle aurait dû l'être d'emblée.**
     * Tous les jeux ne fixent pas un nombre de réussites à atteindre : Alien
     * compte les six et réussir n'en demande **qu'un**. Son pilote n'a donc pas
     * de `difficulte` — le modèle l'a omise à juste titre —, et
     * `PanneauDeJet` plantait à l'ouverture de la fiche :
     * *« Cannot read properties of undefined (reading 'defaut') »*.
     *
     * L'obligation venait de Dune, où la difficulté va de 0 à 5. Encore un
     * champ tenu pour universel parce qu'un seul jeu s'en servait.
     */
    difficulte?: { min: number; max: number; defaut: number };
    /**
     * **Le seuil que le meneur déplace** — Symbaroum, 2026-10-22 (S1 de
     * l'audit, choix de David : l'opposition explicite).
     *
     * *« d20 ≤ Attribut + modificateur »* : de +5 (très facile) à −5 (très
     * complexe), et contre un adversaire **dix moins son Attribut**. Ce n'est
     * pas `difficulte`, qui compte des réussites : y ranger ce modificateur
     * faisait réussir chaque test, un 20 compris (registre, § 145).
     *
     * `opposition` fait saisir la valeur adverse, et le calcul se lit en
     * entier — `12 + (10 − 13) = 9`. Le modificateur de situation s'y ajoute
     * au lieu de l'écraser : l'Avantage (+2) vaut aussi contre un adversaire.
     * Seulement sur un jet **sous** un seuil additionné.
     */
    modificateurDuSeuil?: {
        min: number;
        max: number;
        defaut: number;
        /** La valeur adverse se retire de `reference` : 10 chez Symbaroum. */
        opposition?: { reference: number; label?: string };
        /**
         * **L'Avantage tactique** — Symbaroum, S3 de l'audit (2026-10-22) : +2 à
         * l'Attribut et +1D4 aux dégâts, *sans* lancer un second d20 (p. 166).
         * Une case, pas un compte : les avantages ne se cumulent pas.
         */
        avantage?: { label?: string; seuil: number; degats?: string };
    };
    /**
     * **Le dé se convertit en bonus par la table du jeu** — Torg Eternity,
     * 2026-10-13 (`systemes/torg.ts`).
     *
     * Le `seuil` additionné devient alors le **niveau** (attribut + compétence),
     * la `difficulte` le **Niveau de Difficulté**, et le jet un d20 qui explose
     * sur 10 et 20, converti par la Table des Bonus. Comme `cible`, le pilote
     * NOMME la table ; il n'en porte aucun nombre.
     */
    tableDeBonus?: 'torg';
    /**
     * **Potentiel GARDE Compétence** — Crimes, C1 de l'audit (2026-10-22),
     * livre p. 385 (`systemes/potentielGarde.ts`).
     *
     * La réserve (`reserve.composantes`, le Potentiel) donne les d10 lancés ;
     * la `competence` donne combien se gardent — un seul sans elle. Le seuil
     * par dé vaut `seuil` (9), moins `competent` (1) si le personnage a la
     * compétence, moins `specialise` (2) à la place avec une spécialisation
     * appropriée. Tous les 1 sont gardés. Ni `seuil` additionné, ni
     * `difficulte` : ce jeu ne compte pas des réussites contre un nombre.
     */
    garde?: {
        competence: ComposanteDeJet;
        seuil: number;
        competent?: number;
        specialise?: number;
        /**
         * Les cases de spécialisation de la fiche, par compétence : le début de
         * leur identifiant. Chez Crimes, Cirque → `specialties_circus_`.
         */
        specialisations?: { parCompetence: Record<string, string> };
        /**
         * **Les atteintes** (C2, p. 395–396) : par Potentiel, les trois champs de
         * la fiche qui comptent ses marques. Le jet lance le Potentiel **actuel**,
         * la valeur de départ moins les marques.
         */
        atteintes?: {
            parPotentiel: Record<string, { fatigue: string; epuisement: string; blessures: string }>;
            /** Le Potentiel dont le zéro met hors de combat : le Physique (p. 395). */
            incapacite?: string;
        };
        /**
         * **Le dépassement** (C3, p. 385, 409) : le champ qui compte les
         * dépassements de la scène — un seul par scène, remis à zéro en fin de
         * scène. Chaque réussite gardée en plus coûte une fatigue (`atteintes`).
         */
        depassement?: { champ: string };
        /**
         * **Les armes** (C6, p. 344–395) : une table nommée, transcrite dans le
         * code (`systemes/armesDeCrimes.ts`) — le panneau propose l'arme, la
         * portée, l'opposition et la cible, et calcule les dégâts du livre.
         */
        armes?: 'crimes';
        /** Les munitions de l'arme à feu, tenues sur la fiche (règle optionnelle, p. 390) : le champ. */
        munitions?: string;
        /**
         * **Les circonstances qui déplacent le seuil** (C0.1, p. 389-390, 412) :
         * le meneur ajoute au seuil de chaque dé — au tir, distance, mobilité et
         * taille de la cible (−1 à +1 chacune), angoisse du tireur au-dessus de 3.
         * `angoisse` : le champ d'angoisse ; à 3 et plus, le meneur peut imposer
         * le seuil de base, non modifiable (« pour viser »).
         */
        circonstances?: { angoisse?: string };
        /**
         * **Les compétences hermétiques** (C0.3, p. 323-325) : les cases de
         * spécialisation qui ne se tentent pas sans les posséder (en italique sur
         * la fiche de Crimes). Le jet « sans compétence » ne s'y applique pas.
         */
        hermetiques?: string[];
        /**
         * **La psychologie** (C4, p. 409-418) : les champs de la fiche que la carte
         * « Psychologie » lit et écrit — angoisse, névrose et son seuil, psychose,
         * le Potentiel du test psychotique (Mental), l'inclinaison, l'Innocence.
         */
        psychologie?: {
            angoisse: string;
            nevrose: string;
            seuilNevrose?: string;
            psychose: string;
            mental: string;
            inclinaison?: string;
            innocence?: { score: string; seuil: string };
        };
        /**
         * Les contacts — C7 (p. 428-430) : le nom, la loyauté de base (la fiche),
         * les appels du scénario (la loyauté actuelle = base − appels) et
         * l'influence du PNJ. Au meneur seul : les PJ n'en sont pas conscients.
         */
        contacts?: { nom: string; loyaute: string; appels?: string; influence?: string }[];
        /** La fortune — C7 (p. 431) : niveau 1 à 4, jauge, et son seuil, que le livre ne chiffre pas (10 par défaut). */
        fortune?: { niveau: string; jauge: string; seuil?: number };
        /**
         * La création et la progression — C8 (p. 324-334, 404-405) : les trois
         * choix de Jung (le tempérament s'écrit dans `temperament.nom`, ses totaux
         * dans `psychologie`), l'âge, et les points de développement.
         */
        creation?: {
            potentiels: string[];
            temperament?: { emotivite: string; activite: string; reactivite: string; nom: string; basePsychose?: string };
            age?: string;
            developpement?: string;
        };
    };
    /**
     * Ce que le jet de Torg lit sur la fiche (2026-10-13) : le champ des
     * **Blessures** (−1 par Blessure au total d'action, jusqu'à −3) et celui des
     * **Possibilités**, qu'on dépense après avoir vu le premier dé.
     */
    torg?: {
        blessures?: string;
        possibilites?: string;
        /** Le Choc sur la fiche : la Loi de la Magie (Aysle) y ajoute le Choc volontaire. */
        choc?: string;
        /** Le test de Réalité de l'Annulation des dommages : l'attribut et la compétence, lus sur la fiche. */
        annulation?: { attribut: string; competence: string };
    };
    /**
     * **Provoquer le destin** — le système Nocturne de NOC, 2026-10-13
     * (`systemes/nocturne.ts`).
     *
     * Le `seuil` additionné devient le **niveau du Talent**, la `reserve` le
     * **Domaine** — le plafond des dés de destin, que le joueur lance ou non —,
     * la `difficulte` celle de la Loi. Chaque 8 et plus ajoute un au niveau,
     * un 10 fait lancer un dé de plus, un 1 verse une goutte dans `fiel`.
     */
    destin?: {
        /** NOC p. 231 : bénéficiaire choisi au pupitre quand les 1 d'un Rouage trouvent le Fiel vide. */
        singularite?: string;
        /** Les dés supplémentaires d'un 10 sont proposés, jamais imposés (p. 231). */
        desSurDixAuChoix?: boolean;
        /** La réserve de table où chaque 1 verse une goutte (« Fiel »). */
        fiel?: string;
        /** Les jauges de péril dont les seuils pénalisent Domaines et Talents. */
        peril?: import('./systemes/nocturne').JaugeDePeril[];
    };
    /**
     * **Ce que le personnage puise dans ses propres réserves** — le Vécu,
     * l'Espoir, la Singularité d'un Héros de NOC. La forme des apports du
     * groupe, mais les stocks se lisent sur SA fiche et s'y décomptent.
     */
    reservesDuPersonnage?: import('../../types/drivers').ApportDuGroupe[];
    /**
     * **Forcer le jet** — la famille Year Zero, 2026-10-14 (`systemes/yearZero.ts`).
     *
     * Après avoir vu les dés, le joueur relance ceux qui n'ont pas réussi, et il
     * le paie : le Stress monte d'Alien, la Santé ou le Sang-froid de Blade
     * Runner. Le pilote décrit qui force, combien de fois, ce qui reste sur la
     * table et ce que ça coûte ; le panneau de fiche relance et décompte.
     * Seulement sur une réserve (`reserve`) ou des dés échelonnés.
     */
    forcer?: import('./systemes/yearZero').RegleDuForcage;
    /**
     * **Le test que déclenche un 1 de la seconde réserve** — la Panique d'Alien :
     * un dé de `faces`, plus la valeur de la seconde réserve (le Niveau de
     * Stress), lu dans `table` quand le jeu en livre une à Table-OS.
     */
    panique?: {
        faces: number;
        table?: { univers: string; table: string };
        /**
         * Le champ de la fiche qui garde la panique en cours (son total), pour le
         * cumul — `cumulDePanique`. Remis à 0 quand la panique cesse.
         */
        champ?: string;
        /** Le premier total qui est une panique : 7 chez Alien (de 1 à 6, on tient le coup). */
        seuil?: number;
        /** Conséquences persistantes, contagion ciblée et traumatismes du livre français. */
        suites?: import('./systemes/paniqueAlien').RegleDePaniqueAlien;
    };
    /**
     * **Une réussite qui se paie** — le Point de Récit d'Alien, 2026-10-14 :
     * *« dépenser un point offre un symbole de réussite (un six) automatique »*.
     * Après le lancer, un point de `champ` ajoute un dé réussi au jet.
     */
    reussiteDepensee?: { champ: string; label: string };
    /**
     * **Ce que le jet consomme sur la fiche** — Nephilim, 2026-10-18 : les
     * Materiae Primae d'une transmutation, retirées au lancer, conservées sur un
     * critique (`dice/consommationAuJet.ts`).
     */
    consommation?: import('./consommationAuJet').ConsommationAuJet;
    /**
     * **Les suites d'une maladresse ou d'un critique** — Nephilim, 2026-10-18 :
     * +1 Khaïba sur un Art occulte, +1 Ombre sur le Vécu contemporain, +1 Point
     * de Sapience sur un critique de Science occulte. Selon ce qui a été lancé ;
     * proposées au meneur par un bouton, jamais écrites seules.
     */
    suitesDesCritiques?: import('./suitesDesCritiques').SuiteDUnCritique[];
    /**
     * **Nephilim Légende, jusqu'au bout** — 2026-10-23 (`systemes/nephilimRegles.ts`) :
     * les malus des Conséquences, le lieu et la conjonction, le métamorphe, les
     * interdits du Khaïba, l'Effet Mnémos en tant que Vécu et le Sacrifice. Lu
     * seulement avec `cible`, sur la mécanique `nephilim`.
     */
    nephilim?: RegleDeNephilim;
    /**
     * **La Fortune** — Cthulhu Hack, 2026-10-16 (règle optionnelle du livre) :
     * après un jet raté, le joueur **place** des jetons sur sa fiche (`champ`)
     * — `relance` pour relancer, `reussite` pour réussir —, sans jamais en avoir
     * plus de `max`. Le meneur les défausse ensuite pour des complications ; la
     * fiche s'en libère. Proposée au panneau de jet et au pupitre.
     */
    fortune?: { champ: string; label?: string; max: number; relance: number; reussite: number };
    /** Suivi optionnel du livre Cthulhu Hack : blessures, durées et armures. */
    cthulhuHack?: import('./systemes/cthulhuHack').RegleCthulhuHack;
    /** Blade Runner : blessures critiques suivies, sauvegardes, soins et secours (B3–B7, 2026-10-24). */
    bladeRunner?: import('./systemes/bladeRunner').RegleBladeRunner;
    /**
     * **Symbaroum, jusqu'au bout** — 2026-10-23 (`systemes/symbaroumRegles.ts`) :
     * l'attaque et la Défense avec leurs dégâts, l'Endurance et l'agonie, la
     * Corruption et ses Stigmates, la création, la progression, la bourse, les
     * voyages et les règles optionnelles que la table retient.
     */
    symbaroum?: import('./systemes/symbaroumRegles').RegleDeSymbaroum;
    /**
     * **Barbarians of Lemuria** — 2026-10-27 (`systemes/barbarians.ts`) : les dés
     * s'additionnent au seuil composé (attribut + carrière ou aptitude), la somme se
     * compare à 9 ; dés de bonus et de malus, doubles 6 et 1, points d'héroïsme.
     * Le panneau ne compte alors aucune réussite par dé.
     */
    barbarians?: import('./systemes/barbarians').RegleDeBarbarians;
    /**
     * **Arkeos Adventures** — 2026-12-17 (`systemes/arkeos.ts`) : aucun dé pour agir. Le
     * héros mise de 1 à 12 points d'Audace, ajoute le bonus d'Archétype du Trait retenu
     * (le seuil composé) et ses autres bonus ; la somme se compare au Danger (4 à 24).
     * Au-delà de la moitié de l'Audace disponible, la Fortune se tire (d6 puis d10).
     * Le panneau ne compte alors aucune réussite par dé.
     */
    arkeos?: import('./systemes/arkeos').RegleDArkeos;
    /**
     * **Pendragon** — 2026-12-02 (`systemes/pendragon.ts`) : un d20 contre la valeur modifiée
     * de l'Attribut ; critique quand le dé l'ÉGALE, échec critique sur 20, bonus de critique
     * au-delà de 20, opposition à cinq issues (p. 28-31). Le panneau ne lit alors ni le 1 ni
     * le 20 du moteur : c'est `lancerPendragon` qui juge.
     */
    pendragon?: import('./systemes/pendragon').RegleDePendragon;
    /**
     * **Maléfices** — 2026-12-09 (`systemes/malefices.ts`) : un d20 sous le seuil ajusté ;
     * réussite particulière au tiers du seuil (dès 6), 1 critique et 20 échec critique
     * toujours, sauf la Mort (le 1 devient particulière) et la Chance (le 20 devient un
     * échec normal) ; relance par un point de Destin (p. 222-224). La biographie se règle
     * au panneau, en plus de `modificateurDuSeuil` (les circonstances).
     */
    malefices?: import('./systemes/malefices').RegleDeMalefices;
    /**
     * **Pénombre** — 22/11/2026 (`systemes/penombre.ts`) : le dé de l'harmonique retenue (D4 à
     * D12, lu sur la fiche) ou le D20 merveilleux, plus autant de D6 que le niveau d'un atout ;
     * chaque dé donne un succès par tranche de 4, comparés à la difficulté (p. 31). Les
     * composantes du seuil désignent l'harmonique et l'atout : elles ne s'additionnent pas.
     */
    penombre?: import('./systemes/penombre').RegleDePenombre;
    /**
     * **Traveller** — 26/11/2026 (`systemes/traveller.ts`) : 2D + MD de la caractéristique (lu sur
     * son niveau, table p. 9) + niveau de compétence, ou MD−3 sans elle (réduit par Polyvalent), contre
     * le nombre cible, 8+ pour une tâche Moyenne ; l'Effet lu sur six résultats (p. 58-61). Les
     * composantes désignent la caractéristique et la compétence : leurs valeurs ne s'additionnent pas
     * telles quelles. Le panneau ne compte alors aucune réussite par dé.
     */
    traveller?: import('./systemes/traveller').RegleDeTraveller;
    /**
     * **Argyropée** — 2026-11-08 (`systemes/argyropee.ts`) : un d10 lu de 0 à 9,
     * additionné à la compétence et au bonus du métier choisi au jet, lu sur cinq
     * paliers fixes (0 ou moins, 1-7, 8-9, 10-14, 15+) ; modificateur ±5, entraide,
     * Panache dépensé après le tirage. Le panneau ne compte alors aucune réussite par dé.
     */
    argyropee?: import('./systemes/argyropee').RegleDArgyropee;
    /**
     * **Delta Green** — 12/11/2026 (`systemes/deltaGreen.ts`) : le d100 sous la compétence,
     * ou la caractéristique × 5 ; chances bornées de 1 à 99 % ; réussite critique sur 01 ou
     * un double réussi, échec critique sur 00 ou un double raté (p. 18, 43-44). Une
     * compétence à 0 % ne se tente pas (p. 29).
     */
    deltaGreen?: import('./systemes/deltaGreen').RegleDeDeltaGreen;
    /**
     * **Warhammer, 4e édition** — 30/12/2026 (`systemes/jetDeWarhammer.ts`) : le d100 sous la
     * Compétence ou la Caractéristique, après difficulté, Avantage et Soutien ; 01-05 réussit
     * toujours, 96-00 échoue toujours ; le résultat se dit en Degrés de Réussite (p. 149-155). Une
     * Compétence de Base vide se teste sur sa Caractéristique, une Avancée vide ne se tente pas (p. 118).
     */
    warhammer?: import('./systemes/jetDeWarhammer').RegleDeWarhammer;
    /**
     * **RuneQuest** — 2026-10-30 (`systemes/runequest.ts`) : le d100 sous l'aptitude
     * gradue en cinq niveaux lus sur les chances MODIFIÉES (critique au vingtième,
     * spéciale au cinquième, échec critique dans les 5 % des chances d'échec),
     * bornées à 05-95. Une caractéristique retenue se teste ×N ou sur la table de
     * résistance ; modificateurs, augmentation, nouvelle tentative et opposition
     * au-delà de 100 % se règlent au jet.
     */
    runequest?: import('./systemes/runequest').RegleDeRuneQuest;
    /**
     * **Vampire : la Mascarade (V5)** — 2026-11-17 (`systemes/vampire.ts`) : le groupement
     * (attribut + compétence, + 1 dé de spécialité) se lance en d10, chaque 6 réussit, chaque
     * paire de 10 vaut quatre réussites ; autant de dés que la Soif sont des dés de Soif, qui
     * font les triomphes brutaux et les échecs bestiaux (p. 118-122, 205-208).
     */
    vampire?: import('./systemes/vampire').RegleDeVampire;
    /**
     * **Degenesis** — 2026-10-30 (`systemes/degenesis.ts`) : la réserve (attribut +
     * compétence) se modifie en dés, perd un dé par Traumatisme, gagne l'Égo dépensé ;
     * au-delà de 12 dés, le surplus devient des succès d'office. Chaque 4+ est un
     * succès, chaque 6 un déclencheur sur une réussite ; échec critique quand les 1
     * dépassent les succès d'un échec.
     */
    degenesis?: import('./systemes/degenesis').RegleDeDegenesis;
    /**
     * **Shadowrun : Anarchy 2.0** — 2026-10-31 (`systemes/shadowrun.ts`) : la réserve
     * (compétence + attribut, +2 de spécialisation) ne change jamais ; chaque 5+ est un
     * succès, 4+ sous avantage, 6 seul sous désavantage ; les dés de risque doublent leurs
     * succès et leurs 1 font les complications, que la RR de la ligne ignore. Une blessure
     * grave impose le désavantage ; l'Essence annule des succès aux tests de magie.
     */
    shadowrun?: import('./systemes/shadowrun').RegleDeShadowrun;
    /**
     * **Chroniques Oubliées Contemporain** — 2026-10-31 (`systemes/coc.ts`) : le d20 (ou
     * l'option du 3d6) s'ajoute à la caractéristique retenue et aux modificateurs du livre,
     * contre une difficulté de 5 à 25 ou la DEF de la cible ; réussite critique sur 20,
     * échec critique sur 1, dé bonus et dé malus. Le panneau ne compte aucune réussite par dé.
     */
    coc?: import('./systemes/coc').RegleDeCoc;
    /**
     * **Star Trek Adventures, jusqu'au bout** — 2026-10-23 (`systemes/starTrekRegles.ts`) :
     * au jet, la nature de la tâche, la marge de complication, l'opposition, les
     * assistants et l'aide du vaisseau, la Détermination ; après, les complications
     * repoussées, la réussite mitigée, les relances, la blessure infligée ; sur la
     * fiche, le Stress et les blessures, la Réputation et la création.
     */
    starTrek?: import('./systemes/starTrekRegles').RegleDeStarTrek;
    /** Dune : maximes, Détermination, assistance et bilan d'Impulsion (livre et errata 1.1). */
    dune?: import('./systemes/duneRegles').RegleDeDune;
    /**
     * **Brisé** — Blade Runner, 2026-10-14. Quand forcer met un de ces champs à
     * zéro, le panneau le dit, et peut lancer l'effet critique : le dé `de` (un
     * champ échelonné, l'Empathie), lu dans `table` (Table-OS) ; sur un 1, le
     * `perteDuMaximum` perd un point à vie.
     */
    brise?: import('./systemes/yearZero').EtatBrise[];
    /**
     * **Le stress subi** — Blade Runner, 2026-10-16 (« STRESS ET SANG-FROID ») :
     * face à l'horreur, le meneur fixe un **facteur de stress** de 1 à 3 ; le
     * personnage lance aussitôt, en réflexe, les dés de la fiche nommés dans `jet`
     * (l'Empathie et la Psychologie) ; **chaque réussite retire un point** de
     * stress, et le reste se retire de `champ` (le Sang-froid). À zéro, Brisé.
     */
    stressSubi?: { champ: string; label?: string; jet: string[]; facteurMax?: number };
    /**
     * **La spécialisation élargit le critique** — 2d20, 2026-10-14. Star Trek
     * (le Focus de l'édition anglaise) : *« si une spécialisation s'applique,
     * tout dé inférieur ou égal à la fonction utilisée est aussi une réussite
     * critique »* (`docs/systems/star-trek/rules/degres-de-reussite-et-critiques.md`).
     *
     * Le pilote nomme la `composante` du seuil dont la valeur devient la borne ;
     * le joueur coche la case au moment du jet — c'est lui qui sait si la tâche
     * entre dans une de ses spécialisations.
     */
    specialisation?: { label: string; composante: string };
}

/** Ce que le joueur a retenu sur sa fiche pour ce jet précis. */
export interface ChoixDuJoueur {
    /** Composante → identifiant du champ retenu. `{ competence: 'combat' }`. */
    champs: Record<string, string>;
    /** Dés supplémentaires achetés, au-delà de la réserve de base. */
    desSupplementaires?: number;
    /** Difficulté fixée par le meneur. */
    difficulte?: number;
    /**
     * **La difficulté qui déplace la colonne — et surtout pas `difficulte`.**
     *
     * Les deux se traduiraient par « la difficulté fixée par le meneur », et
     * elles n'ont aucun rapport : `difficulte` est un **nombre de réussites à
     * atteindre**, hérité de Dune ; celle-ci est un **ajustement** qui change le
     * pourcentage, de la tâche chimérique à la très facile.
     *
     * *Même mot, mécanique sans rapport* — c'est exactement le piège relevé en
     * ouvrant ce chantier, et les faire partager un champ l'aurait scellé. Un
     * meneur qui règle « difficulté 2 » sur un jeu en pourcentage doit obtenir
     * une colonne déplacée, jamais deux réussites exigées.
     */
    ajustementDeDifficulte?: number;
    /** Le modificateur de situation ajouté au seuil (`DescripteurDeJet.modificateurDuSeuil`). */
    modificateurDuSeuil?: number;
    /** Ce que le panneau règle pour Nephilim (`DescripteurDeJet.nephilim`), réserves de table comprises. */
    nephilim?: ChoixDeNephilim;
    /** Ce que le panneau règle pour RuneQuest (`DescripteurDeJet.runequest`) ; absent : un jet sans modificateur. */
    runequest?: Partial<ChoixDeRuneQuest>;
    /** Ce que le panneau règle pour Warhammer (`DescripteurDeJet.warhammer`) ; absent : Intermédiaire, sans aide. */
    warhammer?: Partial<ChoixDeWarhammer>;
    /** Ce que le panneau règle pour Degenesis (`DescripteurDeJet.degenesis`) : modificateurs en dés, Égo dépensé. */
    degenesis?: Partial<ChoixDeDegenesis>;
    /** Ce que le panneau règle pour Vampire (`DescripteurDeJet.vampire`) : spécialité, dés du conteur, jet de jauge. */
    vampire?: Partial<ChoixDeVampire>;
    /** Ce que le panneau règle pour Pénombre (`DescripteurDeJet.penombre`) : difficulté, atouts payés, merveilles, magie. */
    penombre?: Partial<import('./systemes/penombre').ChoixDePenombre>;
    /** Ce que le panneau règle pour Shadowrun (`DescripteurDeJet.shadowrun`) : risque, RR, avantage, spécialisation. */
    shadowrun?: Partial<ChoixDeShadowrun>;
    /** La valeur de l'adversaire, quand le jet s'oppose à lui. Absente : pas d'opposition. */
    valeurAdverse?: number;
    /** L'Avantage tactique est coché (`modificateurDuSeuil.avantage`). */
    avantageTactique?: boolean;
    /** La spécialisation retenue pour un jet gardé (`garde`) : l'identifiant de sa case. */
    specialisationDeLaGarde?: string;
    /** Le joueur annonce qu'il se dépasse, avant de jeter les dés (`garde.depassement`, p. 385). */
    depassementAnnonce?: boolean;
    /** Ce que les circonstances ajoutent au seuil de chaque dé (`garde.circonstances`). */
    modificateurDeLaGarde?: number;
    /** Le seuil de base imposé, non modifiable : un tireur angoissé (`garde.circonstances.angoisse`). */
    seuilDeBaseImpose?: boolean;
    /** L'action relève de cette spécialisation hermétique (`garde.hermetiques`) : l'identifiant de sa case. */
    actionHermetique?: string;
    /**
     * Valeur sous laquelle un dé compte double, quand elle diffère du critique
     * ordinaire — chez Dune, la compétence seule avec la spécialisation.
     */
    critiqueEtendu?: number;
    /**
     * La spécialisation du pilote s'applique à ce jet (`DescripteurDeJet.specialisation`) :
     * le critique s'étend jusqu'à la valeur de sa composante.
     */
    specialisation?: boolean;
    /**
     * Avantage ou désavantage, sur un jeu à dés échelonnés.
     *
     * Distinct de `desSupplementaires`, qui achète des dés identiques : ici on
     * ajoute une copie du **plus petit** dé, ou on le retire. *Même mot d'usage,
     * mécanique sans rapport* — le piège relevé sur `difficulte`.
     */
    modificateurDeDes?: ModificateurDeDes;
    /**
     * **Le soutien d'un allié**, sur un jeu à dés échelonnés (Blade Runner, p. 57) :
     * le dé de base de son niveau de compétence s'ajoute — un avantage, avec son dé.
     */
    soutien?: { label: string; faces: number };
}

/** Un jet prêt à partir, et de quoi expliquer d'où il sort. */
export interface JetPrepare {
    seuil: number;
    /** Le détail du seuil, pour l'afficher : `[{ label: 'Combat', valeur: 6 }, …]`. */
    composantes: { label: string; champ: string; valeur: number }[];
    /**
     * Comment le seuil a été obtenu, quand ce n'est pas une addition.
     *
     * **Absent sur les jeux qui additionnent** : le panneau montre alors les
     * valeurs jointes par « + », ce qui dit vrai chez eux. Sur un jeu qui
     * multiplie, ce même affichage montrerait « 12 + 3 » sous un seuil de 78 —
     * *un écran qui explique faux est pire qu'un écran qui n'explique rien.*
     */
    explicationDuSeuil?: string;
    /**
     * Ce qui a déplacé le seuil (`modificateurDuSeuil`), pour le titre du jet
     * au journal. Absent quand rien ne l'a déplacé.
     */
    /**
     * **Le jet gardé** (`DescripteurDeJet.garde`) : combien de dés se gardent,
     * à quel seuil, et pourquoi. Absent sur les autres jeux.
     */
    garde?: {
        quota: number;
        seuil: number;
        niveau: number;
        competence?: { label: string; champ: string };
        specialisation?: { champ: string; label: string };
        /** Les spécialisations cochées sur la fiche pour cette compétence : le menu du panneau. */
        specialisationsPossibles: { champ: string; label: string }[];
        /** Le seuil avant les circonstances, ce qu'elles y ajoutent, et s'il est imposé. */
        seuilDeLaCompetence: number;
        modificateur: number;
        seuilImpose: boolean;
        /** L'angoisse lue sur la fiche (`circonstances.angoisse`), pour le panneau. */
        angoisse?: number;
        /** Les spécialisations hermétiques de cette compétence, et si le personnage les possède. */
        hermetiques: { champ: string; label: string; possede: boolean }[];
        /** L'action hermétique retenue, le cas échéant. */
        actionHermetique?: { champ: string; label: string; possede: boolean };
        /** Le Potentiel retenu, ses marques et sa valeur actuelle (`garde.atteintes`). */
        atteintes?: {
            potentiel: string; base: number; actuel: number;
            fatigue: number; epuisement: number; blessures: number;
            /** Les champs des marques : la fatigue du dépassement s'écrit dans le premier. */
            champs: { fatigue: string; epuisement: string; blessures: string };
        };
        /** Le dépassement : annoncé, et encore permis dans la scène — ou pourquoi pas. */
        depassement?: { annonce: boolean; possible: boolean; raison?: string; champ: string };
    };
    /** Ce que Nephilim a changé au jet, et ce que le lancer coûtera (`DescripteurDeJet.nephilim`). */
    nephilim?: JetDeNephilim;
    modificationDuSeuil?: {
        situation: number;
        opposition?: { adverse: number; modificateur: number; label: string };
        /** L'Avantage tactique retenu : ce qu'il ajoute au seuil, et le rappel des dégâts. */
        avantage?: { label: string; seuil: number; degats?: string };
    };
    /**
     * Les bornes des six degrés, quand le jeu gradue ses réussites.
     *
     * **Absente sur les jeux qui ne graduent pas**, et c'est voulu : le moteur
     * rend alors une réussite normale ou un échec normal. *Fabriquer les quatre
     * degrés extrêmes ferait dire au journal qu'un jet fut spectaculaire alors
     * que le jeu ne le sait pas.*
     */
    echelle?: EchelleDuJet;
    /** RuneQuest : le mode du test, les chances modifiées et l'aptitude adverse réduite. */
    runequest?: CalculDeRuneQuest;
    /** Warhammer : le score nu — celui qui départage une opposition — et ce qui l'a modifié. */
    warhammer?: CalculDeWarhammer;
    /** Degenesis : la valeur d'action modifiée, les dés lancés et les succès d'office. */
    degenesis?: ReserveDeDegenesis;
    /** Le groupement de Vampire et ses dés de Soif (`DescripteurDeJet.vampire`). */
    vampire?: ReserveDeVampire;
    /** La réserve de Pénombre : dé harmonique ou merveilleux, D6 des atouts, difficulté et coût en jetons. */
    penombre?: import('./systemes/penombre').ReserveDePenombre;
    /** Traveller : d'où vient le MD de la fiche — la caractéristique, la compétence ou sa pénalité. */
    traveller?: import('./systemes/traveller').CompositionDeTraveller;
    /** Shadowrun : la réserve, ses dés de risque, la RR, l'avantage et la RR lue sur la ligne de la compétence. */
    shadowrun?: ReserveDeShadowrun & { rrDeLaCompetence?: number };
    nombreDeDes: number;
    /**
     * **Les dés de base quand ils n'ont pas tous la même taille.**
     *
     * Vide sur tous les autres jeux, et c'est la façon de savoir : quand il est
     * rempli, `faces` et `nombreDeDes` ne suffisent plus à décrire le lancer, et
     * c'est cette liste qui fait foi. Elle vaut détail affichable aussi — le
     * joueur voit d'où vient chacun de ses dés.
     */
    desEchelonnes: DeEchelonne[];
    /**
     * Le détail de la réserve, quand elle se compose depuis la fiche.
     *
     * Séparé des composantes du seuil parce qu'ils ne disent pas la même chose :
     * l'un forme un nombre à comparer, l'autre un nombre de dés. Les afficher
     * ensemble donnerait « 4 + 3 » sans qu'on sache si ce sont des dés ou un
     * seuil — c'est justement ce que le panneau doit rendre lisible.
     */
    composantesDeLaReserve: { label: string; champ: string; valeur: number }[];
    /**
     * Les dés de la seconde poule — le Stress chez Alien.
     *
     * Zéro quand le pilote n'en déclare pas : le moteur reçoit alors zéro, et
     * son comportement est exactement celui d'avant.
     */
    desSecondaires: number;
    /** Le détail de cette seconde poule, pour l'afficher comme la première. */
    composantesDeLaSecondeReserve: { label: string; champ: string; valeur: number }[];
    /** Dés effectivement achetés, plafond appliqué. */
    desAchetes: number;
    /**
     * Ce que ces dés coûtent, et sur quelle réserve de table.
     *
     * Le coût est **annoncé, jamais prélevé ici** : cette fonction est pure et
     * ne connaît pas l'état de la table. C'est l'appelant qui dépense, et
     * seulement s'il lance.
     */
    cout: { total: number; ressource?: string };
    faces: number;
    sens: SensDuJet;
    doubleSous: number;
    difficulte: number;
    /**
     * Combien de réussites il faut réellement pour que le jet passe.
     *
     * **Ce n'est pas toujours la difficulté, et c'est le défaut relevé par
     * David le 2026-08-15** : sur un jet d'Alien à deux six, l'écran annonçait
     * *« 2 réussites / difficulté 0 »* et **deux excédents**. Il n'y en a qu'un.
     *
     * Alien ne gradue pas ses tests : son pilote ne déclare **aucune**
     * difficulté, et `difficulte` retombait donc à zéro. Or zéro n'est pas la
     * règle du jeu — la fiche dit *« réussir exige d'obtenir au moins un six »*.
     * Le premier six **est** la réussite ; les suivants sont le surplus.
     *
     * Le défaut jumeau était plus grave et invisible : `verdict(0, 0)` rend
     * `reussi: true`. **Un jet d'Alien sans aucun six s'affichait « RÉUSSITE ».**
     *
     * *Zéro déclaré et zéro par absence ne sont pas la même valeur* — c'est la
     * règle du projet : l'absence n'est pas un zéro. Quand le pilote déclare des
     * bornes, on suit ce que le meneur a fixé, jusqu'à la difficulté 0 de Dune,
     * qui signifie une tâche automatiquement réussie. Sinon, il en faut une.
     */
    reussitesRequises: number;
    /**
     * Ce qui n'a pas pu être résolu.
     *
     * **Jamais une exception.** Un champ absent de la fiche est une erreur de
     * configuration, pas une raison d'empêcher un joueur de lancer en pleine
     * partie. On lance avec ce qu'on a, et on dit ce qui manquait — l'inverse
     * de la jauge à zéro qui se tait.
     */
    avertissements: string[];
    /**
     * Ce qui s'est raccordé tout seul, et qu'il faut dire quand même.
     *
     * **Séparé des avertissements parce que le panneau refuse de lancer tant
     * qu'il en reste un.** Une section reconnue à son intitulé plutôt qu'à son
     * identifiant est un vrai défaut du pilote, qu'il faut corriger — mais le
     * jet, lui, est juste. Bloquer le joueur en pleine séance pour un nom de
     * section serait lui faire payer une rigueur qui ne le concerne pas.
     */
    remarques: string[];
}

/**
 * Où le joueur choisit sa composante — **et le pilote peut se tromper de nom**.
 *
 * **Le défaut, relevé par David le 2026-08-15 sur sa fiche de Dune** : les deux
 * menus « Compétence » et « Principe » étaient vides, et le panneau lui répondait
 * *« aucun champ retenu »*, comme s'il avait négligé de choisir. Il n'y avait
 * rien à choisir.
 *
 * Son pilote Dune réclame les sections `competences` et `principes` — les
 * identifiants du gabarit **de référence** livré dans le code. Mais il est
 * attaché à **sa** fiche à lui, où les mêmes sections s'appellent `stats`
 * (« Compétences ») et `principles` (« Principes & Maximes »). Un pilote écrit
 * contre un gabarit, branché sur un autre.
 *
 * `controlerLePilote` attrape exactement cela depuis le 2026-08-11 — mais il ne
 * tourne qu'à la Forge, au moment de la dérivation. *Un pilote écrit à la main,
 * importé, ou dont on renomme les sections après coup ne repasse jamais devant
 * lui.* La vérification existait ; elle n'avait simplement jamais vu ce couple.
 *
 * **Ce qu'on s'autorise, et pourquoi ce n'est pas arbitrer.** Une section porte
 * deux noms : son identifiant et son intitulé. Quand l'identifiant annoncé ne
 * répond pas et qu'**une seule** section répond à ce nom-là, la retenir, c'est
 * suivre l'état — la fiche dit « Compétences », le pilote demande les
 * compétences. On le dit à l'écran, et on ne tranche jamais entre plusieurs :
 * deux sections qui répondent au même nom sont une question pour un humain.
 */
export interface SectionRetenue {
    section: SheetSection | null;
    /** `id` quand la section porte le nom annoncé, `label` quand il a fallu la reconnaître. */
    par: 'id' | 'label' | null;
    /** Les sections qui répondaient toutes au même nom, quand plusieurs le faisaient. */
    ambigues: string[];
}

/**
 * Sans accents, sans casse, sans ponctuation — deux façons d'écrire le même mot.
 *
 * **Elle accepte l'absence, et ce n'est pas de la coquetterie.** Un pilote est
 * forgé par un modèle de langage : `sectionId` peut tout simplement manquer, et
 * `undefined.normalize()` a fait tomber toute la Revue du Pilote le 2026-08-22 —
 * *l'écran qui existe précisément pour signaler ce genre de défaut.* C'est la
 * règle posée en tête de ce fichier, enfreinte dans ce fichier même : aucun
 * champ d'un pilote n'est garanti à l'exécution.
 */
function normaliser(texte: string | undefined): string {
    if (!texte) return '';
    return texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Deux noms désignent-ils la même chose ?
 *
 * Le plus court doit préfixer le plus long : « competence » répond à
 * « Compétences », « principes » à « Principes & Maximes ». En dessous de cinq
 * lettres on exige l'égalité — sur trois caractères, un préfixe ne prouve rien.
 */
function memeNom(a: string, b: string): boolean {
    if (!a || !b) return false;
    const [court, long] = a.length <= b.length ? [a, b] : [b, a];
    return court.length < 5 ? court === long : long.startsWith(court);
}

/**
 * Résout **un** nom de section contre la fiche.
 *
 * Extraite de `sectionDeLaComposante` le 2026-08-23 : une composante peut
 * désormais en nommer plusieurs, et une section supplémentaire n'a pas
 * d'intitulé de composante à offrir en secours. La règle de reconnaissance,
 * elle, ne change pas — *deux façons de nommer la même chose ne peuvent pas se
 * résoudre différemment selon l'appelant.*
 */
function resoudreUneSection(
    toutes: readonly SheetSection[],
    demande: string | undefined,
    /** L'intitulé de la composante, quand il peut servir de second nom. */
    labelDeSecours?: string,
): SectionRetenue {
    const parIdentifiant = toutes.find(s => s.id === demande);
    if (parIdentifiant) return { section: parIdentifiant, par: 'id', ambigues: [] };

    // L'intitulé de la composante compte autant que l'identifiant qu'elle vise :
    // un pilote qui demande « Compétence » cherche la section des compétences,
    // quel que soit le mot qu'il a mis dans `sectionId`.
    const noms = [demande, labelDeSecours].map(normaliser).filter(Boolean);
    if (noms.length === 0) return { section: null, par: null, ambigues: [] };

    const repondent = toutes.filter(s => noms.some(nom =>
        memeNom(nom, normaliser(s.id)) || memeNom(nom, normaliser(s.label ?? ''))));

    if (repondent.length === 1) return { section: repondent[0], par: 'label', ambigues: [] };
    return { section: null, par: null, ambigues: repondent.map(s => s.label || s.id) };
}

/**
 * La section **principale** où choisir cette composante.
 *
 * Conservée telle quelle : elle répond à « quelle section ce pilote
 * désigne-t-il ? », question qui garde un sens même quand la composante en
 * nomme plusieurs. Qui veut *toutes* les sections où le joueur peut choisir
 * appelle `sectionsDeLaComposante`.
 */
export function sectionDeLaComposante(
    sections: readonly SheetSection[] | undefined,
    composante: ComposanteDeJet | undefined,
): SectionRetenue {
    /*
      **Une composante peut manquer entièrement.** Le type la déclare
      obligatoire ; le pilote, lui, vient d'un modèle. On rend « introuvable »
      plutôt que de lever : l'appelant sait déjà dire qu'une section ne répond
      pas, et c'est exactement ce qu'il faut annoncer.
    */
    if (!composante) return { section: null, par: null, ambigues: [] };
    return resoudreUneSection(sections ?? [], composante.sectionId, composante.label);
}

/**
 * **Toutes** les sections où le joueur peut choisir cette composante.
 *
 * Une par nom déclaré — `sectionId` d'abord, puis `sectionsSupplementaires`
 * dans leur ordre — dédoublonnées, et **dans l'ordre du pilote** : c'est lui qui
 * sait quel sous-groupe le meneur regarde en premier.
 *
 * Ce qui n'a pas répondu est rendu **nommément**, jamais compté en bloc :
 * « trois sections introuvables » n'aide personne, « la section *combat* est
 * introuvable » se corrige.
 */
export interface SectionsRetenues {
    /** Les sections où choisir, dans l'ordre déclaré, sans doublon. */
    sections: SheetSection[];
    /** Les noms déclarés auxquels aucune section ne répond. */
    introuvables: string[];
    /** Ce qui a été reconnu à l'intitulé plutôt qu'à l'identifiant. */
    reconnues: { demande: string; section: SheetSection }[];
    /** Les noms auxquels PLUSIEURS sections répondaient — une question pour un humain. */
    ambigues: { demande: string; candidates: string[] }[];
}

export function sectionsDeLaComposante(
    sections: readonly SheetSection[] | undefined,
    composante: ComposanteDeJet | undefined,
): SectionsRetenues {
    const vide: SectionsRetenues = { sections: [], introuvables: [], reconnues: [], ambigues: [] };
    if (!composante) return vide;

    const toutes = sections ?? [];
    const resultat: SectionsRetenues = { sections: [], introuvables: [], reconnues: [], ambigues: [] };
    const deja = new Set<string>();

    /*
      **La section principale garde son secours par l'intitulé, les autres non.**
      « Compétence » peut désigner la section des compétences ; mais une section
      supplémentaire est nommée exprès, et lui prêter l'intitulé de la composante
      la ferait répondre au même endroit que la principale — *un doublon qui se
      présenterait comme un second sous-groupe.*
    */
    const demandes: Array<{ nom: string | undefined; secours?: string }> = [
        { nom: composante.sectionId, secours: composante.label },
        ...(composante.sectionsSupplementaires ?? []).map(nom => ({ nom })),
    ];

    for (const { nom, secours } of demandes) {
        // Un nom vide n'est pas une section introuvable : c'est un nom qu'on n'a
        // pas. Le signaler comme un manque accuserait le pilote d'un tort qu'il
        // n'a pas — et `sectionsSupplementaires` est facultatif par nature.
        if (!nom) continue;

        const { section, par, ambigues } = resoudreUneSection(toutes, nom, secours);
        if (!section) {
            if (ambigues.length > 1) resultat.ambigues.push({ demande: nom, candidates: ambigues });
            else resultat.introuvables.push(nom);
            continue;
        }
        if (deja.has(section.id)) continue;
        deja.add(section.id);
        resultat.sections.push(section);
        if (par === 'label') resultat.reconnues.push({ demande: nom, section });
    }

    return resultat;
}

/**
 * Ce que la fiche porte pour ce champ, et **pourquoi** ça n'est pas un nombre.
 *
 * *Deux causes que le message confondait, signalées en réel par David le
 * 2026-08-29 sur Blade Runner.* La fiche affichait « Agilité (B (D10)) » dans le
 * menu, et le panneau répondait **« agilite est absent de la fiche »** : il
 * envoie chercher un champ manquant alors que le champ est là, rempli, et que
 * c'est sa **forme** qui ne convient pas.
 *
 * Chez Blade Runner un attribut vaut une lettre et un dé — `"B (D10)"` — jamais
 * un nombre : rien à corriger sur la fiche, c'est le pilote qui compose un seuil
 * là où le jeu lance une réserve de dés. *Un message qui désigne le mauvais
 * fautif coûte plus cher qu'un message absent.*
 */
type LectureDuChamp =
    | { valeur: number }
    | { valeur: null; cause: 'absent' }
    | { valeur: null; cause: 'pas-un-nombre'; brut: string };

function lireLeChamp(valeurs: Record<string, unknown>, champ: string): LectureDuChamp {
    const brut = valeurs[champ];
    if (brut === undefined || brut === null || brut === '') return { valeur: null, cause: 'absent' };

    const n = typeof brut === 'number' ? brut : Number(brut);
    if (Number.isFinite(n)) return { valeur: n };

    return { valeur: null, cause: 'pas-un-nombre', brut: String(brut) };
}

/**
 * Compose un jet à partir du descripteur, de la fiche et des choix du joueur.
 *
 * Fonction pure : elle ne lance aucun dé et ne lit aucun état global. C'est ce
 * qui la rend vérifiable — et c'est `DiceEngine` qui lance ensuite, avec les
 * paramètres qu'elle rend.
 */
export function preparerLeJet(
    descripteur: DescripteurDeJet,
    valeursDeLaFiche: Record<string, unknown>,
    choix: ChoixDuJoueur,
    /**
     * Les sections de la fiche ouverte, quand l'appelant les connaît.
     *
     * Facultatives : le seuil se compose à partir des **valeurs**, et n'en a
     * pas besoin. Elles servent à dire la vérité sur ce qui manque — sans
     * elles, une section introuvable se présentait au joueur comme un oubli de
     * sa part.
     */
    sections?: readonly SheetSection[],
): JetPrepare {
    const avertissements: string[] = [];
    const remarques: string[] = [];

    /*
      **Warhammer** (30/12/2026) : le champ d'une Compétence porte ses Augmentations, et une case vide
      n'est pas une absence — la Compétence de Base se teste alors sur sa Caractéristique, l'Avancée ne
      se tente pas (p. 118). L'addition générique aurait lancé sous 4 au lieu de 34, ou refusé la case
      vide ; elle lit donc ce score-là à la place du champ.
    */
    const regleWarhammer = descripteur.sens === 'sous-ou-egal' && !descripteur.cible && !descripteur.desEchelonnes
        ? descripteur.warhammer : undefined;
    const champWarhammer = regleWarhammer && choix.champs[descripteur.seuil?.[0]?.id ?? ''];
    const scoreWarhammer = regleWarhammer && champWarhammer
        ? lireLeScore(regleWarhammer, champWarhammer, valeursDeLaFiche,
            Object.fromEntries((sections ?? []).flatMap(s => s.fields).map(f => [f.id, f.libelleSur && !f.libelleEnPrecision && String(valeursDeLaFiche[f.libelleSur] ?? '').trim() || f.label])))
        : null;
    if (scoreWarhammer?.refus) avertissements.push(scoreWarhammer.refus);

    /**
     * Additionne une liste de composantes lues sur la fiche.
     *
     * **Une seule fonction pour le seuil et pour la réserve**, parce que la
     * règle est identique : le joueur retient un champ par composante, on lit sa
     * valeur, on additionne, et **tout ce qui manque se dit sans empêcher de
     * lancer**. Deux boucles jumelles auraient fini par diverger — l'une
     * apprenant à reconnaître une section renommée, l'autre non.
     */
    const additionner = (liste: readonly ComposanteDeJet[]) => {
        const retenues: JetPrepare['composantes'] = [];
        let total = 0;

        for (const composante of liste) {
            /*
              **Où le joueur aurait dû pouvoir choisir.** Quand la section
              annoncée n'existe pas, il n'a rien eu à se reprocher : le menu
              était vide. Le dire ainsi désigne le pilote, qui est le fautif,
              plutôt que lui.
            */
            if (sections) {
                const trouvees = sectionsDeLaComposante(sections, composante);

                const direIntrouvable = (nom: string) =>
                    `${composante.label} : le pilote désigne la section « ${nom} », `
                    + "qui n'existe pas dans cette fiche — il n'y a rien à y choisir.";
                const direAmbigue = (nom: string, candidates: string[]) =>
                    `${composante.label} : le pilote désigne la section « ${nom} », `
                    + `absente de cette fiche, et ${candidates.length} sections pourraient y répondre `
                    + `(${candidates.join(', ')}). Au pilote de dire laquelle.`;

                /*
                  **Aucune section ne répond : il n'y a nulle part où choisir**, et
                  c'est ce qui empêche la composante d'entrer dans le calcul. Le
                  message désigne le pilote, qui est le fautif, plutôt que le
                  joueur — qui n'a rien eu à se reprocher, son menu était vide.
                */
                if (trouvees.sections.length === 0) {
                    for (const { demande, candidates } of trouvees.ambigues) {
                        avertissements.push(direAmbigue(demande, candidates));
                    }
                    for (const nom of trouvees.introuvables) avertissements.push(direIntrouvable(nom));
                    continue;
                }

                /*
                  **Une section manquante PARMI plusieurs ne bloque pas, et se dit
                  quand même.** Le joueur peut choisir dans les sous-groupes qui
                  répondent — mais les compétences de celui qui manque sont sur sa
                  fiche et n'apparaissent nulle part dans le menu. *Un menu plus
                  court qu'il ne devrait est indiscernable d'un menu complet.*
                */
                for (const { demande, candidates } of trouvees.ambigues) {
                    avertissements.push(direAmbigue(demande, candidates));
                }
                for (const nom of trouvees.introuvables) avertissements.push(direIntrouvable(nom));

                for (const { demande, section } of trouvees.reconnues) {
                    remarques.push(
                        `${composante.label} : le pilote désigne la section « ${demande} », `
                        + `que cette fiche nomme « ${section.label || section.id} » (${section.id}).`,
                    );
                }
            }

            const champ = choix.champs[composante.id];
            if (!champ) {
                // Une composante facultative non retenue ne compte pour rien (Torg).
                const auto = descripteur.shadowrun?.rigging && choix.shadowrun?.rigging && effetsRiggingShadowrun(choix.shadowrun.rigging).autonome;
                if (!composante.facultative && !auto) avertissements.push(`${composante.label} : aucun champ retenu.`);
                continue;
            }
            const lu = scoreWarhammer?.champ === champ
                ? { valeur: scoreWarhammer.score ?? 0 } : lireLeChamp(valeursDeLaFiche, champ);
            if (lu.valeur === null) {
                if (lu.cause === 'absent') {
                    // Le cas exact que le contrôle de cohérence attrape sur le
                    // pilote : un identifiant qui ne correspond à aucun champ.
                    avertissements.push(`${composante.label} : « ${champ} » est absent de la fiche.`);
                } else {
                    /*
                      Le champ est là et rempli : c'est le pilote qui se trompe de
                      mécanique, pas le joueur qui a oublié une case. Le message
                      doit donc désigner le pilote — et montrer la valeur, qui dit
                      à elle seule de quelle mécanique il s'agit.
                    */
                    avertissements.push(
                        `${composante.label} : « ${champ} » vaut « ${lu.brut} » sur la fiche, `
                        + "qui n'est pas un nombre — ce pilote compose un seuil, ce jeu n'en compose pas.",
                    );
                }
                continue;
            }
            // Le degré d'une formule se retire (Nephilim) : la valeur entre avec son signe.
            const valeur = composante.soustraire ? -lu.valeur : lu.valeur;
            total += valeur;
            retenues.push({ label: composante.label, champ, valeur });
        }

        return { total, retenues };
    };

    /*
      Un jeu à réserve ne compose aucun seuil depuis la fiche : la boucle ne
      tourne simplement pas, et le seuil reste à zéro. C'est le cas d'Alien, où
      chaque six est une réussite quelle que soit la valeur du personnage — mais
      où le NOMBRE de dés, lui, vient de la fiche.
    */
    /*
      **Les dés échelonnés l'emportent sur le seuil, et ce n'est pas un détail
      de préséance : c'est ce qui rend le correctif applicable.**

      *Trouvé le 2026-08-29 en répondant à David.* La Forge **enrichit** — « on
      remplit ce qui est vide, on ne remplace jamais ce qui est rempli ». Un
      pilote qui portait déjà `jet.seuil` le gardera donc **après** une nouvelle
      dérivation, même parfaite : `desEchelonnes` s'ajoute à côté.

      Sans cette ligne, le seuil continuerait de composer, de crier « ce n'est
      pas un nombre » sur chaque attribut, et le bouton resterait gris — *une
      dérivation juste qui ne change rien à l'écran est le pire des cas, parce
      qu'on croit que la correction a échoué.* Le contrôle du pilote demande
      quand même le retrait du champ mort.
    */
    /*
      **Pénombre** (22/11/2026) : l'harmonique et l'atout se choisissent comme une composante du
      seuil, mais un dé harmonique vaut « D8 », pas un nombre, et rien ne s'additionne (p. 31).
      Sans ce détour, chaque harmonique crierait « ce n'est pas un nombre » et le bouton resterait gris.
    */
    const penombre = descripteur.penombre
        ? composerLaReserveDePenombre(descripteur.penombre, valeursDeLaFiche, choix.champs, choix.penombre,
            Object.fromEntries((sections ?? []).flatMap(s => s.fields).map(f => [f.id, f.label])))
        : undefined;
    if (penombre) { avertissements.push(...penombre.avertissements); remarques.push(...penombre.remarques); }
    /*
      **Traveller** (26/11/2026) : la caractéristique compte par son MD, pas par son niveau (table
      p. 9), et une compétence vide n'est pas une absence mais MD−3 (p. 58). L'addition générique
      aurait ajouté le 9 d'une DEX et refusé la case vide d'un Voyageur non formé.
    */
    const traveller = descripteur.traveller && !descripteur.desEchelonnes && !penombre
        ? composerLeJetDeTraveller(descripteur.traveller, valeursDeLaFiche, {
            caracteristique: choix.champs.caracteristique, competence: choix.champs.competence,
        }, Object.fromEntries((sections ?? []).flatMap(s => s.fields).map(f => [f.id, f.label])))
        : undefined;
    if (traveller) { avertissements.push(...traveller.avertissements); remarques.push(...traveller.remarques); }
    if (traveller && !traveller.caracteristique && !traveller.competence && traveller.avertissements.length === 0) {
        avertissements.push('Retenir une caractéristique, une compétence, ou les deux.');
    }
    const additionnees = additionner(descripteur.desEchelonnes || penombre || traveller ? [] : descripteur.seuil ?? []);
    let seuil = traveller ? traveller.md : additionnees.total;
    if (descripteur.cthulhuHack) {
        const effet = modificateursCH(descripteur.cthulhuHack, valeursDeLaFiche, additionnees.retenues[0]?.champ);
        seuil -= effet.malus;
        if (effet.malus) remarques.push(`Conséquences Cthulhu Hack : −${effet.malus} à la Sauvegarde.`);
        if (effet.desavantage) remarques.push('Désavantage imposé par une conséquence active.');
        if (effet.indisponible) avertissements.push('Cette conséquence empêche cette action : attendre son terme.');
    }
    let composantes = additionnees.retenues;
    // Pénombre : le dé harmonique par son nombre de faces, chaque atout par son niveau, pour les dire.
    if (penombre) composantes = [
        ...(penombre.harmonique ? [{ label: penombre.harmonique.label, champ: penombre.harmonique.champ, valeur: penombre.harmonique.faces }] : []),
        ...penombre.atouts.map(a => ({ label: a.label, champ: a.champ, valeur: a.niveau })),
    ];
    // Traveller : chaque composante par le MD qu'elle apporte, pour que « 2D + 1 + 0 » se lise.
    if (traveller) composantes = [
        ...(traveller.caracteristique ? [{ label: `MD ${traveller.caracteristique.label}`, champ: traveller.caracteristique.champ, valeur: traveller.caracteristique.md }] : []),
        ...(traveller.competence ? [{ label: traveller.competence.label, champ: traveller.competence.champ, valeur: traveller.competence.md }] : []),
    ];
    let explicationDuSeuil: string | undefined;
    let echelle: EchelleDuJet | undefined;
    let nephilim: JetDeNephilim | undefined;

    /*
      **La cible calculée l'emporte sur le seuil additionné**, et les deux ne
      cohabitent pas : elles répondent à la même question. Un pilote qui
      déclarerait les deux verrait la mécanique gagner, ce que le contrôle du
      pilote signale à la revue.

      Les composantes restent celles qu'on a lues sur la fiche — le joueur doit
      voir d'où sortent les nombres, même quand ils ne s'additionnent pas.
    */
    if (descripteur.cible && !descripteur.desEchelonnes) {
        const caracteristique = additionner([descripteur.cible.caracteristique]);
        const depuisLaFiche = additionner(descripteur.cible.ajustement ?? []);
        let ajustement = depuisLaFiche.total + (choix.ajustementDeDifficulte ?? 0);
        /*
          **Nephilim** : le Vécu (ou l'Art) perd d'abord le malus des Conséquences,
          ou cède la place à l'Effet Mnémos en tant que Vécu ; le lieu, la
          conjonction et le métamorphe s'ajoutent ensuite aux degrés (p. 137, 160).
        */
        if (descripteur.nephilim && descripteur.cible.mecanique === 'nephilim') {
            nephilim = jetDeNephilim(descripteur.nephilim, valeursDeLaFiche, choix.champs, choix.nephilim ?? {}, caracteristique.total, sections);
            caracteristique.total = nephilim.vecu;
            ajustement += nephilim.bonus;
            remarques.push(...nephilim.remarques);
            avertissements.push(...nephilim.avertissements);
        }

        const mecanique = MECANIQUES_DE_CIBLE[descripteur.cible.mecanique];
        if (!mecanique) {
            /*
              Un pilote vient d'un modèle de langage : il peut nommer une
              mécanique qui n'existe pas. On le dit et on retombe sur zéro
              plutôt que d'inventer un pourcentage — *un jet qui a l'air d'un
              jet est le pire des deux mondes.*
            */
            avertissements.push(
                `Le pilote demande la mécanique de cible « ${descripteur.cible.mecanique} », `
                + 'que cette version ne connaît pas : aucune cible n\'a pu être calculée.',
            );
        } else {
            const cible = mecanique(caracteristique.total, ajustement);
            seuil = cible.chances;
            composantes = [...caracteristique.retenues, ...depuisLaFiche.retenues];
            explicationDuSeuil = cible.explication;
            echelle = cible.echelle;
            // Des remarques, jamais des avertissements : elles disent ce que le
            // calcul a supposé, elles n'empêchent pas de lancer.
            remarques.push(...cible.remarques);
        }
    }

    /*
      **RuneQuest** (2026-10-30) : l'aptitude retenue est le score ; une
      caractéristique se teste ×N ou sur la table de résistance (p. 141, 145). Les
      chances modifiées donnent l'échelle des cinq niveaux, posée ICI pour que le
      pupitre, la tablette et le panneau lisent le même dé de la même façon.
    */
    let runequest: CalculDeRuneQuest | undefined;
    if (descripteur.runequest && descripteur.sens === 'sous-ou-egal' && !descripteur.cible && composantes.length > 0) {
        const retenue = composantes[0];
        // Une arme ou une Passion se nomme sur la fiche (`libelleSur`) : « Épée large », pas « Arme de mêlée 1 ».
        const champ = sections?.flatMap(s => s.fields).find(f => f.id === retenue.champ);
        const nomSaisi = champ?.libelleSur ? String(valeursDeLaFiche[champ.libelleSur] ?? '').trim() : '';
        const libelle = nomSaisi || champ?.label || retenue.champ;
        // L'inspiration en cours et les malus d'une inspiration ratée, gardés sur la fiche (RQ-A6, 2026-11-03) :
        // ils valent pour toute la situation, au pupitre comme à la tablette.
        const ajustements = [
            ...(choix.runequest?.ajustements ?? []),
            ...(descripteur.runequest.progression ? ajustementsDuJet(lireLEtat(valeursDeLaFiche), retenue.champ) : []),
        ];
        runequest = {
            ...calculerRuneQuest(
                { label: libelle, valeur: retenue.valeur, caracteristique: (descripteur.runequest.caracteristiques ?? []).includes(retenue.champ),
                    // Une arme de la feuille : au sol, son jet est une attaque par défaut (§ 317, L3).
                    arme: (descripteur.runequest.armes ?? []).some(a => a.score === retenue.champ) },
                { ...CHOIX_DE_RUNEQUEST, ...choix.runequest, ...(ajustements.length ? { ajustements } : {}) },
            ),
            champ: retenue.champ,
        };
        seuil = runequest.echelle.chances;
        echelle = runequest.echelle;
        if (runequest.explication) explicationDuSeuil = runequest.explication;
        remarques.push(...runequest.remarques);
    }

    /*
      **Warhammer** (30/12/2026) : la difficulté, l'Avantage et le Soutien s'ajoutent au score, puis
      l'échelle porte les deux bornes automatiques. Posée ICI, comme RuneQuest, pour que le poste et
      la tablette jugent le même dé de la même façon.
    */
    let warhammer: CalculDeWarhammer | undefined;
    if (regleWarhammer && composantes.length > 0 && !scoreWarhammer?.refus) {
        const score = scoreWarhammer?.score ?? composantes[0].valeur;
        warhammer = calculerWarhammer(regleWarhammer, { ...(scoreWarhammer ?? { champ: composantes[0].champ }), score },
            { ...CHOIX_DE_WARHAMMER, ...choix.warhammer }, valeursDeLaFiche);
        seuil = warhammer.valeur;
        echelle = warhammer.echelle;
        explicationDuSeuil = warhammer.explication;
        remarques.push(...warhammer.remarques);
    }

    /*
      **Le seuil que le meneur déplace** (Symbaroum, 2026-10-22). Seulement sur
      un seuil additionné qu'on jette dessous : une cible a sa colonne, Torg et
      NOC leur difficulté, et sur un jeu qui compte « au-dessus » ajouter au
      seuil rendrait le jet plus dur au lieu de plus facile.

      Hors bornes, la valeur est ramenée et **remarquée, pas avertie** : un
      avertissement empêche de lancer, et le jet reste juste.
    */
    /*
      **Delta Green** (12/11/2026) : une caractéristique se teste à sa valeur × 5 (p. 18), AVANT
      le bonus ou le malus du meneur, qui s'ajoute aux chances ; une compétence à 0 % ne se
      tente jamais (p. 29).
    */
    const regleDeltaGreen = descripteur.deltaGreen && descripteur.sens === 'sous-ou-egal'
        && !descripteur.cible && !descripteur.desEchelonnes && !runequest && composantes.length > 0
        ? descripteur.deltaGreen : undefined;
    if (regleDeltaGreen) {
        const caracteristiques = new Set(regleDeltaGreen.caracteristiques ?? []);
        composantes = composantes.map(c => {
            if (!caracteristiques.has(c.champ)) {
                if (c.valeur <= 0) avertissements.push(`${c.label} : une compétence à 0 % ne se tente pas (p. 29) — un test de caractéristique × 5, peut-être.`);
                return c;
            }
            const fois = c.valeur * MULTIPLICATEUR_DE_CARACTERISTIQUE;
            seuil += fois - c.valeur;
            remarques.push(`${c.champ} ${c.valeur} × ${MULTIPLICATEUR_DE_CARACTERISTIQUE} = ${fois} % (test de caractéristique, p. 18).`);
            return { ...c, valeur: fois };
        });
    }

    const regle = descripteur.modificateurDuSeuil;
    let modificationDuSeuil: JetPrepare['modificationDuSeuil'];
    if (regle && descripteur.sens === 'sous-ou-egal' && composantes.length > 0
        && !descripteur.cible && !descripteur.desEchelonnes && !descripteur.tableDeBonus && !descripteur.destin && !runequest && !regleWarhammer) {
        const demande = choix.modificateurDuSeuil ?? regle.defaut;
        const situation = Math.min(regle.max, Math.max(regle.min, demande));
        if (situation !== demande) remarques.push(`Modificateur ramené entre ${regle.min} et ${regle.max}.`);
        const adverse = regle.opposition && Number.isFinite(choix.valeurAdverse) ? choix.valeurAdverse! : undefined;
        const opposition = regle.opposition && adverse !== undefined
            ? { adverse, modificateur: regle.opposition.reference - adverse, label: regle.opposition.label ?? 'Opposition' }
            : undefined;
        const avantage = regle.avantage && choix.avantageTactique
            ? { label: regle.avantage.label ?? 'Avantage tactique', seuil: regle.avantage.seuil, degats: regle.avantage.degats }
            : undefined;
        if (situation !== 0 || opposition || avantage) {
            const signe = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);
            explicationDuSeuil = [
                composantes.map(c => `${c.valeur}`).join(' + '),
                ...(opposition ? [`+ (${regle.opposition!.reference} − ${opposition.adverse})`] : []),
                ...(situation !== 0 ? [signe(situation)] : []),
                ...(avantage ? [`${signe(avantage.seuil)} (${avantage.label})`] : []),
            ].join(' ');
            seuil += (opposition?.modificateur ?? 0) + situation + (avantage?.seuil ?? 0);
            modificationDuSeuil = { situation, opposition, ...(avantage ? { avantage } : {}) };
        }
    }

    // Delta Green : les chances modifiées restent entre 1 et 99 % (p. 43), puis l'échelle du livre (p. 44).
    if (regleDeltaGreen) {
        if (valeursDeLaFiche.distraction_dg === true) {
            seuil -= 20;
            remarques.push('Distraction : −20 % sur ce test (p. 44), puis le malus disparaît.');
        }
        const bornees = bornerLesChances(seuil);
        if (bornees.ramenees) remarques.push(`Chances ramenées à ${bornees.chances} % : elles restent entre 1 et 99 % (p. 43).`);
        seuil = bornees.chances;
        echelle = echelleDeDeltaGreen(seuil);
    }

    /*
      **Potentiel GARDE Compétence** (Crimes, C1). La compétence ne s'ajoute à
      rien : sa valeur dit combien de dés se gardent, et si le personnage est
      compétent. Une compétence à zéro est un jet **sans** compétence — un dé
      gardé au seuil de base (p. 411) —, pas une erreur.
    */
    let garde: JetPrepare['garde'];
    const libelleDuChamp = (id: string) => sections?.flatMap(sec => sec.fields).find(f => f.id === id)?.label ?? id;
    if (descripteur.garde) {
        const regle = descripteur.garde;
        const champ = choix.champs[regle.competence.id];
        const lu = champ ? lireLeChamp(valeursDeLaFiche, champ) : { valeur: null };
        if (!champ) avertissements.push(`${regle.competence.label} : aucun champ retenu.`);
        const niveau = Math.max(0, lu.valeur ?? 0);
        const prefixe = champ ? regle.specialisations?.parCompetence[champ] : undefined;
        const libelleDe = (id: string) => sections?.flatMap(sec => sec.fields).find(f => f.id === id)?.label ?? id;
        const specialisationsPossibles = prefixe
            ? Object.keys(valeursDeLaFiche)
                .filter(id => id.startsWith(prefixe) && valeursDeLaFiche[id] === true)
                .map(id => ({ champ: id, label: libelleDe(id).replace(/^.*?—\s*/, '') }))
            : [];
        const specialisation = specialisationsPossibles.find(sp => sp.champ === choix.specialisationDeLaGarde);
        /*
          **Une action hermétique ne se tente pas sans la spécialisation** (C0.3,
          p. 323-325) : « on ne peut tenter une action qui relève d'une
          compétence hermétique » sans la posséder. Le panneau le dit et refuse.
        */
        const hermetiques = prefixe
            ? (regle.hermetiques ?? []).filter(id => id.startsWith(prefixe))
                .map(id => ({ champ: id, label: libelleDe(id).replace(/^.*?—\s*/, ''), possede: valeursDeLaFiche[id] === true }))
            : [];
        const actionHermetique = hermetiques.find(h => h.champ === choix.actionHermetique);
        if (actionHermetique && !actionHermetique.possede) {
            avertissements.push(`${actionHermetique.label} est hermétique : sans cette spécialisation, l'action ne peut pas être tentée (p. 323-325).`);
        }
        garde = {
            quota: quotaDeLaGarde(niveau),
            ...(() => {
                /*
                  **Le seuil se déplace** (C0.1) : « seuil de 8 (compétent) +1 −1 = 8 »
                  (p. 390). Imposé, il revient au seuil de base et ne bouge plus
                  (p. 412). Il reste entre 2 et 10 : un d10 ne fait pas mieux.
                */
                const deLaCompetence = seuilDeLaGarde(regle, niveau, !!specialisation);
                const impose = !!choix.seuilDeBaseImpose;
                const modificateur = impose ? 0 : Math.trunc(choix.modificateurDeLaGarde ?? 0);
                const angoisse = regle.circonstances?.angoisse
                    ? Math.max(0, lireLeChamp(valeursDeLaFiche, regle.circonstances.angoisse).valeur ?? 0) : undefined;
                return {
                    seuil: impose ? regle.seuil : Math.min(10, Math.max(2, deLaCompetence + modificateur)),
                    seuilDeLaCompetence: deLaCompetence, modificateur, seuilImpose: impose,
                    ...(angoisse !== undefined ? { angoisse } : {}),
                };
            })(),
            niveau,
            ...(champ ? { competence: { label: libelleDe(champ), champ } } : {}),
            ...(specialisation && niveau > 0 ? { specialisation } : {}),
            specialisationsPossibles,
            hermetiques,
            ...(actionHermetique ? { actionHermetique } : {}),
        };
    }

    const deLaReserve = additionner(descripteur.reserve?.composantes ?? []);
    const deLaSeconde = additionner(descripteur.reserve?.secondaire?.composantes ?? []);

    /*
      **Sans réserve déclarée, on ne fabrique pas de dés.** Un pilote peut
      l'omettre — il vient d'un modèle de langage —, et inventer « un d6 » pour
      que l'écran fonctionne donnerait un jet qui a l'air d'un jet. On rend zéro
      dé et on le dit : le panneau montrera qu'il n'a rien à lancer, ce que le
      contrôle du pilote signale déjà à la revue.
    */
    const reserve = descripteur.reserve;
    /*
      **Un jeu à dés échelonnés n'a pas de réserve, et n'en manque pas.** Sa
      poignée se compose autrement — une composante, un dé. Réclamer une réserve
      qu'il n'aura jamais ferait crier l'écran sur le cas normal, et *un
      avertissement qui se déclenche sur le cas normal apprend à ignorer les
      avertissements.*
    */
    // Arkeos (17/12/2026) non plus : on y mise de l'Audace, sans dé ; la Fortune a ses deux dés à elle (p. 40, 47).
    if (!reserve && !descripteur.desEchelonnes && !descripteur.arkeos) {
        avertissements.push('Le pilote ne décrit aucune réserve de dés : rien à lancer.');
    }

    /*
      **La réserve du personnage, et non celle du système.**

      Chez Alien elle vaut un attribut plus une compétence : deux personnages
      n'entrent pas dans la même scène avec la même poignée de dés. `base` reste
      ce qui est lancé d'office — souvent zéro dès que des composantes existent,
      un pour les jeux qui garantissent un dé.
    */
    /*
      **Le Potentiel actuel** (Crimes, C2, p. 395) : la fatigue, l'épuisement et
      les blessures se retirent de la réserve, jamais de la valeur de départ.
    */
    const champsDesMarques = garde && deLaReserve.retenues[0]
        ? descripteur.garde?.atteintes?.parPotentiel[deLaReserve.retenues[0].champ] : undefined;
    if (garde && champsDesMarques) {
        const marque = (id: string) => Math.max(0, lireLeChamp(valeursDeLaFiche, id).valeur ?? 0);
        const m = { fatigue: marque(champsDesMarques.fatigue), epuisement: marque(champsDesMarques.epuisement), blessures: marque(champsDesMarques.blessures) };
        const retenu = deLaReserve.retenues[0];
        garde.atteintes = { potentiel: retenu.champ, base: retenu.valeur, actuel: potentielActuel(retenu.valeur, m), ...m, champs: champsDesMarques };
        if (garde.atteintes.actuel <= 0) {
            avertissements.push(`${libelleDuChamp(retenu.champ)} actuel à ${garde.atteintes.actuel} : plus aucun dé à lancer.`);
        }
    }
    if (garde && descripteur.garde?.depassement) {
        const champ = descripteur.garde.depassement.champ;
        const deja = (lireLeChamp(valeursDeLaFiche, champ).valeur ?? 0) > 0;
        garde.depassement = {
            annonce: !!choix.depassementAnnonce, possible: !deja, champ,
            ...(deja ? { raison: 'Déjà utilisé dans cette scène : un seul dépassement par scène (p. 407).' } : {}),
        };
    }
    const marquesDuPotentiel = garde?.atteintes ? garde.atteintes.base - garde.atteintes.actuel : 0;
    const reserveDeDepart = Math.max(0, (reserve?.base ?? 0) + deLaReserve.total - marquesDuPotentiel);

    /*
      **Degenesis** (2026-10-30) : la réserve se modifie en dés, perd un dé par
      Traumatisme ; au-delà de douze, le surplus n'est pas perdu, il devient des
      succès d'office (p. 18) — d'où l'absence d'avertissement de plafond.
    */
    const degenesis = descripteur.degenesis && reserve
        ? reserveDeDegenesis(
            reserveDeDepart,
            choix.degenesis ?? {},
            descripteur.degenesis.traumatismes ? lireLeChamp(valeursDeLaFiche, descripteur.degenesis.traumatismes).valeur ?? 0 : 0,
        )
        : undefined;
    if (degenesis?.traumatismes) remarques.push(`${degenesis.traumatismes} Traumatisme${degenesis.traumatismes > 1 ? 's' : ''} : −${degenesis.traumatismes}D.`);
    // DEG-A5 : des succès d'office viennent aussi des Chakras ou de l'hermétique, pas seulement du plafond de 12.
    if (degenesis?.automatiques) remarques.push(`Valeur d'action ${degenesis.valeur} : ${degenesis.des} dés et ${degenesis.automatiques} succès d'office.`);

    /*
      **Vampire** (2026-11-17) : le groupement n'a pas de plafond (« dix dés ou plus »,
      p. 118) et ne tombe jamais sous un dé (p. 120) ; la Soif lue sur la fiche remplace
      autant de dés ordinaires (p. 205), sauf sur un jet de jauge — coché par le joueur, ou
      reconnu quand la Volonté ou l'Humanité est retenue au menu.
    */
    const jaugeRetenue = !!descripteur.vampire?.jauges?.some(j => deLaReserve.retenues.some(r => r.champ === j));
    const vampire = descripteur.vampire && reserve
        ? reserveDeVampire(reserveDeDepart, { ...choix.vampire, sansSoif: !!choix.vampire?.sansSoif || jaugeRetenue },
            lireLeChamp(valeursDeLaFiche, descripteur.vampire.soif).valeur ?? 0,
            // L'Affaiblissement (p. 126) : lu sur les marques de la fiche et la famille des traits retenus.
            affaiblissementDuGroupement(descripteur.vampire, deLaReserve.retenues.map(r => r.champ),
                champ => valeursDeLaFiche?.[champ]).des)
        : undefined;
    if (vampire?.desDeSoif) remarques.push(`Soif ${vampire.soif} : ${vampire.desDeSoif} dé${vampire.desDeSoif > 1 ? 's' : ''} de Soif sur ${vampire.total}.`);
    if (vampire?.sansSoif && vampire.soif > 0) remarques.push('Jet de jauge : aucun dé de Soif (p. 205).');
    if (vampire?.affaiblissement) remarques.push(`Affaibli : −${vampire.affaiblissement} dés (p. 126).`);

    /*
      **Shadowrun : Anarchy** (2026-10-31) : *« aucune circonstance ne peut faire changer ce
      nombre de dés »* (p. 64) — les circonstances déplacent la valeur du succès, et le risque
      se prend DANS la réserve. La RR se lit sur la ligne de la compétence retenue, sauf si
      le joueur la corrige.
    */
    const regleShadowrun = descripteur.shadowrun;
    const champDeLaCompetence = choix.champs.competence;
    const rrLue = regleShadowrun && champDeLaCompetence && regleShadowrun.rrDesCompetences?.[champDeLaCompetence]
        ? rrBornee(lireLeChamp(valeursDeLaFiche, regleShadowrun.rrDesCompetences[champDeLaCompetence]).valeur ?? 0) : undefined;
    const lu = (champ?: string) => (champ ? lireLeChamp(valeursDeLaFiche, champ).valeur ?? undefined : undefined);
    const suiviSR = regleShadowrun?.suivi ? lireSuiviShadowrun(valeursDeLaFiche) : undefined;
    const oppositionSR = regleShadowrun?.opposition ? choix.shadowrun?.opposition : undefined;
    const riggingSR = regleShadowrun?.rigging && choix.shadowrun?.rigging ? effetsRiggingShadowrun(choix.shadowrun.rigging) : undefined;
    const matriceSR = regleShadowrun?.matrice && choix.shadowrun?.matrice
        ? preparerMatriceShadowrun(lireMatriceShadowrun(regleShadowrun.matrice, valeursDeLaFiche), choix.shadowrun.matrice) : undefined;
    const shadowrun = regleShadowrun && reserve
        ? {
            ...reserveDeShadowrun(
                riggingSR?.autonome ? choix.shadowrun!.rigging!.vehicule.autopilote : reserveDeDepart,
                { ...choix.shadowrun, ...(riggingSR?.autonome ? { specialisation: false, blessureLegereRecente: false, magie: false, social: false } : {}), rr: riggingSR?.autonome ? 0 : choix.shadowrun?.rr ?? rrLue ?? 0 },
                { graves: riggingSR?.autonome ? 0 : lu(regleShadowrun.blessures?.graves), incapacitantes: lu(regleShadowrun.blessures?.incapacitantes), essence: lu(regleShadowrun.essence),
                    legereRecente: riggingSR?.autonome ? false : suiviSR?.legereRecente, drainMineur: suiviSR?.drainMineur, avantageMatrice: matriceSR?.avantage,
                    situationAdverse: oppositionSR?.role === 'second' ? Math.max(-1, Math.min(1, oppositionSR.situation)) : 0,
                    avantageRigging: riggingSR?.avantage, graveVehicule: (riggingSR?.graves ?? 0) > 0, legereVehicule: riggingSR?.legereRecente },
                !!regleShadowrun.risqueAlternatif,
            ),
            ...(rrLue !== undefined ? { rrDeLaCompetence: rrLue } : {}),
        }
        : undefined;
    if (shadowrun && !riggingSR?.autonome && (lu(regleShadowrun?.blessures?.incapacitantes) ?? 0) > 0) {
        avertissements.push('Blessure incapacitante : aucune action qui demande un test (p. 68).');
    }
    if (shadowrun?.annules) remarques.push(`Essence : ${shadowrun.annules} succès annulé${shadowrun.annules > 1 ? 's' : ''} sur ce test de magie (p. 60).`);
    if (shadowrun && riggingSR) {
        if (matriceSR) avertissements.push('Choisir une action de véhicule ou une action matricielle pour ce test.');
        if (riggingSR.refus) avertissements.push(riggingSR.refus);
        if (riggingSR.incapacite) avertissements.push('Véhicule incapacitant : aucune action liée au véhicule.');
        if (riggingSR.autonome && !choix.shadowrun!.rigging!.vehicule.debride) {
            shadowrun.risque = shadowrun.alternatif ? 0 : desDeRisqueConseilles(shadowrun.rr, 'faible', shadowrun.des);
            remarques.push('Autopilote non débridé : action précautionneuse imposée (p. 233).');
        }
    }
    if (shadowrun && !riggingSR?.autonome && regleShadowrun?.suivi && lu(regleShadowrun.essence) !== undefined && lu(regleShadowrun.essence)! <= 0)
        avertissements.push(suiviSR?.essenceMortConfirmee ? 'Mort par Essence confirmée : aucun test possible (p. 60).' : 'Essence 0 : confirmer la mort dans le suivi du personnage (p. 60).');
    if (shadowrun && matriceSR) {
        if (matriceSR.refus) avertissements.push(matriceSR.refus);
        if (shadowrun.alternatif && matriceSR.minimum > 0) avertissements.push('Surveillance DIEU et risque alternatif : arbitrage du meneur requis pour le minimum de dés de risque.');
        if (!shadowrun.alternatif) {
            if (matriceSR.minimum > shadowrun.des) avertissements.push(`Minimum de risque ${matriceSR.minimum} supérieur à la réserve ${shadowrun.des} : tentative impossible.`);
            shadowrun.risque = Math.min(shadowrun.des, Math.max(shadowrun.risque, matriceSR.minimum));
        }
    }

    // Les dés achetés ne franchissent pas le plafond du système : chez Dune,
    // cinq dés au total, quoi qu'on dépense.
    const demandes = degenesis ? degenesis.des : vampire ? vampire.total : shadowrun ? shadowrun.des + shadowrun.speciaux : reserveDeDepart + Math.max(0, choix.desSupplementaires ?? 0);
    const nombreDeDes = reserve?.sansPlafond ? demandes : Math.min(demandes, reserve?.max ?? 0);
    if (reserve && !reserve.sansPlafond && demandes > reserve.max) {
        avertissements.push(`Réserve plafonnée à ${reserve.max} dés.`);
    }

    // Le prix croît dé après dé : on additionne les échelons réellement
    // franchis, pas le nombre de dés fois un prix moyen.
    // Chez Degenesis, les dés en plus viennent des modificateurs et de l'Égo : aucun ne s'achète.
    // Chez Shadowrun non plus : la spécialisation et les dés spéciaux ne s'achètent pas.
    // Chez Vampire, les dés en plus viennent de la spécialité et du conteur (p. 118, 120).
    const desAchetes = degenesis || shadowrun || vampire ? 0 : nombreDeDes - reserveDeDepart;
    const echelons = reserve?.cout ?? [];
    const total = echelons.slice(0, Math.max(0, desAchetes)).reduce((s, c) => s + c, 0);

    /*
      **Les dés échelonnés : une composante, un dé, une taille lue sur la fiche.**

      Ils ne passent ni par `seuil` — qui additionne des nombres, et un attribut
      de Blade Runner vaut « B (D10) » — ni par `reserve`, qui lance des dés tous
      identiques. Les sections se résolvent exactement comme ailleurs : c'est la
      **valeur** qui se lit autrement, pas l'endroit où on la choisit.
    */
    const desEchelonnes: DeEchelonne[] = [];
    if (descripteur.desEchelonnes) {
        for (const composante of descripteur.desEchelonnes.composantes) {
            const champ = choix.champs[composante.id];
            if (!champ) {
                avertissements.push(`${composante.label} : aucun champ retenu.`);
                continue;
            }

            const brut = valeursDeLaFiche[champ];
            const faces = facesDuNiveau(brut, descripteur.desEchelonnes.echelle);
            if (faces === null) {
                avertissements.push(
                    brut === undefined || brut === null || brut === ''
                        ? `${composante.label} : « ${champ} » est absent de la fiche.`
                        : `${composante.label} : « ${champ} » vaut « ${String(brut)} », `
                          + "qui ne désigne aucun niveau connu (A, B, C ou D).",
                );
                continue;
            }

            desEchelonnes.push({ label: composante.label, champ, niveau: String(brut), faces });
        }
    }

    /*
      Le modificateur d'abord, les bornes ensuite — un ordre qui ne s'invente
      pas et ne se recopie donc pas : il vit dans `composerLaPoignee`, que
      Dice-OS emploie aussi depuis qu'il sait lancer des dés échelonnés sans
      fiche à lire.
    */
    const poignee = composerLaPoignee(desEchelonnes, choix.modificateurDeDes ?? 'aucun', {
        soutien: choix.soutien,
        plafondDesD12: descripteur.desEchelonnes?.plafondDesD12,
    });
    remarques.push(...poignee.remarques);

    /*
      Sans bornes déclarées, il n'y a rien à borner : la difficulté vaut ce que
      le meneur demande, et zéro à défaut. Un jeu qui compte les réussites sans
      seuil — Alien, où un seul six suffit — n'a pas à se voir imposer celui de
      Dune.
    */
    const bornes = descripteur.difficulte;
    const difficulteDemandee = choix.difficulte ?? bornes?.defaut ?? 0;
    const difficulte = bornes
        ? Math.min(bornes.max, Math.max(bornes.min, difficulteDemandee))
        : difficulteDemandee;
    if (bornes && difficulte !== difficulteDemandee) {
        avertissements.push(`Difficulté ramenée entre ${bornes.min} et ${bornes.max}.`);
    }

    /*
      **La spécialisation** : la valeur de la composante nommée par le pilote —
      la Fonction de Star Trek —, lue sur le champ que le joueur a retenu. Une
      composante pas encore choisie ne borne rien.
    */
    const champDeLaSpecialisation = descripteur.specialisation && choix.specialisation
        ? choix.champs[descripteur.specialisation.composante] : undefined;
    const critiqueDeLaSpecialisation = champDeLaSpecialisation
        ? Math.max(0, lireLeChamp(valeursDeLaFiche, champDeLaSpecialisation).valeur ?? 0)
        : 0;

    return {
        seuil,
        composantes,
        explicationDuSeuil,
        modificationDuSeuil,
        ...(garde ? { garde } : {}),
        ...(nephilim ? { nephilim } : {}),
        ...(runequest ? { runequest } : {}),
        ...(warhammer ? { warhammer } : {}),
        ...(degenesis ? { degenesis } : {}),
        ...(vampire ? { vampire } : {}),
        ...(shadowrun ? { shadowrun } : {}),
        ...(penombre ? { penombre } : {}),
        ...(traveller ? { traveller } : {}),
        echelle,
        /*
          Quand les dés sont échelonnés, c'est leur nombre qui fait foi : ils ne
          passent pas par la réserve, et `reserve.max` vaut zéro faute de réserve
          déclarée — un `Math.min` avec zéro aurait rendu « 0 dé » sur un jet
          parfaitement composé.
        */
        // Vampire : les dés ordinaires ; ceux de Soif sont la seconde poule, comptée à part (p. 205).
        nombreDeDes: descripteur.desEchelonnes ? poignee.des.length : vampire ? vampire.ordinaires : nombreDeDes,
        desEchelonnes: poignee.des,
        composantesDeLaReserve: deLaReserve.retenues,
        /*
          La seconde poule échappe au plafond de la première : chez Alien le
          stress s'ajoute par-dessus, et le borner effacerait la pression que le
          jeu met précisément là.
        */
        desSecondaires: vampire ? vampire.desDeSoif
            : descripteur.panique?.suites && estUnAndroide(descripteur.panique.suites, valeursDeLaFiche) ? 0
            : Math.max(0, (descripteur.reserve?.secondaire?.base ?? 0) + deLaSeconde.total),
        composantesDeLaSecondeReserve: deLaSeconde.retenues,
        desAchetes: Math.max(0, desAchetes),
        cout: { total, ressource: reserve?.ressource },
        /*
          Un jeu qui gradue ses tests dit combien de réussites il exige, jusqu'à
          zéro — la difficulté 0 de Dune est une tâche automatiquement réussie.
          Un jeu qui ne les gradue pas en demande une : c'est la définition d'un
          compte de réussites.

          **Sauf quand une cible est calculée, et le 2026-08-23 l'a montré sur
          l'écran de David.** `cible` et `difficulte` portent le même mot et
          n'ont aucun rapport : l'une déplace la colonne d'une table, l'autre
          compte des réussites à atteindre. Son pilote de Rêves de Dragons
          déclarait **les deux**, et le panneau affichait donc *deux réglages
          nommés « difficulté » côte à côte* — le piège qu'un commentaire de
          `PanneauDeJet` affirmait pourtant avoir défait. *Un commentaire qui
          déclare un piège fermé est plus dangereux que pas de commentaire : il
          dispense de vérifier.*

          Le compte de réussites n'a aucun sens sur un d100 comparé à un
          pourcentage — en exiger deux d'un seul dé condamnerait tous les jets.
          Quand la cible décide, on en demande **une**, et le contrôle du pilote
          réclame le retrait du champ inutile.
        */
        // Torg compare un total à un Niveau de Difficulté : il ne compte pas de réussites.
        // NOC compare aussi un niveau à la difficulté : sa difficulté n'est pas un compte de réussites.
        // Barbarians compare une somme à 9, COC un d20 + caractéristique à la difficulté : une réussite ou aucune.
        // Argyropée lit une somme sur des paliers fixes (p. 44) : de même.
        // Pénombre : la difficulté est un nombre de succès, éléments avantageux et effet magique compris (p. 30).
        // Traveller compare une somme au nombre cible (p. 61) : une réussite ou aucune.
        // Pendragon juge un seul d20 contre l'Attribut (p. 28) : de même. Warhammer, un seul d100 (p. 149).
        reussitesRequises: penombre ? penombre.difficulte : oppositionSR ? succesAdversesShadowrun(oppositionSR) : matriceSR?.seuil ?? (descripteur.cible || descripteur.tableDeBonus || descripteur.destin || descripteur.barbarians || descripteur.arkeos || descripteur.pendragon || descripteur.malefices || descripteur.traveller || descripteur.argyropee || descripteur.coc || regleWarhammer ? 1 : bornes ? difficulte : 1),
        /*
          Une poignée échelonnée n'a pas UNE taille. On rend celle du plus gros
          dé, pour que les écrans qui écrivent « 2d10 » disent quelque chose de
          vrai plutôt que « 2d0 » — le détail exact vit dans `desEchelonnes`,
          qui est le seul endroit où la poignée est décrite fidèlement.
        */
        faces: descripteur.desEchelonnes
            ? Math.max(0, ...poignee.des.map(d => d.faces))
            : reserve?.faces ?? 0,
        sens: descripteur.sens,
        // La spécialisation élargit le critique ; sans elle, le critique ordinaire.
        doubleSous: Math.max(choix.critiqueEtendu ?? 0, critiqueDeLaSpecialisation, descripteur.critique ?? 0),
        difficulte,
        avertissements,
        remarques,
    };
}

/**
 * Le jet a-t-il réussi ?
 *
 * Séparé du lancer parce que la difficulté est fixée par le meneur, souvent
 * après coup, et que le même jet peut donc changer de verdict sans être relancé.
 */
export function verdict(reussites: number, difficulte: number): {
    reussi: boolean;
    /** Réussites au-delà du nécessaire — l'Impulsion, chez Dune. */
    excedent: number;
} {
    return { reussi: reussites >= difficulte, excedent: Math.max(0, reussites - difficulte) };
}
