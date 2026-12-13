import { useJournalStore } from './useJournalStore';
import { relevePourLaSuite } from './compteRendu';
import type { SessionSnapshot } from './types';
import type { Acte, Scene } from '../../types/trame.types';
import { lireLaPaniqueAlien } from '../dice/systemes/paniqueAlien';
import { gmToast } from '../../stores/useToastStore';
import { jaugesDeLaCampagne } from '../clock/logic/horlogeDeLaCampagne';

/**
 * Clore le journal quand une séance se termine.
 *
 * **Le chaînon qui manquait, trouvé le 2026-08-17.** `stopJournal` n'était
 * appelé que depuis `setActiveCampaign` — donc **terminer une séance ne fermait
 * pas son journal**, et il restait ouvert jusqu'à ce qu'on change de campagne.
 * Pire : aucun appelant ne lui passait d'instantané, si bien que **toute la
 * branche `SessionSnapshot` de `stopJournal` n'avait jamais tourné**. Du code
 * écrit, testé par personne, et mort depuis toujours.
 *
 * *Un module que personne ne regarde tourner accumule des défauts qu'aucune
 * revue de code ne trouve* — David n'a jamais utilisé Journal-OS, et c'est
 * l'explication de fond de tout ce qu'on y trouve.
 *
 * **Les stores sont atteints par le global**, comme le fait déjà `useCombatStore` :
 * un import direct fermerait un cycle entre le journal et la séance. Et toute
 * absence est traitée comme un cas normal — *une séance ne doit pas échouer à se
 * terminer parce qu'un module n'a pas encore été monté.*
 */
export function cloturerLeJournalDeLaSeance(
    campaignId: string | null | undefined,
    seanceSortante?: SeanceSortante,
): void {
    try {
        const journal = useJournalStore.getState();
        const risques = magasinDeSeance()?.players?.flatMap(p => p.characters ?? [])
            .filter(c => c.campaignId === campaignId && lireLaPaniqueAlien(c.sheetData ?? {}).traumaEnAttente)
            .map(c => c.name) ?? [];
        if (risques.length) {
            gmToast(`Alien — bilan de fin de séance : test d’Empathie seul à résoudre pour ${risques.join(', ')} (Panique 13+). Le rappel reste sur leur fiche.`, 'warning');
        }
        // Rien à clore : la séance n'enregistrait pas.
        if (!journal.isRecording) return;

        journal.stopJournal(releverLEtatDeFin(campaignId, seanceSortante), releverLaSuite(campaignId));
    } catch (err) {
        console.error('[Journal] Clôture de séance impossible :', err);
    }
}

/** Ce que la table montre au moment où l'on s'arrête. */
function releverLEtatDeFin(
    campaignId: string | null | undefined,
    seanceSortante?: SeanceSortante,
): SessionSnapshot {
    const s = magasinDeSeance();
    /*
      **La séance sortante est donnée quand l'appelant la tient**, et c'est le
      seul cas fiable.

      Défaut trouvé le 2026-08-19 en relisant une vraie séance : le bouton
      « Terminer la séance » passe par `updateSession`, qui commet `status:
      'done'` dans son `set` puis planifie la clôture en `queueMicrotask`. La
      microtâche tourne donc **après** le commit, et cette recherche par
      `status === 'active'` ne trouvait plus rien. Les trois champs qui
      dépendent de la séance — les notes, les entités, la checklist — sortaient
      vides ; `presentPCs`, qui vient des joueurs, sortait rempli. C'est cette
      dissymétrie qui a désigné le coupable.

      `SessionManager.launchSession` appelle avant son `set` et lit donc une
      séance encore `active` : le repli reste juste pour lui. Mais *une clôture
      qui devine sa séance dépend de l'ordre d'écriture de son appelant* — on la
      lui fait dire.
    */
    const seance = seanceSortante
        ?? (s?.sessions ?? []).find(x => x.campaignId === campaignId && x.status === 'active');

    /*
      La santé n'est relevée que si le jeu en compte. Écrire un `0` là où le jeu
      n'a pas de jauge inventerait un mourant — c'est la règle du module de
      santé, et le compte rendu écrivait « undefined/undefined » avant elle.
    */
    const presentPCs = (s?.players ?? [])
        .flatMap(p => p.characters ?? [])
        .filter(c => c.campaignId === campaignId)
        .map(c => ({
            name: c.name,
            ...(typeof c.hp === 'number' ? { hp: c.hp } : {}),
            ...(typeof c.maxHp === 'number' ? { maxHp: c.maxHp } : {}),
            state: 'présent',
        }));

    const sessionEntities = (s?.entities ?? [])
        .filter(e => e.campaignId === campaignId && (seance?.sessionEntityIds ?? []).includes(e.id))
        .map(e => ({
            name: e.name,
            ...(typeof e.hp === 'number' ? { hp: e.hp } : {}),
            status: e.status ?? 'inconnu',
        }));

    const pendingChecklist = (seance?.checklist ?? [])
        .filter(item => !item.isCompleted)
        .map(item => item.text);

    /*
      **Le sens est capture avec le compte, pas devine a la relecture.** Une
      jauge peut avoir ete retournee ou supprimee depuis ; l'instantane doit
      porter ce qu'elle disait CE SOIR-LA. *C'est la meme regle que la duree
      jouee d'une scene : ce qui n'est pas releve au moment ne se retrouve pas.*
    */
    const clocks = jaugesDeLaSeance(campaignId)
        .map(c => ({
            name: c.name,
            filled: c.filledSegments,
            total: c.totalSegments,
            seVide: c.sens === 'epuisement',
        }));

    /*
      **Les notes prises pendant la séance, enfin ramassées.**

      `stopJournal` sait depuis toujours quoi faire de `snapshot.notes` : il en
      fait un événement `NOTE`, donc de nature `chronique`, donc **la seule
      matière écrite de la main du meneur qui parte au résumé**. Mais aucun
      appelant ne remplissait ce champ — `sessionNotes` restait sur la séance,
      lue par deux écrans et par personne d'autre.

      Le meneur qui note « Milo avoue avoir menti » pendant la partie écrivait
      donc la phrase la plus utile de la soirée à l'endroit exact où le résumé ne
      la lirait jamais. *Une branche prête à recevoir une donnée que personne ne
      lui passe ne se distingue pas d'une branche morte.*
    */
    const notes = seance?.sessionNotes?.trim();

    return {
        ...(notes ? { notes } : {}),
        presentPCs,
        sessionEntities,
        pendingChecklist,
        clocks,
    };
}

/** Ce qui reste devant, lu sur la trame. */
function releverLaSuite(campaignId: string | null | undefined) {
    const s = magasinDeSeance();
    if (!s) return undefined;
    return relevePourLaSuite(
        (s.actes ?? []) as Acte[],
        (s.scenes ?? []) as Scene[],
        s.clues ?? [],
        campaignId,
    );
}

/**
 * La séance qui s'arrête, telle que la clôture a besoin de la lire.
 *
 * Volontairement structurel et minimal : `GameSession` s'y conforme sans le
 * savoir, et le journal n'a pas à en importer le type — ce serait le cycle que
 * l'accès par le global existe pour éviter.
 */
export interface SeanceSortante {
    id: string;
    campaignId: string;
    status: string;
    sessionEntityIds?: string[];
    checklist?: { text: string; isCompleted: boolean }[];
    /** Ce que le meneur a écrit pendant la partie. */
    sessionNotes?: string;
}

function magasinDeSeance() {
    return (window as unknown as {
        useSessionOSStore?: { getState: () => {
            sessions?: SeanceSortante[];
            players?: { characters?: { name: string; campaignId?: string | null; hp?: number; maxHp?: number; sheetData?: Record<string, unknown> }[] }[];
            entities?: { id: string; name: string; campaignId: string; hp?: number; status?: string }[];
            clues?: { campaignId: string; title: string; isRevealed: boolean }[];
            actes?: Acte[];
            scenes?: Scene[];
        } };
    }).useSessionOSStore?.getState();
}

type JaugeRelevee = {
    name: string; filledSegments: number; totalSegments: number;
    sens?: 'remplissage' | 'epuisement';
};

function magasinDHorloges() {
    return (window as unknown as {
        useClockStore?: { getState: () => {
            tensions?: JaugeRelevee[];
            campagneDeLHorloge?: string | null;
            parCampagne?: Record<string, { tensions: JaugeRelevee[] }>;
        } };
    }).useClockStore?.getState();
}

/**
 * **Les jauges de la campagne de la séance**, où qu'elles soient (Clock-OS, § 350, T7) : une
 * clôture partie en différé, après qu'on a ouvert une autre campagne, ne relève pas les jauges de
 * l'horloge ouverte — elles ne sont plus les siennes.
 */
function jaugesDeLaSeance(campaignId: string | null | undefined): JaugeRelevee[] {
    const h = magasinDHorloges();
    if (!h) return [];
    if (!campaignId) return h.tensions ?? [];
    return jaugesDeLaCampagne({
        tensions: h.tensions ?? [],
        campagneDeLHorloge: h.campagneDeLHorloge ?? null,
        parCampagne: h.parCampagne ?? {},
    }, campaignId);
}
