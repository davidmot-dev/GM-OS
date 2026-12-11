import { useAIStore } from '../../stores/useAIStore';
import { useSessionOSStore } from '../session/useSessionOSStore';
import { modeleOllamaActuel } from './modeleActuel';
import { modeleDuMoment } from './modeleDuMoment';
import { useJournalStore } from '../journal/useJournalStore';
import { leRecitCureDuJournal } from '../journal/recitCure';
import {
  decrireLesScenesOuvertes, derniersFaitsRacontes, nommerLesScenesOuvertes,
  type SceneEnContexte,
} from '../journal/contexteDeLaTrame';
import { scenesDansLEtat } from '../session/logic/trame';
import { ragService } from './RAGService';
import { attenteAnnoncee, budgetDuMoment } from './budgetsDeTemps';
import { tenterLaDiffusionLocale } from './modeDeContexte';
import { genererViaCloudflare, octetsDeLImage } from './cloudflareImage';
import { inviteAvecLIdentite } from './identiteVisuelle';
import { identiteAAppliquer } from './identiteDeLaPartie';
import type { AIResponse, AIProvider, ProgressionDuFluxIA } from './types';
import type { IdentiteVisuelle } from '../../types/drivers';
import type { JournalEvent } from '../journal/types';
import { contexteEstVide, type ContexteDeCampagne } from '../journal/contexteDeCampagne';
import i18n from '../../i18n';
import { CONSIGNE_DE_JUGEMENT, doitJuger } from './lacunes/jugementDeTable';
import { atteinteDeLaRecherche, estUneLacune } from './lacunes/atteinteDeLaRecherche';
import { extraireLaRegle, laFicheRepondSeule } from './lacunes/ficheQuiRepond';
import { resoudreCorpus, cheminDesPersonas } from '../../../electron/corpusSysteme';
import { livreDeLIndexServi, type LivreDeLIndex } from '../forge/rules/livres';
import type { Penchant } from '../../../electron/ragSelection';
import { decrireLaSante } from '../combat/logic/SanteDuCombattant';
import { rangerLImageFabriquee, ErreurDeRangement } from './rangementDeLImage';

interface GeminiResponse {
  candidates?: {
    content?: {
      parts?: {
        text?: string;
        inlineData?: {
          data: string;
          mimeType: string;
        };
      }[];
    };
  }[];
}

interface ReponseCustom {
  choices?: { message?: { content?: string } }[];
  text?: string;
}

interface RequeteJsonGemini {
  contents: { parts: ({ text: string } | { inline_data: { mime_type: string; data: string } })[] }[];
  generationConfig: { response_mime_type: string; temperature: number };
  system_instruction?: { parts: { text: string }[] };
}

/** Une exception reçue du pont n'est pas nécessairement une instance Error. */
function messageDeLErreur(erreur: unknown, repli: () => string): string {
  const message = erreur && (typeof erreur === 'object' || typeof erreur === 'function') && 'message' in erreur
    ? erreur.message : undefined;
  return message ? String(message) : repli();
}

/**
 * Service central pour les interactions avec l'IA.
 * Gère plusieurs fournisseurs (Gemini, Anthropic, Ollama) et types de contenu (Texte, Image).
 */
/**
 * L'ordre des blocs d'une invite système — **le stable d'abord, le volatil
 * ensuite.**
 *
 * **Axe C.1 du plan du 2026-08-07, fait le 2026-08-21.** L'ordre était :
 *
 * ```
 * [persona — stable] → [CONTEXTE VIVANT — change à chaque tour]
 *                    → [RAG — stable et volumineux]
 * ```
 *
 * Or un modèle ne réutilise son cache que tant que **le début** de l'invite est
 * identique. Le bloc volatil — points de vie, round, tour — précédait le bloc
 * massif et stable : **dès qu'un PJ perdait un point de vie, tout le cache du
 * RAG était invalidé**, et le prefill des règles se repayait à chaque question
 * au lieu d'une fois par séance.
 *
 * C'est la cause la plus directe des temps de réponse signalés par David le
 * 2026-08-21 — *« les temps de réponse sont très longs »*.
 *
 * **Inverser ne change rien à ce que le modèle lit** : les deux blocs sont là,
 * nommés, dans la même invite. Cela change ce qu'il peut garder d'une question
 * à l'autre.
 *
 * `customContext` reste collé au RAG parce qu'il est de la même nature : un
 * contexte fourni par l'appelant, stable pour la durée de son geste.
 *
 * **Fonction pure et exportée pour une seule raison : que la règle se teste.**
 * Une inversion est invisible à la lecture d'un résultat — l'invite est correcte
 * dans les deux sens, seule sa réutilisabilité change. Un ordre qui se remet à
 * l'envers ne se plaindrait de rien.
 */
export function assemblerLeContexte(
    ragContext: string,
    customContext: string | undefined,
    liveContext: string,
): string {
    const stable = customContext ? `${customContext}

${ragContext}` : ragContext;
    return `--- CONTEXTE RAG (RÈGLES ET LORE) ---
${stable}

--- CONTEXTE VIVANT (SESSION ACTUELLE) ---
${liveContext}`;
}

/**
 * L'identité d'une requête au modèle — un nom unique, et ce qu'elle est.
 *
 * **Le libellé est ce qui compte.** Il ne sert pas au code, qui n'a besoin que
 * de l'identifiant pour annuler : il sert au meneur, à qui le panneau de
 * l'Oracle dira « Forge en cours depuis 3 min » plutôt que « une opération est
 * en cours ». Voir `useFileDAttente`.
 */
function identifierLaRequete(libelle?: string): { id: string; libelle: string } {
    return {
        id: `req-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        // Une attente mal nommée vaut mieux qu'une attente muette.
        libelle: libelle ?? 'Requête IA',
    };
}

/**
 * Ce que la recherche a conclu, tel que l'écran doit l'afficher — **sans rien
 * en recalculer.**
 *
 * Les trois champs voyagent ensemble parce qu'ils se lisent ensemble : un
 * jugement de table n'a de sens que si l'on a cherché, et il ne s'affiche que
 * si le livre est resté muet. *Séparés, ils ont déjà été oubliés un à un* — le
 * chemin de streaming n'en transmettait aucun, et l'écran ne montrait alors ni
 * sources, ni étiquette, ni renvoi.
 */
export interface VerdictDeRecherche {
  /**
   * A-t-on seulement cherché ? **Faux en mode allégé**, où le RAG n'est pas
   * appelé. *Une liste qu'on n'a pas remplie n'est pas une liste qui n'a rien
   * trouvé.*
   */
  aCherche: boolean;
  /** Ni le corpus ni le livre ne couvrent la question. */
  jugement: boolean;
  /** Ce que l'index du livre a trouvé — étage 2 de l'axe M. */
  leLivreEnParle: { titre: string; page: number }[];
  /**
   * **Le livre de ces pages** — § 327, T2 (06/12/2026) : la racine du jeu et la clé du livre, pour
   * que « Le livre en parle » ouvre le PDF à la page. Absent quand le livre n'a rien trouvé.
   */
  livreDeLIndex?: LivreDeLIndex;
  /**
   * **De quel côté le cortex a penché la recherche**, et il faut le dire.
   *
   * *Une même question qui donne deux réponses selon le cortex, sans cause
   * visible, est exactement la classe de défaut que cette semaine a payée cinq
   * fois.* Le meneur doit pouvoir relier une réponse inattendue au réglage qui
   * l'a produite — sinon il croira que le corpus a changé.
   *
   * Absent quand on n'a pas cherché : le mode allégé n'appelle pas le RAG, donc
   * il n'a rien penché.
   */
  penchant?: Penchant;
}

export class AIService {
  private static instance: AIService;

  /**
   * A-t-on cherché dans le corpus au dernier appel ?
   *
   * **Faux en mode allégé**, où le RAG n'est pas appelé. Retenu ici plutôt que
   * recalculé par l'écran : *deux écritures d'une même vérité finissent par en
   * dire deux*, et celle de l'écran annonçait un jugement de table sur des
   * questions qu'on n'avait jamais cherchées.
   */
  private aCherche = false;

  /**
   * Le verdict de la recherche, **décidé ici et nulle part ailleurs.**
   *
   * L'écran le recalculait de son côté — sans savoir si l'on avait cherché, ni
   * ce que le livre avait dit — et il annonçait donc « jugement de table » sur
   * des questions jamais cherchées. *Deux écritures d'une même vérité finissent
   * par en dire deux.*
   */
  private verdictCourant: VerdictDeRecherche = { aCherche: false, jugement: false, leLivreEnParle: [] };

  private constructor() {}

  /**
   * Récupère l'instance unique du AIService (Singleton).
   */
  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  /**
   * Génère une réponse textuelle en utilisant le fournisseur actif.
   * Intègre automatiquement le contexte RAG et les instructions du Persona (Gem).
   * @param prompt Question ou consigne de l'utilisateur.
   * @param customContext Contexte additionnel optionnel.
   * @param gemId Identifiant du Gem (Persona AI) à utiliser.
   * @param ragOptions Options de filtrage pour le moteur RAG.
   * @returns Objet AIResponse contenant le texte et les métadonnées de génération.
   */
  public async generateText(
    prompt: string,
    customContext?: string,
    gemId: string = 'sage',
    ragOptions: { systemOnly?: boolean; systemName?: string } = {},
    lite?: boolean,
    /**
     * Vrai quand l'appelant attend du JSON.
     *
     * **L'information existait et n'allait nulle part.** `generateJSON` ajoutait
     * une consigne au prompt et espérait ; Ollama, lui, sait *contraindre* sa
     * sortie (`format: 'json'`) — mais rien ne le lui disait. Une consigne
     * s'ignore, une grammaire non.
     */
    attendJson: boolean = false,
    /**
     * N'enrobe pas l'invite — ni persona, ni contexte de session, ni RAG.
     *
     * **Ce que cela corrige, trouvé le 2026-08-12 en lisant enfin ce qui
     * partait.** `prepareSystemPrompt` ajoute à *tout* appel les instructions
     * de la gemme Sage, résolues depuis le corpus de la **campagne active**,
     * plus les personnages et PNJ de la séance en cours. La Forge construisait
     * donc une invite de 7 500 caractères, soignée et close, qui arrivait à
     * 13 577 — et le modèle, sommé d'incarner le Sage d'une autre campagne
     * pendant qu'on lui demandait d'extraire des données, commentait son
     * travail : « 100% accurate extraction from the source: ». Sous grammaire
     * JSON, ce commentaire n'avait qu'un endroit où aller — **dans une
     * chaîne** —, d'où les guillemets échappés qu'on poursuivait depuis trois
     * correctifs.
     *
     * C'est le même défaut que le corpus hérité de la campagne, corrigé le
     * 2026-08-10 : *un contexte hérité d'ailleurs reste un choix que personne
     * n'a fait.*
     *
     * Explicite, et jamais déduit de `attendJson` : le générateur de butin
     * demande délibérément le contexte vivant.
     */
    sansPersona: boolean = false,
    /**
     * La **forme exacte** imposée au décodeur, quand on la connaît.
     *
     * `format: 'json'` ne garantit que la syntaxe, et le 2026-08-12 a montré
     * trois fois que c'est une garantie faible : `{"id\":\"agilite\"` est une
     * chaîne parfaitement légale, un commentaire logé dans une chaîne aussi.
     * Un schéma, lui, interdit la clé de trop et la prose **par construction**.
     */
    schema?: Record<string, unknown>,
    /**
     * Le plafond de génération, quand l'appelant sait qu'il demande gros.
     *
     * **Mesuré le 2026-08-17 sur la Forge de campagne.** Le défaut de 2048
     * tokens tenait pour 143 réponses sur 144 — et le groupe `lieux` a été coupé
     * à 8 091 caractères. Son commentaire d'origine visait l'autre forge : *« un
     * fragment de pilote fait quelques centaines de tokens »*. Une forge qui rend
     * des LISTES n'a pas le même appétit, et personne ne pouvait le dire :
     * la valeur n'était réglable nulle part.
     */
    plafondDeGeneration?: number,
    /**
     * Ce que le meneur reconnaîtra si cette requête occupe le modèle —
     * « Forge », « Oracle », « Cortex ». **Axe D.3 du plan du 2026-08-07.**
     *
     * Sous `OLLAMA_NUM_PARALLEL: 1`, une requête longue tient l'unique créneau
     * et toutes les autres font la queue derrière elle. Le panneau de l'Oracle
     * affiche ce libellé et propose d'abandonner : *« Forge en cours, l'Oracle
     * attendra » est actionnable ; un bouton grisé ne l'est pas.*
     *
     * Facultatif : un appel qui ne se nomme pas s'affiche quand même, sous un
     * libellé générique. Mieux vaut une attente mal nommée qu'une attente
     * muette — et **exiger le libellé de trente appelants en aurait fait
     * oublier vingt-neuf**, comme pour les émetteurs du journal.
     */
    libelle?: string,
    /**
     * Le moteur à employer **pour cet appel seulement** — axe J.
     *
     * *Arbitrage de David : « cloud accepté pour les Forges, choix explicite à
     * chaque lancement, jamais de bascule automatique. »*
     *
     * **Il court-circuite `activeProvider` sans le modifier.** Écrire dans le
     * magasin le temps d'un appel ferait basculer, pour la durée de la Forge,
     * l'Oracle et le Cortex avec elle — et laisserait le réglage global changé
     * si la Forge échoue en chemin. *Un réglage qu'une opération modifie de son
     * côté est un réglage que personne ne contrôle plus.*
     */
    provider?: AIProvider,
    /**
     * **Les pièces jointes — et le fil qui manquait.**
     *
     * `generateJSON` les acceptait depuis toujours et ne les passait qu'à
     * **Gemini**, qu'il sert lui-même. Tout ce qui repart par ici — Ollama en
     * tête — les perdait en chemin, faute d'un paramètre pour les porter.
     * *Une capacité déclarée que personne ne relaie n'est pas une capacité.*
     *
     * ⚠️ Un modèle sans capacité `vision` les **ignore en silence** : la garde
     * est chez l'appelant, voir `capaciteDuModele.ts`.
     */
    pieces?: { data: string; mimeType: string }[],
  ): Promise<AIResponse> {
    const activeProvider = provider ?? useAIStore.getState().activeProvider;
    /*
      **Le plafond suit le moment de jeu — axe D.4.**

      Il valait 45 minutes en dur, écrit deux fois dans ce fichier, pendant que
      le MCP en tenait 10 et que la génération d'image n'en avait aucun. Aucun
      des trois ne consultait le signal de séance, qui existe pourtant depuis
      toujours : *quarante-cinq minutes d'attente en préparation sont normales,
      en pleine partie elles sont absurdes.*
    */
    const budget = budgetDuMoment(useSessionOSStore.getState().sessions);
    const systemPrompt = sansPersona
      ? (customContext ?? '')
      : await this.prepareSystemPrompt(prompt, customContext, gemId, ragOptions, lite);

    console.groupCollapsed(`[AIService] Full Prompt Details (${prompt.length + systemPrompt.length} chars)`);
    console.log("--- SYSTEM PROMPT ---");
    console.log(systemPrompt);
    console.log("--- USER PROMPT ---");
    console.log(prompt);
    console.groupEnd();

    console.log(`[AIService] Sending ${activeProvider} request (${prompt.length + systemPrompt.length} chars)...`);

    /*
      **Le plafond ARRÊTE, il ne se contente plus d'abandonner l'attente.**

      Ce `Promise.race` rejetait la promesse pendant que la génération continuait
      chez Ollama, sur l'unique créneau : le plafond n'était donc pas un plafond,
      seulement une façon de cesser de regarder. `identifierLaRequete` et
      `ollamaAbort`, posés à l'axe D.1, permettent enfin de le rendre vrai.
    */
    const requete = identifierLaRequete(libelle);
    return Promise.race([
      this.executeRequest(activeProvider, prompt, systemPrompt, gemId, ragOptions, lite, attendJson, schema, plafondDeGeneration, libelle, requete, pieces),
      new Promise<AIResponse>((_, reject) =>
        setTimeout(() => {
          void window.appBridge?.ai?.ollamaAbort?.(requete.id);
          reject(new Error(
            `TIMEOUT : ${activeProvider} n'a pas répondu en ${attenteAnnoncee(budget)}. `
            + 'La requête a été abandonnée.',
          ));
        }, budget),
      ),
    ]);
  }

  private async executeRequest(
    activeProvider: AIProvider,
    prompt: string,
    systemPrompt: string,
    _gemId: string,
    _ragOptions: Parameters<AIService['generateText']>[3],
    _lite?: boolean,
    attendJson: boolean = false,
    schema?: Record<string, unknown>,
    plafondDeGeneration?: number,
    _libelle?: string,
    /** Identité déjà fabriquée par l'appelant, pour que le plafond puisse l'annuler. */
    requete?: { id: string; libelle: string },
    /** Voir `generateText` : ce qui n'arrivait qu'à Gemini. */
    pieces?: { data: string; mimeType: string }[],
  ): Promise<AIResponse> {
    const { configs } = useAIStore.getState();
    const config = configs[activeProvider];

    if (activeProvider !== 'ollama' && !useAIStore.getState().aUneCle(activeProvider) && activeProvider !== 'custom') {
      throw new Error(`API Key manquante pour le fournisseur ${activeProvider}`);
    }

    let retries = 0;
    const MAX_RETRIES = 2;

    while (retries <= MAX_RETRIES) {
      try {
        if (activeProvider === 'ollama' || activeProvider === 'ollama_cloud') {
          /* En séance, le modèle de séance s'il est déclaré (`modeleDuMoment.ts`)
             — **sauf pour une image** : elle part toujours au modèle principal,
             celui que la garde de vision (`capaciteDuModele.ts`) a vérifié. */
          const { model, num_ctx, consignes } = (pieces ?? []).length > 0
            ? modeleDuMoment(config, false)
            : modeleOllamaActuel(config);
          /* Les consignes de table du modèle de séance — en fin de message, là
             où un petit modèle les suit le mieux ; jamais sur une réponse JSON,
             qu'une limite de lignes couperait. */
          const consignesDeTable = consignes && !attendJson ? `\n\n[CONSIGNES DE TABLE]\n${consignes}` : '';
          const endpoint = config.endpoint;
          if (!window.appBridge?.ai?.ollamaChat) throw new Error("Bridge Ollama non disponible.");

          /*
            **Où se perd la contrainte JSON — vu depuis le seul endroit qu'on
            sache lire.**

            Le 2026-08-12, une réponse contenait du texte APRÈS son JSON, ce qui
            prouve que `format: 'json'` n'avait pas été appliqué. Trois processus
            relaient l'option, et le journal du processus principal n'arrive pas
            jusqu'aux DevTools : la question restait sans réponse.

            Deux renseignements dans une ligne, tous deux lisibles ici :
            ce que le renderer DEMANDE, et le nombre de paramètres que le pont
            accepte. Un pont resté à trois paramètres est un préchargement
            périmé — et il jetterait l'option sans un mot.
          */
          console.log(
            `[AIService] ollamaChat json=${attendJson} — le pont accepte ` +
            `${window.appBridge.ai.ollamaChat.length} paramètres (4 attendus).`,
          );
          
          // Note: The current ollamaChat bridge might not support API Keys yet.
          // If needed, we'll have to upgrade the bridge or use proxyRequest for OpenAI-compatible Ollama Cloud providers.
          /*
            **Les pièces jointes traversent enfin jusqu'à Ollama** (2026-09-15),
            et c'est ce qui rend la vision LOCALE possible : `gemma4:12b` et
            `gemma4:26b` déclarent tous deux la capacité `vision`.

            Elles arrivaient dans `generateJSON` depuis toujours et **s'y
            arrêtaient** : seul le chemin Gemini les servait, et rien ne les
            relayait plus bas. *Une capacité déclarée que personne ne relaie
            n'est pas une capacité.*

            Ollama les veut en base64 **nu**, sur le message lui-même. Un
            `data:image/png;base64,…` recopié tel quel est accepté par l'API et
            rend une description de rien — d'où le découpage.

            ⚠️ **Un modèle sans `vision` les ignore en silence et répond quand
            même.** La garde est avant l'appel, là où il reste un écran pour le
            dire : voir `capaciteDuModele.ts`.
          */
          const images = (pieces ?? [])
            .map(piece => (piece.data.includes('base64,')
              ? piece.data.split('base64,')[1]
              : piece.data))
            .filter(Boolean);

          const text = await window.appBridge.ai.ollamaChat(model, [
            {
              role: 'user',
              content: `${systemPrompt}\n\n--- TA MISSION ---\n${prompt}${consignesDeTable}`,
              ...(images.length > 0 ? { images } : {}),
            }
          ], endpoint, attendJson || plafondDeGeneration || num_ctx
            ? {
                ...(attendJson ? { json: true } : {}),
                ...(schema ? { schema } : {}),
                // Absent, le service garde son défaut : on ne fait pas payer
                // une nouveauté aux appelants qui n'ont rien demandé.
                ...(plafondDeGeneration ? { num_predict: plafondDeGeneration } : {}),
                ...(num_ctx ? { num_ctx } : {}),
              }
            : undefined,
            // Toute requête s'inscrit au registre, nommée : c'est ce qui permet
            // au panneau de dire ce qui occupe le modèle, et de l'abandonner.
            requete);

          return { text, metadata: { provider: activeProvider, model, endpoint } };
        }

        if (activeProvider === 'custom') {
          const model = config.modelId;
          const endpoint = config.endpoint; // ex: https://api.together.xyz/v1/chat/completions
          
          if (!endpoint) throw new Error("Endpoint manquant pour le fournisseur Custom.");
          if (!window.appBridge?.ai?.proxyRequest) throw new Error("Bridge AI non disponible.");

          /* La clé est posée par le processus principal — voir
             `electron/clesDesFournisseurs.ts`. Elle ne traverse plus le pont. */
          const bridgeResponse = await window.appBridge.ai.proxyRequest(endpoint, 'POST', {
            'Content-Type': 'application/json',
          }, {
            model,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: prompt }
            ]
          }, 'custom');

          if (!bridgeResponse.ok) {
            throw new Error(`Erreur API Custom (${bridgeResponse.status}): ${bridgeResponse.statusText}`);
          }

          const data = bridgeResponse.data as ReponseCustom;
          const text = data.choices?.[0]?.message?.content || data.text || JSON.stringify(data);
          return { text, metadata: { provider: 'custom', model } };
        }

        if (activeProvider === 'gemini') {
          const model = config.modelId || 'gemini-1.5-flash';
          
          const tryVersion = async (version: string) => {
            const url = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent`;
            if (!window.appBridge?.ai?.proxyRequest) throw new Error("Bridge AI non disponible.");

            return window.appBridge.ai.proxyRequest(url, 'POST', { 'Content-Type': 'application/json' }, {
              contents: [{ parts: [{ text: `${systemPrompt}\n\nUtilisateur: ${prompt}` }] }],
              generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
            }, 'gemini');
          };

          const initialVersion = model.startsWith('gemini-2') ? 'v1beta' : 'v1';
          let bridgeResponse = await tryVersion(initialVersion);
          
          if (bridgeResponse.status === 404 && initialVersion === 'v1') {
            bridgeResponse = await tryVersion('v1beta');
          }

          if (!bridgeResponse.ok) {
            const errorData = (bridgeResponse.data as { error?: { message?: string } }) || {};
            if (bridgeResponse.status === 429) {
              if (model !== 'gemini-2.0-flash-lite') {
                 const fallbackUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent`;
                 const fallbackRes = await window.appBridge?.ai?.proxyRequest?.(fallbackUrl, 'POST', { 'Content-Type': 'application/json' }, {
                   contents: [{ parts: [{ text: `${systemPrompt}\n\nUtilisateur: ${prompt}` }] }],
                   generationConfig: { temperature: 0.7, maxOutputTokens: 4096 }
                 }, 'gemini');
                 if (fallbackRes?.ok) {
                   const data = fallbackRes.data as GeminiResponse;
                   return { text: data.candidates?.[0]?.content?.parts?.[0]?.text || "Réponse fallback.", metadata: { provider: 'gemini', model: 'gemini-2.0-flash-lite' } };
                 }
              }
              throw new Error("Quota insuffisant chez Google.");
            }
            throw new Error(`Erreur API Gemini (${bridgeResponse.status}): ${errorData.error?.message || bridgeResponse.statusText}`);
          }

          const data = bridgeResponse.data as GeminiResponse;
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "Pas de réponse.";
          return { text, metadata: { provider: 'gemini', model } };
        }

        if (activeProvider === 'anthropic') {
          /* Présence seule : la valeur est au coffre, et c'est le processus
             principal qui la pose. Voir `electron/clesDesFournisseurs.ts`. */
          if (!useAIStore.getState().aUneCle('anthropic')) {
            throw new Error("Clé API Anthropic non configurée.");
          }
          const model = config.modelId || 'claude-3-5-sonnet-latest';
          const url = `https://api.anthropic.com/v1/messages`;
          
          if (!window.appBridge?.ai?.proxyRequest) throw new Error("Bridge AI non disponible.");

          /* `x-api-key` est posé par le processus principal, depuis le coffre. */
          const bridgeResponse = await window.appBridge.ai.proxyRequest(url, 'POST', {
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
          }, {
            model,
            max_tokens: 4096,
            messages: [
              { role: 'user', content: `${systemPrompt}\n\nUtilisateur: ${prompt}` }
            ]
          }, 'anthropic');

          if (!bridgeResponse.ok) {
            const errorData = (bridgeResponse.data as { error?: { message?: string } }) || {};
            throw new Error(`Erreur API Anthropic (${bridgeResponse.status}): ${errorData.error?.message || bridgeResponse.statusText}`);
          }

          const data = bridgeResponse.data as { content: { type: string; text: string }[] };
          const textElement = data.content?.find(c => c.type === 'text');
          const text = textElement?.text || "Pas de réponse.";
          return { text, metadata: { provider: 'anthropic', model } };
        }

        return {
          text: `[Simulation ${activeProvider}] Réponse simulée.`,
          metadata: { provider: activeProvider, model: config.modelId }
        };

      } catch (error: unknown) {
        const message = messageDeLErreur(error, () => String(error));
        if (message.includes('ERR_NETWORK_CHANGED') && retries < MAX_RETRIES) {
          retries++;
          console.warn(`[AIService] ERR_NETWORK_CHANGED détecté. Tentative ${retries}/${MAX_RETRIES}...`);
          await new Promise(r => setTimeout(r, 1000)); // Petit délai
          continue;
        }
        throw error;
      }
    }
    throw new Error("Échec de la requête AI après plusieurs tentatives.");
  }

  /**
   * Génère un résumé narratif d'une session à partir des événements du journal.
   *
   * **Ce résumé n'a jamais fonctionné hors Gemini, et il ne le disait pas.**
   * Signalé le 2026-08-08 (§ 1.2 du plan de trame narrative), corrigé le
   * 2026-08-17. Cette méthode réimplémentait son propre appel réseau, ne
   * traitait que Gemini, et terminait par
   * `return "Résumé non disponible pour ce fournisseur d'IA."` — **rendu comme
   * un succès**. `generateAISummary` l'enregistrait donc comme résumé, et
   * `syncToNotebook` l'aurait poussé dans le carnet comme source. David est sur
   * Ollama : il n'a jamais obtenu autre chose que cette phrase.
   *
   * `generateText`, trente lignes plus haut dans ce même fichier, parle à cinq
   * fournisseurs — ollama, ollama_cloud, custom, gemini, anthropic — avec
   * réessais et repli. *La capacité existait ; elle n'était pas branchée ici.*
   *
   * **`sansPersona`** : l'invite est close et se suffit. Sans lui,
   * `prepareSystemPrompt` y ajouterait les instructions du Sage de la campagne
   * active, ses personnages et son RAG — de quoi noyer un compte rendu déjà
   * long, et faire commenter au modèle un travail qu'on ne lui demandait pas.
   *
   * @param events Liste des événements chronologiques de la session.
   * @returns Le résumé narratif généré (Markdown).
   * @throws si le fournisseur n'est pas configuré ou si la génération échoue —
   *         *une panne doit ressembler à une panne.*
   */
  /**
   * @param noteFinale La note de conclusion du meneur, **passée par l'appelant**.
   *
   * Elle était lue ici sur `journals.find(j => j.id === activeJournalId)` —
   * c'est-à-dire sur le journal SÉLECTIONNÉ, quand les événements reçus en
   * paramètre viennent d'un journal désigné par son identifiant. Deux sources
   * pour un même compte rendu, qui ne coïncident que tant que l'écran les tient
   * alignées : résumer un journal autrement que par un clic dans la liste y
   * collait la note d'un autre. *Le service d'IA ne voit que du texte ; c'est au
   * journal de dire de quel journal il parle.*
   */
  /**
   * Le compte rendu narratif d'une séance.
   *
   * **`contexte` n'est pas décoratif.** Sans lui, l'invite ne disait ni le jeu,
   * ni la campagne, ni qui étaient les personnages : le modèle a intitulé une
   * séance d'Alien « Chroniques des Terres Oubliées » et l'a écrite en
   * heroic-fantasy. *Un modèle à qui l'on ne donne pas le cadre n'en fait pas
   * l'économie : il en invente un.*
   */
  public async summarizeSession(
    events: JournalEvent[],
    noteFinale?: string,
    contexte?: ContexteDeCampagne,
  ): Promise<string> {
    const { activeProvider } = useAIStore.getState();

    if (!useAIStore.getState().aUneCle(activeProvider) && activeProvider !== 'ollama') {
      throw new Error(`API Key manquante pour le fournisseur ${activeProvider}`);
    }

    // Sort events by timestamp
    const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp);

    // Filter and format events for the prompt
    const eventLog = sortedEvents
      .map(e => {
        const time = new Date(e.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
        return `[${time}] ${e.title}: ${e.content}`;
      })
      .join('\n');

    const note = noteFinale?.trim();

    /*
      **Le cadre passe avant le fil, et c'est délibéré.** Le modèle décide du ton
      et du titre dès ses premières lignes ; lui donner le jeu après les
      événements reviendrait à le corriger une fois qu'il a choisi. La consigne
      de ne rien inventer est explicite : sans elle, un modèle comble.
    */
    const cadre = contexte && !contexteEstVide(contexte)
      ? (i18n.language === 'fr'
        ? `CADRE DE LA PARTIE — respecte-le, n'invente ni univers ni ton :
${contexte.systeme ? `- Jeu : ${contexte.systeme}` : ''}
${contexte.campagne ? `- Campagne : ${contexte.campagne}` : ''}
${contexte.synopsis ? `- Pitch : ${contexte.synopsis}` : ''}
${contexte.personnages?.length ? `- Personnages joueurs : ${contexte.personnages.join(', ')}` : ''}
Emploie les noms ci-dessus tels quels. N'invente aucun titre d'univers.
`
        : `GAME SETTING — respect it, do not invent a universe or a tone:
${contexte.systeme ? `- Game: ${contexte.systeme}` : ''}
${contexte.campagne ? `- Campaign: ${contexte.campagne}` : ''}
${contexte.synopsis ? `- Pitch: ${contexte.synopsis}` : ''}
${contexte.personnages?.length ? `- Player characters: ${contexte.personnages.join(', ')}` : ''}
Use the names above verbatim. Do not invent a setting title.
`)
      : '';

    const summaryPrompt = i18n.language === 'fr'
      ? `En tant que Chroniqueur Expert, transforme ces logs de session de jeu de rôle en un résumé narratif captivant.
    Les événements sont chronologiques. Crée un récit fluide, avec des titres de sections, des moments forts et des développements d'intrigue.

    ${cadre}
    ${note ? `IMPORTANT - NOTE FINALE DU MJ :\n"${note}"\nPrends bien en compte ces notes pour conclure le résumé.` : ''}


    LOGS DE LA SESSION :
    ${eventLog}

    RÉSUMÉ FINAL :`
      : `As an Expert Chronicler, transform these role-playing session logs into a compelling narrative summary.
    Events are chronological. Create a fluid narrative with section titles, highlights, and plot developments.

    ${cadre}
    ${note ? `IMPORTANT - GM FINAL NOTE:\n"${note}"\nTake these notes into account to conclude the summary.` : ''}


    SESSION LOGS:
    ${eventLog}

    FINAL SUMMARY:`;

    try {
      const { text } = await this.generateText(
        summaryPrompt,
        undefined,
        'sage',
        {},
        false,
        false,
        /* sansPersona */ true,
      );

      /*
        Un modèle qui ne rend rien est une panne, pas un résumé vide. La rendre
        silencieusement écrirait une page blanche dans le journal sous le titre
        « Résumé IA » — exactement le mode de défaillance qu'on vient de retirer.
      */
      const resume = text?.trim();
      if (!resume) throw new Error("Le modèle n'a rien rendu pour le résumé de séance.");
      return resume;
    } catch (err) {
      console.error("[AIService] Summarization error:", err);
      throw err;
    }
  }

  /**
   * Génère une image à partir d'un prompt textuel.
   * Tente d'abord Ollama Local (Flux), puis Z-Image (HuggingFace), et enfin Gemini en fallback.
   * @param prompt Description visuelle détaillée.
   * @param aspectRatio Ratio d'aspect (ex: "1:1", "16:9"). Supporté par Z-Image.
   * @returns URL de l'image (Locale via bridge, Data URI ou Placeholder Dicebear).
   */
  public async generateImage(
    prompt: string,
    aspectRatio?: string,
    /** L'identité propre à cette image (portrait d'un personnage d'un autre jeu) ; absente, celle de la partie. */
    pour?: { identite: IdentiteVisuelle | null },
  ): Promise<string> {
    /*
      **L'identité visuelle de la partie s'ajoute ici, et seulement ici**
      (2026-10-17) : les cinq générateurs et la médiathèque passent tous par
      cette porte. La poser chez chacun aurait fait six copies d'une règle,
      et la septième, un jour, l'aurait oubliée.

      **L'appelant peut dire pour qui est l'image** (2026-12-11) : le portrait
      d'un personnage prend le style de son jeu, pas celui de la campagne
      ouverte. La suspension par la fenêtre d'invite reste respectée.
    */
    const identite = identiteAAppliquer(pour?.identite);
    prompt = inviteAvecLIdentite(prompt, identite);
    const { activeProvider, configs } = useAIStore.getState();
    const config = configs[activeProvider];

    try {
      /*
        **Jamais de diffusion locale en partie — axe F.4.**

        L'axe D.2 a posé un délai d'abandon de quatre-vingt-dix secondes sur la
        diffusion locale, et il fallait le poser. Mais en pleine partie, ces
        quatre-vingt-dix secondes sont **quatre-vingt-dix secondes d'attente
        avant même de commencer** : le repli distant, lui, répond en quelques
        secondes. Et pendant tout ce temps la diffusion occupe l'unique créneau
        de `NUM_PARALLEL: 1`, **donc l'Oracle et le Cortex avec elle.**

        *Un plafond empêche le blocage sans fin ; il ne rend pas l'attente
        acceptable.* En partie on va donc droit au distant, et on ne tente le
        local qu'en préparation, où personne n'attend.

        **La pause rouvre le local**, comme elle rouvre tout le reste : c'est
        exactement ce que l'axe G a rendu possible — `momentDeJeu` répond
        « préparation » dès que la séance est en pause.
      */
      const enPartie = !tenterLaDiffusionLocale(useSessionOSStore.getState().sessions);
      if (enPartie && activeProvider === 'ollama') {
        console.info(
          '[AI Service] Séance ouverte : la diffusion locale est court-circuitée,'
          + ' on demande directement le service distant.',
        );
      }

      // 0. TENTATIVE OLLAMA LOCAL FLUX (Si actif, et hors partie)
      if (activeProvider === 'ollama' && !enPartie) {
        try {
          /*
            **UN DÉLAI D'ABANDON, ET IL ARRÊTE VRAIMENT — axe D.2 du plan du
            2026-08-07, que celui-ci demande de traiter en premier.**

            Il n'existait AUCUN délai ici : ni dans `AIService.generateImage`,
            ni dans `OllamaService.generateImage`. Le plafond de 45 minutes ne
            couvre que `generateText`. Or si le fournisseur actif est Ollama,
            cette branche tente **d'abord une diffusion locale** — sur une
            machine mesurée à `size_vram: 0`, c'est-à-dire sur processeur.

            Un portrait demandé à table pouvait donc bloquer **indéfiniment,
            avant même d'atteindre les replis cloud qui répondraient en quelques
            secondes** — et il occupait l'unique créneau de `NUM_PARALLEL: 1`,
            donc l'Oracle et le Cortex avec lui.

            **Quatre-vingt-dix secondes.** Assez pour un iGPU qui a de la
            chance, trop peu pour une nuit de diffusion sur CPU. Et surtout : à
            l'échéance on ABANDONNE POUR DE BON — `ollamaAbort` coupe le `fetch`
            côté processus principal — puis **on tombe sur le cloud** au lieu
            d'échouer. *Dégrader plutôt qu'échouer*, comme le demande l'axe D.4.
          */
          const DELAI_IMAGE_LOCALE_MS = 90_000;
          const requete = {
            id: `image-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            libelle: "Génération d'image",
          };
          let model = config.modelId || 'flux';
          const endpoint = config.endpoint;
          // Force flux if a text model is used for image generation
          const isTextModel = model.includes('phi') || model.includes('gemma') || model.includes('mistral') || model.includes('llama');
          if (isTextModel) {
             console.log(`[AI Service] Modèle texte détecté (${model}), redirection vers Flux pour l'image...`);
             model = 'x/flux2-klein:latest'; 
          }

          console.log(`[AI Service] Envoi de la requête Ollama Image (Modèle: ${model}, Endpoint: ${endpoint})...`);
          if (!window.appBridge?.ai?.ollamaGenerateImage) throw new Error("Bridge Ollama Generate Image non disponible.");
          
          const base64Response = await Promise.race([
            window.appBridge.ai.ollamaGenerateImage(model, prompt, endpoint, requete),
            new Promise<never>((_, rejeter) => setTimeout(() => {
              // On coupe la requête AVANT de rejeter : sans cela la diffusion
              // continuerait sur le créneau unique, et le repli cloud
              // attendrait derrière elle.
              void window.appBridge?.ai?.ollamaAbort?.(requete.id);
              rejeter(new Error(
                `La génération locale a dépassé ${DELAI_IMAGE_LOCALE_MS / 1000} s et a été abandonnée. `
                + 'Bascule sur le service distant.',
              ));
            }, DELAI_IMAGE_LOCALE_MS)),
          ]);
          
          if (base64Response) {
             let base64Data = base64Response;
             // Si Ollama encapsule le base64 dans du markdown (ex: ![image](data:image/png;base64,iVBOR...))
             const markdownMatch = base64Response.match(/data:image\/[^;]+;base64,([a-zA-Z0-9+/=]+)/);
             if (markdownMatch) {
                 base64Data = markdownMatch[1];
             }
             
             // Decodage base64 robuste
             const binaryString = atob(base64Data);
             const uint8Array = new Uint8Array(binaryString.length);
             for (let i = 0; i < binaryString.length; i++) {
                 uint8Array[i] = binaryString.charCodeAt(i);
             }

             if (uint8Array.byteLength > 1000) {
                 return rangerLImageFabriquee({
                     octets: uint8Array,
                     nomDeFichier: `ollama_flux_${Date.now()}.png`,
                     mimeType: 'image/png',
                     etiquettes: ['AI Generated', 'Local Flux'],
                 });
             }
          }
        } catch (ollamaErr) {
             console.error("[AI Service] Ollama image generation failed, checking fallbacks...", ollamaErr);
        }
      }

      /*
        1. CLOUDFLARE WORKERS AI

        **Pourquoi il passe avant le Space HuggingFace.** Le recours « gratuit »
        d'avant était `mrfakename-z-image-turbo.hf.space` — le Space **public
        d'un tiers**, appelé en anonyme depuis le renderer. File d'attente, mise
        en veille, renommage, suppression : rien n'était sous notre contrôle, et
        c'est exactement pourquoi la génération d'image ne marchait plus.
        *Un service qu'on a contractualisé passe avant un service qu'on
        emprunte.*

        Workers AI offre 10 000 Neurons par jour, remis à zéro à 00:00 UTC —
        de l'ordre de deux mille images en 512×512 avec FLUX.1 schnell.

        **L'appel passe par le proxy du process principal**, comme celui de
        Gemini : le jeton ne traverse jamais le renderer, et il n'y a pas de
        question de CORS. C'était l'autre défaut du chemin HuggingFace, seul
        appel réseau à partir directement de la fenêtre.

        La réponse est du JSON portant l'image en base64 — la même forme que
        Gemini rend, donc la même écriture en aval.
      */
      const image = useAIStore.getState().image;
      if (image.accountId && useAIStore.getState().aUneCle('image')) {
        try {
          // L'appel vit dans `cloudflareImage.ts`, partagé avec le bouton
          // « Tester » des réglages : un test qui emprunterait un autre chemin
          // ne testerait pas ce qui tourne en séance.
          // FLUX.2 reçoit aussi les images d'exemple de l'identité (2026-10-17).
          const base64 = await genererViaCloudflare(prompt, image, { references: identite?.references, format: aspectRatio });
          const octets = octetsDeLImage(base64);

          if (octets.byteLength > 1000) {
            return rangerLImageFabriquee({
              octets,
              nomDeFichier: `cloudflare_${Date.now()}.jpg`,
              mimeType: 'image/jpeg',
              etiquettes: ['AI Generated', 'Cloudflare'],
            });
          }
          throw new Error('image trop petite pour être vraie');
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          console.warn(`[AI Service] Cloudflare Workers AI en échec (${message}). Passage au recours suivant...`);
        }
      }

      // 2. TENTATIVE Z-IMAGE (HuggingFace Space via Gradio)
      try {
        console.log(`[AI Service] Tentative de génération via Z-Image (HuggingFace Space)...`);
        const { Client } = await import('@gradio/client');
        
        // Utilisation du token fourni par l'environnement
        const hfToken: string = import.meta.env.VITE_HF_TOKEN || '';
        
        const client = await Client.connect('https://mrfakename-z-image-turbo.hf.space', {
          // 09/10/2026 : le SDK 2.1 lit « token », l'ancien hf_token était ignoré.
          token: hfToken as NonNullable<Parameters<typeof Client.connect>[1]>['token'],
        });
        
        // Paramètres Z-Image : prompt, height, width, num_inference_steps, seed, randomize_seed
        const isLandscape = aspectRatio === '16:9';
        const result = await client.predict('/generate_image', { 
            prompt: prompt,
            height: isLandscape ? 768 : 1024,
            width: isLandscape ? 1344 : 1024,
            num_inference_steps: 4, // Rapide
            seed: 42,
            randomize_seed: true
        });

        const resultData = result.data as { url: string }[];
        const imageUrl = resultData[0]?.url;

        if (imageUrl) {
          console.log(`[AI Service] Z-Image générée : ${imageUrl}. Téléchargement...`);
          const imgResponse = await fetch(imageUrl);
          if (imgResponse.ok) {
            const arrayBuffer = await imgResponse.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);
            
            if (uint8Array.byteLength > 1000) {
              const mimeType = imgResponse.headers.get('content-type') || 'image/png';
              const extension = mimeType.split('/')[1] || 'png';
              return rangerLImageFabriquee({
                octets: uint8Array,
                nomDeFichier: `zimage_gen_${Date.now()}.${extension}`,
                mimeType,
                etiquettes: ['AI Generated', 'NPC Portrait'],
              });
            }
          }
        }
        console.log(`[AI Service] Z-Image n'a pas retourné d'URL fluide. Passage à Gemini...`);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.warn(`[AI Service] Z-Image (HF Space) indisponible ou en échec (${message}). Passage à Gemini...`);
      }

      // 2. FALLBACK GEMINI 2.5 FLASH IMAGE
      /* Présence seule : le jeton vit au coffre, posé par le processus principal. */
      if (!useAIStore.getState().aUneCle('gemini')) {
        throw new Error("Clé API Gemini manquante pour fallback.");
      }

      console.log(`[AI Service] Generating image with Gemini 2.5 Flash...`);
      
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent`;
      
      const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { response_modalities: ["IMAGE"] }
      };


      console.log(`[AI Service] Proxying Gemini Image request...`);
      const bridgeResponse = await window.appBridge?.ai?.proxyRequest?.(url, 'POST', { 'Content-Type': 'application/json' }, payload, 'gemini');

      if (!bridgeResponse?.ok) {
        const errorMsg = (bridgeResponse?.data as { error?: { message?: string } })?.error?.message || bridgeResponse?.statusText || 'Inconnue';
        throw new Error(`Erreur Proxy Gemini Image: ${errorMsg}`);
      }

      const data = bridgeResponse.data as GeminiResponse;
      const imagePart = data.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
      
      if (!imagePart || !imagePart.inlineData?.data) {
        throw new Error("Aucune image générée dans la réponse Gemini.");
      }

      const { data: base64Data, mimeType } = imagePart.inlineData;
      console.log(`[AI Service] Image received via proxy: ${mimeType}, size: ${base64Data.length} chars`);

      // Decodage base64 robuste
      const binaryString = atob(base64Data);
      const uint8Array = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        uint8Array[i] = binaryString.charCodeAt(i);
      }
      
      console.log(`[AI Service] Decoded buffer size: ${uint8Array.byteLength} bytes`);

      const extension = mimeType?.split('/')[1] || 'png';

      if (uint8Array.byteLength > 1000) {
        return rangerLImageFabriquee({
          octets: uint8Array,
          nomDeFichier: `ai_gen_${Date.now()}.${extension}`,
          mimeType: mimeType || 'image/png',
          etiquettes: ['AI Generated', 'NPC Portrait'],
        });
      }

      throw new Error('image trop petite pour être vraie');

    } catch (error: unknown) {
      /*
        ⛔ **Un échec de RANGEMENT ne doit pas devenir un avatar-robot.**

        Ce `catch` dégrade vers un placeholder Dicebear quand le fournisseur n'a
        rien rendu, et c'est bien : *dégrader plutôt qu'échouer.* Mais une image
        fabriquée qu'on n'a pas su ranger est du travail perdu — la masquer
        derrière un robot la cacherait exactement comme la data URI la cachait
        avant. On la laisse remonter : les quatre appelants disent la raison au
        meneur depuis la revue du 2026-09-16.
      */
      if (error instanceof ErreurDeRangement) throw error;

      const message = error instanceof Error ? error.message : String(error);
      console.error("[AI Service] Gemini Image Proxy Error:", message);
      return `https://api.dicebear.com/9.x/bottts/svg?seed=${Date.now()}`;
    }
  }

  /**
   * Génère un template structuré de fiche de personnage (JSON) à partir d'un système.
   * @param systemQuery Nom ou description du système de jeu.
   * @returns Le template de fiche partiel.
   */
  public async generateStructuredTemplate(systemQuery: string): Promise<Partial<import('../../data/defaultSheetTemplates').SheetTemplate>> {
    /* `configs` n'est plus lu ici : la clé vient du coffre, côté processus
       principal. Seul le fournisseur actif décide encore du chemin. */
    const { activeProvider } = useAIStore.getState();

    const systemPrompt = `Tu es un expert en JdR. Crée un template JSON pour le système : ${systemQuery}`;
    
    if (activeProvider === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`;
      
      const bridgeResponse = await window.appBridge?.ai?.proxyRequest?.(url, 'POST', { 'Content-Type': 'application/json' }, {
        contents: [{ parts: [{ text: systemPrompt }] }],
        generationConfig: { response_mime_type: "application/json" }
      }, 'gemini');

      if (bridgeResponse?.ok) {
        const data = bridgeResponse.data as GeminiResponse;
        return JSON.parse(data.candidates?.[0]?.content?.parts?.[0]?.text || "{}");
      }
    }
    return {};
  }

  /**
   * Liste les modèles disponibles pour le fournisseur actif.
   *
   * ⚠️ **Ne prend plus la clé en paramètre.** Elle ne servait qu'à savoir s'il y
   * en avait une — la requête, elle, part sans clé, que le processus principal
   * pose depuis le coffre. Un paramètre qui n'est qu'un drapeau déguisé invite
   * à le remplir avec la vraie valeur.
   */
  public async listModels(): Promise<string[]> {
    const { activeProvider, configs } = useAIStore.getState();
    const config = configs[activeProvider];

    if (activeProvider === 'ollama') {
      if (window.appBridge?.ai?.ollamaListModels) {
        return await window.appBridge.ai.ollamaListModels(config.endpoint);
      }
      return [];
    }

    if (activeProvider === 'gemini' && useAIStore.getState().aUneCle('gemini')) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models`;
      const response = await window.appBridge?.ai?.proxyRequest?.(url, 'GET', {}, {}, 'gemini') as { ok: boolean; data: { models?: { name: string }[] } };
      if (response?.ok) {
        const data = response.data;
        return (data.models || []).map((m) => m.name.replace('models/', ''));
      }
    }
    return [];
  }

  /**
   * Enrichit les attributs d'un PNJ ou lieu de manière narrative.
   * @param fields Champs originaux (clé: valeur).
   * @param category Catégorie (Personnage, Lieu, etc.).
   * @param universe Univers ou Lore parent.
   * @returns Champs enrichis narratifs.
   */
  public async enrichNPCEntity(fields: Record<string, string>, category: string, universe: string): Promise<Record<string, string>> {
     const fieldsPrompt = Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join('\n');
     const prompt = i18n.language === 'fr'
       ? `Voici les attributs d'un(e) [${category}] dans l'univers [${universe}]. 
     TACHE : Améliore ces descriptions pour les rendre immersives, narratives et riches en détails.
     RÈGLES :
     1. Garde EXACTEMENT les mêmes noms de clés (labels).
     2. Réponds UNIQUEMENT avec un objet JSON valide contenant les clés originales et les nouvelles valeurs enrichies en français.
     3. Ne déforme pas l'essence de l'attribut original mais rend-le "vivant".
     
     ATTRIBUTS BRUTS :
     ${fieldsPrompt}`
       : `Here are the attributes of a [${category}] in the [${universe}] universe.
     TASK: Improve these descriptions to make them immersive, narrative, and rich in detail.
     RULES:
     1. Keep EXACTLY the same key names (labels).
     2. Answer ONLY with a valid JSON object containing the original keys and the new enriched values in English.
     3. Do not distort the essence of the original attribute but make it "alive".
     
     RAW ATTRIBUTES:
     ${fieldsPrompt}`;

     try {
       const response = await this.generateText(prompt, "Tu es un assistant de création narrative expert. Réponds exclusivement en JSON pur.");
       // Extraction du JSON au cas où l'IA ajoute du texte avant/après
       const jsonMatch = response.text.match(/\{[\s\S]*\}/);
       if (jsonMatch) {
         return JSON.parse(jsonMatch[0]);
       }
       return fields;
     } catch (err) {
       console.error("[AIService] Enrichment failed:", err);
       return fields;
     }
  }

  /**
   * Suggère un prompt visuel détaillé destiné aux générateurs d'images.
   * @param name Nom de l'entité.
   * @param fields Attributs descriptifs.
   * @param category Catégorie (Personnage, Lieu).
   * @param universe Univers de référence.
   * @returns Prompt en anglais pour IA génératrice d'image.
   */
  public async suggestNPCImagePrompt(name: string, fields: Record<string, string>, category: string, universe: string): Promise<string> {
    const fieldsText = Object.values(fields).join(', ');
    const prompt = `Basé sur ce personnage/lieu nommé "${name}" (${category}) dans l'univers "${universe}" :
    Description : ${fieldsText}
    
    TACHE : Génère un prompt visuel détaillé en ANGLAIS pour un moteur de génération d'images IA (type Flux/Stable Diffusion).
    RÈGLES :
    1. Sois très précis sur le style (digital art, cinematic lighting, etc.).
    2. Décris l'apparence, les vêtements, l'ambiance et l'arrière-plan.
    3. Réponds UNIQUEMENT avec le prompt final en anglais.
    
    PROMPT VISUEL :`;

    try {
      const response = await this.generateText(prompt, "Tu es un expert en prompting d'images pour IA. Réponds uniquement avec le prompt en anglais.");
      return response.text.trim();
    } catch (err) {
      console.error("[AIService] Prompt suggestion failed:", err);
      return "";
    }
  }

  /**
   * Génère une réponse textuelle en streaming (Ollama focus).
   */
  public async generateTextStream(
    prompt: string,
    onToken: (token: string) => void,
    onStatusUpdate?: (status: ProgressionDuFluxIA) => void,
    gemId: string = 'sage',
    ragOptions: { systemOnly?: boolean; systemName?: string } = {},
    /**
     * Les fiches qui ont fourni le contexte, dès qu'elles sont connues.
     *
     * **Elles arrivent AVANT la réponse**, pas après : le meneur voit d'où on
     * tire pendant que ça s'écrit. Et elles portent leur état de relecture —
     * *l'Oracle citait une fiche jamais relue exactement comme une fiche
     * vérifiée.*
     */
    onSources?: (
      sources: { path: string; relu?: boolean; aRegenerer?: boolean; provenance: string; sujet?: string }[] | undefined,
      /**
       * La fiche qui a répondu **seule**, sans qu'aucun modèle soit invoqué.
       *
       * Portée par le même canal que les sources, et non recalculée par l'écran :
       * *deux endroits qui décident de la même chose finissent par en décider
       * autrement*, et l'écran annoncerait alors « aucun modèle invoqué » sur une
       * réponse que le modèle a écrite.
       */
      ficheDirecte: string | undefined,
      /**
       * Ce que la recherche a conclu — **et il n'est pas optionnel.**
       *
       * Il l'était, sous la forme d'un `aCherche?: boolean`, et **le chemin de
       * streaming l'oubliait** : `onSources?.(sources)` tout court, sur les trois
       * points d'émission. L'écran, qui refuse d'afficher quoi que ce soit sans
       * savoir si l'on a cherché, ne montrait alors ni sources, ni étiquette, ni
       * renvoi au livre — sur le chemin le plus emprunté de l'application.
       *
       * *Un paramètre facultatif qu'on doit passer partout est un paramètre
       * qu'on oubliera quelque part.* Le rendre obligatoire confie le rappel au
       * compilateur.
       */
      verdict: VerdictDeRecherche,
    ) => void,
  ): Promise<void> {
    const { activeProvider, configs, streamEnabled } = useAIStore.getState();
    const config = configs[activeProvider];

    if (!streamEnabled || activeProvider !== 'ollama') {
       onStatusUpdate?.("Mode bloquant actif...");
       const resp = await this.generateText(prompt, undefined, gemId, ragOptions);
       onSources?.(ragService.dernieresSources, undefined, this.verdictCourant);
       onToken(resp.text);
       return;
    }

    onStatusUpdate?.("Analyses tactiques & grimoires...");
    const systemPrompt = await this.prepareSystemPrompt(prompt, undefined, gemId, ragOptions);

    /*
      **Quand une fiche EST la réponse, on n'invoque personne — étage 1 de
      l'axe M.**

      *« La valeur de l'étage 1 n'est pas la milliseconde, c'est la
      TRAÇABILITÉ. »* Une fiche a été forgée depuis un livre, relue, et elle
      porte ses sources : la faire paraphraser par un modèle n'ajoute rien —
      **et ajoute une occasion de se tromper**, sur le seul chemin où l'on tenait
      enfin une réponse dont on connaît l'origine.

      Le rapprochement est strict, et il doit l'être : répondre avec la MAUVAISE
      fiche donnerait une règle exacte, tirée d'une source vérifiée, qui ne
      répond pas à la question — plus grave qu'une paraphrase maladroite.
    */
    const fiche = (ragService.dernieresSources ?? [])
        .find(s => s.provenance === 'fiche' && laFicheRepondSeule(s.sujet, prompt));

    /*
      **Dire pourquoi l'etage 1 n'a pas joue, a chaque question.**

      Les deux etiquettes de l'axe M sont volontairement RARES : « Tire de la
      fiche » ne parait que si une fiche recouvre la question a elle seule, et
      « Jugement de table » que si la recherche n'a RIEN atteint. Leur absence
      est donc le cas NORMAL — et elle se lit exactement comme une panne.

      Cinq causes distinctes produisent le meme ecran vide : le mode allege qui
      ne cherche pas, un corpus mal resolu, aucune fiche retenue, une fiche
      retenue dont le sujet ne recouvre pas la question, une fiche illisible.
      *Sans cette ligne, il faut un aller-retour par question pour les
      distinguer* — on en a use quatre ce soir.
    */
    const sourcesVues = ragService.dernieresSources;
    const fichesVues = (sourcesVues ?? []).filter(s => s.provenance === 'fiche');
    console.info(
        `[Oracle] ${this.aCherche ? 'recherche faite' : 'MODE ALLÉGÉ — aucune recherche'} :`
        + ` ${sourcesVues?.length ?? '?'} source(s), dont ${fichesVues.length} fiche(s).`
        + (fiche
            ? ` Étage 1 : « ${fiche.sujet} » répond seule — aucun modèle ne sera invoqué.`
            : fichesVues.length
                ? ` Étage 1 écarté : aucun sujet ne recouvre la question —`
                  + ` ${fichesVues.map(f => f.sujet ?? f.path).join(' / ')}.`
                : ' Étage 1 écarté : aucune fiche retenue.'),
    );

    if (fiche) {
        const contenu = await window.appBridge?.ai?.readDoc?.(fiche.path).catch(() => null);
        if (contenu) {
            onSources?.(ragService.dernieresSources, fiche.path, this.verdictCourant);
            onStatusUpdate?.('');
            onToken(extraireLaRegle(contenu));
            return;
        }
        // Fiche illisible : on retombe sur le modèle plutôt que de se taire.
        // *Un chemin rapide qui échoue doit rendre la main, pas la réponse.*
    }

    /*
      **Relevées juste après l'assemblage, jamais plus tard.** Le service ne
      garde que les fiches du DERNIER appel : deux questions concurrentes se
      marcheraient dessus, et c'est pourquoi seul le chemin qui les a demandées
      s'en sert — ici, une ligne après.
    */
    onSources?.(ragService.dernieresSources, undefined, this.verdictCourant);

    onStatusUpdate?.("Réception de la vision...");
    
    if (activeProvider === 'ollama') {
      const { model, num_ctx, consignes } = modeleOllamaActuel(config);
      const endpoint = config.endpoint;
      if (!window.appBridge?.ai?.ollamaChatStream) throw new Error("Bridge Ollama Stream non disponible.");
      
      const unsubscribe = window.appBridge.ai.onStreamToken((token) => {
        onToken(token);
      });

      try {
        /*
          **Une borne de génération, enfin.** Ce chemin partait sans aucune
          option : ni fenêtre de contexte, ni plafond de sortie. Le commentaire
          d'`OllamaService` chiffre ce que ça coûte — *« à 7,7 tok/s de
          décodage, un emballement se paie en dizaines de minutes »*.

          1 024 plutôt que les 2 048 du défaut : une réponse d'Oracle est une
          réponse de table, deux à trois paragraphes. Le plan le dit — *« le
          prévisible vaut mieux que le rapide »* — et une borne basse rend
          l'attente bornée, ce qu'aucune animation ne fait.
        */
        await window.appBridge.ai.ollamaChatStream(model, [
          { role: 'system', content: systemPrompt },
          // Les consignes de table du modèle de séance, en fin de message — voir `modeleDuMoment.ts`.
          { role: 'user', content: consignes ? `${prompt}\n\n[CONSIGNES DE TABLE]\n${consignes}` : prompt }
        ], endpoint, { num_predict: 1024, ...(num_ctx ? { num_ctx } : {}) }, identifierLaRequete("Oracle"));
      } finally {
        unsubscribe();
      }
    }
  }

  /**
   * Prépare le prompt système complet en fonction du contexte.
   */
  public async prepareSystemPrompt(
    prompt: string,
    customContext?: string,
    gemId: string = 'sage',
    ragOptions: { systemOnly?: boolean; systemName?: string; limit?: number } = {},
    lite?: boolean
  ): Promise<string> {
    const aiStore = useAIStore.getState();
    const isLite = lite !== undefined ? lite : aiStore.liteContext;

    // La question sert à trier le corpus par sujet. Elle arrivait déjà jusqu'ici
    // sous le nom `_prompt` et n'allait pas plus loin : le moteur ne pouvait
    // sélectionner que par système, jamais par ce qui était demandé.
    /*
      **Le cortex se résout AVANT la recherche, parce que c'est lui qui la
      penche.** Il était résolu cent lignes plus bas, pour sa seule persona ; le
      remonter évite d'en chercher un second ici — *deux lectures de la même
      vérité finissent par en dire deux*, et c'est le motif de la semaine.

      Idée de David, 2026-08-23 : le Sage privilégie les règles, le Scribe la
      campagne. `campagne` monte les notes de la campagne à PARITÉ avec les
      fiches et laisse la pertinence trancher ; il ne les fait pas passer devant.
    */
    const gemStore = (await import('../../stores/useGemStore')).useGemStore.getState();
    const gem = gemStore.gems.find(g => g.id === gemId) || gemStore.gems[0];

    const ragContext = isLite
      ? (ragOptions.systemOnly ? await ragService.getRelevantContext({ ...ragOptions, limit: 1 }) : "")
      : await ragService.getRelevantContext({
          ...ragOptions, query: prompt,
          ...(gem?.penchant ? { penchant: gem.penchant } : {}),
        });

    const liveContext = this.getLiveSessionContext(isLite);

    /*
      **Aucune source ? On juge, et on le dit — étage 3 de l'axe M.**

      C'est le seul moment où l'on sait que la recherche n'a rien atteint : après
      le RAG, avant que le modèle ne parte. Sans cette consigne, il répondait de
      lui-même, longuement, et parfois en citant une page qu'il inventait — *une
      recherche qui n'atteint rien produit tout de même une réponse confiante.*

      La consigne ne s'ajoute que sur le chemin complet : en mode allégé, le
      Cortex ne pose pas de question de règle.
    */
    /*
      **On ne juge que si l'on SAIT qu'il n'y avait rien.** Une liste absente
      n'est pas une liste vide : elle veut dire qu'on ne sait pas. Traiter les
      deux pareil apposerait l'étiquette sur des réponses parfaitement sourcées,
      et *l'étiquette doit rester rare pour rester lue.*
    */
    const sources = ragService.dernieresSources;
    /*
      **Un seul endroit décide, et il le dit.** Le panneau recalculait ce verdict
      de son côté, sans savoir que le mode allégé n'appelle pas le RAG : il
      annonçait donc « jugement de table » sur des questions qu'on n'avait jamais
      cherchées. *Deux écritures d'une même vérité finissent par en dire deux.*
    */
    this.aCherche = !isLite;

    /*
      **Les DEUX conditions du plan, et elles se décident ici.**

      *« À défaut d'une fiche et à défaut du livre, une proposition en deux
      lignes. »* Le code n'en tenait aucune : il tenait un substitut — « aucune
      source retenue » — qui a cessé d'être atteignable le jour où le corpus
      s'est enfin résolu. La sélection n'a **aucun seuil de pertinence** : tout
      fichier du périmètre devient candidat, et le budget seul décide. Il y a
      donc toujours au moins une source.

      Le livre se consulte **avant** de bâtir l'invite, parce que c'est lui qui
      dit s'il faut ajouter la consigne de jugement. L'écran le faisait après, en
      parallèle de la réponse — trop tard pour l'invite, et sur le mauvais
      identifiant.
    */
    const atteinte = this.aCherche && Array.isArray(sources)
      ? atteinteDeLaRecherche(sources, prompt)
      : undefined;

    let leLivreEnParle: { titre: string; page: number }[] = [];
    if (atteinte && estUneLacune(atteinte) && ragService.dernierCorpus) {
      // Le corpus RÉSOLU, pas l'identifiant du pilote : `custom-1777730495114`
      // n'a pas de dossier d'index, et la recherche rendait donc toujours vide.
      const trouve = await window.appBridge?.ai?.chercherDansLIndex?.(
        ragService.dernierCorpus, prompt,
      ).catch(() => null);
      leLivreEnParle = (trouve?.trouvailles ?? []).map(t => ({ titre: t.titre, page: t.page }));
    }
    const livreDeLIndex = leLivreEnParle.length > 0 ? livreDeLIndexServi(ragService.dernierCorpus) : undefined;

    const jugement = atteinte !== undefined && doitJuger(atteinte, leLivreEnParle.length > 0);
    /*
      **Le penchant se lit sur le service, pas sur le cortex.** `gem.penchant`
      dit ce qu'on a DEMANDÉ ; `ragService.dernierPenchant` dit ce qui a
      réellement servi — et les deux diffèrent en mode allégé, où la recherche
      n'a pas lieu. *Afficher l'intention à la place de l'effet est ce qui a
      innocenté à tort la ligne du corpus le 2026-08-22.*
    */
    this.verdictCourant = {
      aCherche: this.aCherche, jugement, leLivreEnParle,
      ...(livreDeLIndex ? { livreDeLIndex } : {}),
      penchant: ragService.dernierPenchant,
    };

    const fullContext = assemblerLeContexte(ragContext, customContext, liveContext);

    const activeCampaign = useSessionOSStore.getState().campaigns.find(c => c.id === useSessionOSStore.getState().activeCampaignId);
    const systemId = activeCampaign?.system?.toLowerCase() || 'generic';
    // Accès défensif : la persona est un enrichissement du prompt, jamais une
    // condition de la génération. Un store incomplet ne doit pas faire échouer
    // une requête au modèle.
    const driver = useSessionOSStore.getState().customGameDrivers?.find(d => d.id === activeCampaign?.system);

    const translateOrDefault = (key: string, def: string) => {
      const t = i18n.t(key);
      return (t === key || !t) ? def : t;
    };

    let personaInstructions = translateOrDefault(gem.systemOverrides?.[systemId] || gem.baseInstructions, "Tu es un assistant IA expert.");

    /**
     * Les personas par système, résolues **comme la Forge les écrit**.
     *
     * Auparavant ce bloc lisait `systems/${systemId}/gems.json` en dur. Or la
     * Forge fabrique les identifiants de pilote avec `custom-${Date.now()}` :
     * pour une campagne Dune, il demandait `systems/custom-1754…/gems.json`, qui
     * n'existe pas, pendant que `docs/systems/dune/gems.json` attendait. Le
     * `catch` avalait le vide et l'Oracle retombait sur la persona générique —
     * les personas de Dune n'ont jamais servi, et rien ne l'a jamais dit.
     */
    try {
      const dossiersConnus = (await window.appBridge?.ai?.listSystems?.()) ?? [];
      const corpus = resoudreCorpus({
        systemId,
        systemName: driver?.name,
        systemPath: activeCampaign?.systemPath,
        corpusId: driver?.corpusId,
        ragPath: driver?.ragPath,
        dossiersConnus,
      });
      const systemGemsRaw = await window.appBridge?.ai?.readDoc?.(cheminDesPersonas(corpus));
      if (systemGemsRaw) {
        const systemGems = JSON.parse(systemGemsRaw);
        if (systemGems[gemId]) personaInstructions = systemGems[gemId];
      }
    } catch { /* ignore */ }

    const { DEFAULT_SHEET_TEMPLATES } = await import('../../data/defaultSheetTemplates');
    const allTemplates = [...DEFAULT_SHEET_TEMPLATES, ...useSessionOSStore.getState().customSheetTemplates];
    const sheetTemplate = allTemplates.find(t => t.id === systemId);
    if (sheetTemplate?.aiPersonas?.[gemId]) {
       const templateInstr = translateOrDefault(sheetTemplate.aiPersonas[gemId], "");
       if (templateInstr) personaInstructions = templateInstr;
    }

    const alias = translateOrDefault(gem.name, "Assistant");

    return `${personaInstructions}

Tu es un assistant de Maître de Jeu expert pour GM-OS. Ton alias actuel est "${alias}".
${i18n.language === 'fr' 
      ? 'Réponds impérativement en français, de manière concise et immersive.' 
      : 'You must answer in English, in a concise and immersive way.'}
${i18n.language === 'fr'
      // La pagination du corpus vient de NotebookLM et ne renvoie pas au livre :
      // neuf fiches Dune citaient des pages au-delà de la dernière page de
      // l'ouvrage. Une citation fausse coûte plus qu'une citation absente — le MJ
      // ouvre le livre en pleine partie et ne trouve rien. On cite donc la fiche.
      ? 'Cite la fiche source (son chemin) pour les points de règle. N\'invente jamais de numéro de page et ne recopie pas ceux des fiches : leur pagination n\'est pas fiable.'
      : 'Cite the source document (its path) for rule points. Never invent page numbers, and do not repeat those found in the documents: their pagination is unreliable.'}

CONTEXTE RÉCUPÉRÉ (RAG + SESSION) :
${fullContext}${jugement ? `

${CONSIGNE_DE_JUGEMENT}` : ''}`;
  }

  /**
   * Génère une réponse structurée (JSON) de manière agnostique.
   * Supporte Gemini (mode JSON natif + Multimodal) et Ollama (via extraction Regex).
   */
  public async generateJSON<T>(
    prompt: string, 
    systemPrompt: string, 
    attachments?: { data: string, mimeType: string }[],
    /**
     * `sansPersona` : l'invite part telle qu'elle a été écrite, sans persona,
     * sans contexte de séance et sans RAG. À demander pour toute **extraction**
     * — une tâche structurée n'a que faire d'une voix de meneur, et celle de la
     * campagne active n'a rien à faire dans la dérivation d'un autre jeu.
     */
    options: {
      lite?: boolean;
      sansPersona?: boolean;
      schema?: Record<string, unknown>;
      /**
       * Le plafond de génération, pour les appelants qui rendent des LISTES.
       *
       * La Forge de campagne en est une : mesuré le 2026-08-17, son groupe
       * `lieux` a été coupé à 8 091 caractères par le défaut de 2048 tokens,
       * quand 143 autres réponses tenaient dedans.
       */
      plafondDeGeneration?: number;
      /** Ce qui s'affichera si cette requête occupe le modèle — voir `generateText`. */
      libelle?: string;
      /**
       * Le moteur à employer **pour cet appel seulement** — axe J.
       *
       * *« Cloud accepté pour les Forges, choix explicite à chaque lancement,
       * jamais de bascule automatique. »* Il court-circuite `activeProvider`
       * **sans le modifier** : écrire dans le magasin le temps d'une Forge
       * ferait basculer l'Oracle et le Cortex avec elle.
       */
      provider?: AIProvider;
    } = {}
  ): Promise<T> {
    const { configs } = useAIStore.getState();
    const activeProvider = options.provider ?? useAIStore.getState().activeProvider;
    const config = configs[activeProvider];

    console.log(`[AIService] generateJSON call (${activeProvider}) ${attachments?.length ? `with ${attachments.length} attachments` : ''}`);

    // 1. CAS GEMINI (NATIF + VISUEL)
    if (activeProvider === 'gemini') {
      const model = config.modelId || 'gemini-1.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      /*
        **La clé n'est plus ici, et deux choses sont parties avec elle.**

        La détection de « clé doublée » corrigeait à la volée une clé recopiée
        deux fois par une synchronisation — un symptôme du temps où la clé
        voyageait entre magasins et écrans. Le processus principal lit désormais
        le coffre, qui n'a qu'une valeur par entrée : il n'y a plus de doublon à
        rattraper.

        Le journal masqué part aussi. Il écrivait dans `main.log` les cinq
        premiers et les cinq derniers caractères de la clé : *un masque reste
        une fuite partielle*, et il n'a plus d'objet puisque l'écran ne détient
        plus la clé au moment de l'appel.

        L'absence de clé n'est plus constatée ici non plus : c'est le processus
        principal qui la voit, et il rend un refus nommé — voir
        `electron/clesDesFournisseurs.ts`.
      */
      
      if (!window.appBridge?.ai?.proxyRequest) throw new Error("Bridge AI non disponible.");

      // Même budget que le reste : le fournisseur ne change pas le moment de
      // jeu, et c'est le moment qui décide de la patience du meneur.
      const TIMEOUT_MS = budgetDuMoment(useSessionOSStore.getState().sessions);
      
      const payload: RequeteJsonGemini = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { 
          response_mime_type: "application/json",
          temperature: 0.2
        }
      };

      if (systemPrompt) {
        payload.system_instruction = {
          parts: [{ text: systemPrompt }]
        };
      }

      if (attachments && attachments.length > 0) {
        attachments.forEach(attachment => {
          const base64Data = attachment.data.includes('base64,') 
            ? attachment.data.split('base64,')[1] 
            : attachment.data;
            
          payload.contents[0].parts.push({
            inline_data: {
              mime_type: attachment.mimeType,
              data: base64Data
            }
          });
        });
      }

      // Toute sortie normale de la boucle suit une réponse ; les autres lèvent.
      let response!: AIProxyResponse;
      let retries = 0;
      const MAX_RETRIES = 2;

      while (retries <= MAX_RETRIES) {
        try {
          response = await Promise.race([
            window.appBridge.ai.proxyRequest(url, 'POST', { 'Content-Type': 'application/json' }, payload, 'gemini'),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error(`TIMEOUT : Gemini n'a pas répondu en ${attenteAnnoncee(TIMEOUT_MS)}.`)), TIMEOUT_MS)
            )
          ]);

          if (response.ok) break;

          // Si pas OK, on regarde si c'est une erreur retryable (503, 429)
          const isRetryable = response.status === 503 || response.status === 429;
          if (isRetryable && retries < MAX_RETRIES) {
            throw new Error(`Status ${response.status}`);
          }
          break; // Pas retryable ou max atteint
        } catch (error: unknown) {
          const errorMsg = messageDeLErreur(error, () => '');
          const isRetryableError = errorMsg.includes('503') || errorMsg.includes('429') || errorMsg.includes('Service Unavailable');
          
          if (isRetryableError && retries < MAX_RETRIES) {
            retries++;
            const delay = retries * 2000;
            console.warn(`[AIService] ⏳ Erreur temporaire Gemini (${errorMsg}). Tentative ${retries}/${MAX_RETRIES} dans ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }
          throw error;
        }
      }

      if (!response.ok) {
        const errorData = response.data as { error?: { message?: string } } | null;
        console.error("[AIService] Gemini API Error Details:", typeof errorData === 'object' ? JSON.stringify(errorData) : errorData);
        throw new Error(`Erreur API Gemini JSON: ${response.statusText || response.status}. ${typeof errorData === 'object' ? (errorData?.error?.message || '') : ''}`);
      }

      const data = response.data as GeminiResponse;
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      console.log(`[AIService] Raw JSON response from Gemini (first 200 chars):`, text?.substring(0, 200));
      if (!text) throw new Error("Réponse JSON vide de Gemini.");
      
      return JSON.parse(text) as T;
    }

    // 2. CAS OLLAMA / ANTHROPIC / AUTRES (EXTRACTION)
    const enhancedSystemPrompt = `${systemPrompt}
    
    IMPORTANT : Tu dois répondre UNIQUEMENT avec un bloc JSON valide. 
    Ne fournis aucune explication, aucun commentaire ni aucun bloc de code Markdown autour du JSON.
    Ta réponse doit commencer par { ou [ et se terminer par } ou ].`;

    const response = await this.generateText(
      prompt, enhancedSystemPrompt, 'sage', {}, options.lite, true, options.sansPersona, options.schema,
      options.plafondDeGeneration, options.libelle, options.provider, attachments,
    );
    console.log(`[AIService] Raw JSON response from ${activeProvider} (first 200 chars):`, response.text.substring(0, 200));
    
    try {
      return this.extractStructuredJSON<T>(response.text);
    } catch (err) {
      console.error("[AIService] Extraction JSON échouée. Tentative de parsing brut...", err);
      try {
        return JSON.parse(response.text) as T;
      } catch {
        /*
          **La cause remonte, elle n'est plus remplacée.** Ce catch rendait
          « Impossible de parser la réponse en JSON » quoi qu'il arrive — y
          compris quand le modèle n'avait **rien** renvoyé. La Forge dérivée a
          affiché ce message huit fois de suite le 2026-08-12 en accusant le
          parsing, alors que la réponse était vide : le diagnostic était à
          l'écran, et il désignait le mauvais coupable.
        */
        throw err instanceof Error ? err : new Error("Impossible de parser la réponse en JSON.");
      }
    }
  }

  /**
   * Extrait un bloc JSON d'une chaîne de texte potentiellement polluée.
   */
  private extractStructuredJSON<T>(input: string): T {
    /*
      Une réponse vide n'est pas un problème d'extraction, et le dire comme tel
      envoie chercher au mauvais endroit.

      Cas réel du 2026-08-12 : `gemma4:12b` raisonne avant de répondre. Ollama
      range cette réflexion dans `message.thinking` et laisse `message.content`
      vide tant qu'elle dure ; le plafond `num_predict` tombe pendant le
      raisonnement, et l'application reçoit une chaîne vide. Elle annonçait
      alors « le modèle a peut-être renvoyé du texte conversationnel » — il n'y
      avait aucun texte.
    */
    if (!input || !input.trim()) {
      throw new Error(
        "Le modèle n'a renvoyé aucun texte. S'il raisonne avant de répondre, sa réflexion " +
        "a pu consommer tout le budget de génération (`num_predict`) : demander `think: false`, " +
        "ou relever le plafond.",
      );
    }

    // Nettoyage des balises markdown si présentes
    const cleaned = input.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Recherche de la structure JSON la plus large possible
    const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    
    if (!jsonMatch) {
      console.error("[AIService] Échec d'extraction JSON. Réponse brute (début):", input.substring(0, 300));
      throw new Error("Aucun bloc JSON détecté dans la chaîne. Le modèle a peut-être renvoyé du texte conversationnel au lieu de données structurées.");
    }
    
    const jsonStr = jsonMatch[0];

    /*
      **Du texte après le JSON est un diagnostic, pas un détail.**

      La grammaire de `format: 'json'` arrête la génération à l'accolade
      fermante : il ne PEUT rien y avoir après. Une réponse qui se poursuit
      prouve donc que la contrainte n'a pas été appliquée — et comme le
      décodage glouton voyage dans le même bloc d'options, il ne l'a pas été
      non plus. Relevé le 2026-08-12 : « …}]}}_Note: The prompt instructions
      were to… », et un JSON aux guillemets échappés juste avant.

      On le dit ici, au moment où l'on tient la preuve, plutôt que de laisser
      chercher trois processus plus loin.
    */
    const apres = cleaned.slice(cleaned.indexOf(jsonStr) + jsonStr.length).trim();
    if (apres) {
      console.warn(
        '[AIService] La réponse continue APRÈS le JSON, et le modèle a donc voulu commenter son ' +
        `travail. Suite ignorée : « ${apres.slice(0, 120)} »`,
      );
    }

    try {
      // First attempt: direct parse
      return JSON.parse(jsonStr) as T;
    } catch (parseError) {
      console.warn("[AIService] Initial JSON parse failed, attempting sanitization...");
      try {
        // Second attempt: sanitize common AI mistakes
        const sanitized = this.sanitizeJSON(jsonStr);
        return JSON.parse(sanitized) as T;
      } catch {
        /*
          **Troisième tentative : les guillemets échappés qui font structure.**

          Relevé le 2026-08-12 sur la fiche de personnage d'Alien. Le modèle
          part bien, puis bascule en cours de route :

              {"id":"stress","label":"Niveau de Stress"},{"id\":\"recit\",...

          Et c'est le piège : `"id\":\"recit\"` est du JSON **grammaticalement
          valide** — une seule chaîne au contenu bizarre. La grammaire de
          `format: 'json'` ne peut donc pas l'arrêter, et le modèle a rempli
          2 048 tokens d'une chaîne unique avant d'être coupé.

          La réparation est une **hypothèse validée par le parseur** : on
          dé-échappe, et on ne retient le résultat que s'il se parse. Si non,
          l'erreur d'origine repart intacte. Une réparation qui ne peut pas se
          tromper vaut mieux qu'un groupe perdu au bout de deux minutes.
        */
        try {
          const desechappe = this.sanitizeJSON(jsonStr.replace(/\\"/g, '"'));
          const repare = JSON.parse(desechappe) as T;
          console.warn(
            "[AIService] JSON réparé : le modèle échappait ses guillemets en pleine structure.",
          );
          return repare;
        } catch {
          console.error("[AIService] Erreur de parsing du JSON extrait:", jsonStr.substring(0, 500));
          throw parseError; // Throw the original error for better context
        }
      }
    }
  }

  /**
   * Tries to repair common JSON malformations from AI models.
   */
  private sanitizeJSON(json: string): string {
    let s = json.trim();
    
    // 1. Remove trailing commas before closing braces/brackets
    s = s.replace(/,\s*([}\]])/g, '$1');
    
    // 2. Fix unquoted keys or keys with single quotes
    // Matches keys that are either unquoted (alphanumeric/underscore) or single-quoted
    s = s.replace(/([{,]\s*)(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, (_match, prefix, _q1, key) => {
      return `${prefix}"${key}":`;
    });

    // 3. Convert single quotes to double quotes for string values (heuristic)
    // Be careful not to break apostrophes inside words. 
    // This is a simplified version targeting 'value' pattern.
    s = s.replace(/:\s*'([^']*)'/g, ': "$1"');

    return s;
  }

  /**
   * Extrait les données dynamiques des stores pour fournir un contexte "Vivant" à l'IA.
   */
  private getLiveSessionContext(lite: boolean = false): string {
    try {
      const osStore = useSessionOSStore.getState();
      const journalStore = useJournalStore.getState();
      const activeCampaignId = osStore.activeCampaignId;

      if (!activeCampaignId) return "Aucune campagne active.";

      const campaign = osStore.campaigns.find(c => c.id === activeCampaignId);

      /*
        **0. LA TRAME — étape 10 du § 8 du plan du 2026-08-08, la dernière.**

        L'Oracle recevait la campagne, les PJ, les PNJ, les indices et dix
        événements bruts. **Aucune scène, aucun acte, aucun enjeu** — vrai le
        08/08, encore vrai treize jours plus tard.

        Le § 7 chiffre le bénéfice : « scène en cours : l'embuscade de
        l'entrepôt — les PJ cherchent le manifeste, le garde est corrompu » est
        un bien meilleur ancrage pour bien moins de jetons. Ce qui compte double
        avec le plafond RAG à 4 000.

        **Deux scènes ouvertes est le cas normal**, pas une anomalie : quand le
        groupe se sépare, deux scènes tournent — et c'est précisément le moment
        où le meneur consulte l'Oracle.
      */
      const nomDuLieu = new Map(osStore.atlasMaps.map(m => [m.id, m.name]));
      const nomDeLEntite = new Map(osStore.entities.map(e => [e.id, e.name]));
      const nomDuPersonnage = new Map(
        osStore.players.flatMap(p => p.characters).map(c => [c.id, c.name]),
      );
      const titreDeLActe = new Map(osStore.actes.map(a => [a.id, a.titre]));

      const scenesOuvertes: SceneEnContexte[] = scenesDansLEtat(
        osStore.scenes, osStore.actes, activeCampaignId, 'en-cours',
      ).map(sc => ({
        titre: sc.titre,
        acte: titreDeLActe.get(sc.acteId),
        resume: sc.resume,
        lieu: sc.lieuId ? nomDuLieu.get(sc.lieuId) : undefined,
        // `?? []` partout : les scènes d'avant le 2026-08-17 ne portent pas
        // `personnagesIds`, et le déclarer obligatoire le rendrait `undefined`
        // à l'exécution en prétendant le contraire.
        pj: (sc.personnagesIds ?? []).map(id => nomDuPersonnage.get(id)).filter((n): n is string => !!n),
        pnj: (sc.entiteIds ?? []).map(id => nomDeLEntite.get(id)).filter((n): n is string => !!n),
      }));

      // 1. Personnages Joueurs (Vitals & Info)
      const party = osStore.players.flatMap(p => p.characters)
        .filter(c => c.campaignId === activeCampaignId)
        // Le second chemin de contexte, avec le même défaut que
        // `useOracleContext` : il annonçait des points de vie à un jeu qui n'en
        // a pas. `decrireLaSante` se tait quand il n'y a rien à dire.
        .map(c => {
          const sante = decrireLaSante(c);
          return `- ${c.name} (${c.classRace})${sante ? `: ${sante}` : ''}`
            + (c.description && !lite ? ` - ${c.description}` : '');
        });

      // 2. PNJs / Entités actives (Limit in lite mode)
      let entitiesBase = osStore.entities.filter(e => e.campaignId === activeCampaignId && e.status === 'alive');
      if (lite) entitiesBase = entitiesBase.slice(0, 5);

      const npcs = entitiesBase.map(e => `- ${e.name} (${e.role})${!lite ? `: ${e.description}` : ''}`);

      // 3. Indices (uniquement révélés) - Skip in lite mode unless explicit
      const clues = lite ? [] : (osStore.clues || [])
        .filter(c => c.campaignId === activeCampaignId && c.isRevealed)
        .map(c => `- ${c.title}: ${c.content}`);

      /*
        4. Événements récents (Journal/Chronique)

        **`slice(-10)` prenait les dix plus ANCIENS**, le journal empilant le
        plus récent en tête. L'Oracle recevait donc le début de la séance sous un
        intitulé qui annonce la fin, et rien ne le signalait : ni erreur, ni
        vide — une réponse plausible, simplement fondée sur ce qui ne se joue
        plus. Trouvé le 2026-08-20 en vérifiant l'étape 10 avant de l'écrire.

        Le sens de la pile est su **à un seul endroit** désormais, dans
        `lesDerniersEvenements` : c'est le même remède que pour les trois listes
        de session et les onze lecteurs du module de santé.
      */
      /*
        **Ce qui raconte, et non ce qui trace — § 3 de la procédure de l'étape 10.**

        Dix événements BRUTS partaient : jets de dés, ambiances, gestes d'outil.
        La matière pour faire mieux existait déjà — la curation distingue la
        `trace` de la `chronique` depuis le 18/08, et `leRecitCureDuJournal` la
        rend **dans l'ordre de l'histoire**, scène après scène.

        Huit plutôt que dix, parce qu'ils sont désormais tous denses : on ne
        paie plus des jetons pour « Initiative : tirée pour 6 combattants ».
      */
      const journalActif = journalStore.journals.find(j => j.id === journalStore.activeJournalId);
      const recitRecent = lite || !journalActif
        ? ''
        : derniersFaitsRacontes(leRecitCureDuJournal(journalActif), 8);

      if (lite) {
        /*
          **Le Cortex y gagne pour quelques dizaines de jetons — § 7 du plan.**
          Savoir OÙ l'on est et CE QUI s'y joue vaut mieux, pour un conseil de
          combat, que tout le lore d'une campagne. On ne lui donne pas le
          détail — il a déjà son rapport de situation — mais l'ancrage.
        */
        const ancrage = nommerLesScenesOuvertes(scenesOuvertes);
        return `## Campagne: ${campaign?.name || "Inconnue"}
${ancrage ? `### Scène en cours
${ancrage}
` : ''}### Groupe (PJ)
${party.length > 0 ? party.join('\n') : "N/A"}
### PNJs & Alliés
${npcs.length > 0 ? npcs.join('\n') : "N/A"}`;
      }

      return `## Campagne: ${campaign?.name || "Inconnue"}
${campaign?.synopsis ? `Synopsis: ${campaign.synopsis}\n` : ''}

### Groupe (PJ)
${party.length > 0 ? party.join('\n') : "Aucun personnage joueur actif."}

### PNJs & Alliés
${npcs.length > 0 ? npcs.join('\n') : "Aucun PNJ notable recensé."}

### Indices Révélés
${clues.length > 0 ? clues.join('\n') : "Aucun indice découvert pour le moment."}

${scenesOuvertes.length > 0 ? `
### Scène${scenesOuvertes.length > 1 ? 's' : ''} en cours
${decrireLesScenesOuvertes(scenesOuvertes)}` : ''}

### Ce qui vient de se jouer
${recitRecent || "Rien encore dans la chronique de cette séance."}
`;
    } catch (err) {
      console.error("[AIService] Failed to gather live context:", err);
      return "Erreur lors de la récupération du contexte session.";
    }
  }
}

export const aiService = AIService.getInstance();
