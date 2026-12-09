/**
 * **Reprendre un JSON qu'Ollama a refusé pour « token repeat limit ».**
 *
 * Relevé le 2026-12-09 sur la Forge du pilote de Maléfices (groupe `jet`).
 * Sous nos options JSON (`temperature: 0`, `top_k: 1`, `repeat_penalty: 1`,
 * `repeat_last_n: 0`), gemma4:12b écrit un objet juste, puis des
 * blancs (`\n    `) sans fin. Ollama finit par refuser toute la réponse :
 * HTTP 500 `{"error":"prediction aborted, token repeat limit reached"}`.
 * L'appel non diffusé ne rend alors **rien**, et la Forge perdait le groupe
 * entier — un pilote sans jet, sans que personne le dise.
 *
 * **Ce que montre le flux** : le modèle ferme `jet` et `driver`… mais pas
 * l'objet extérieur, puis boucle sur des blancs — la grammaire JSON les
 * autorise sans fin avant la dernière `}`. La réponse est bonne, il ne lui
 * manque que ses fermetures.
 *
 * On relance donc la même requête en flux, on coupe dès que la valeur est
 * fermée **ou** dès que la queue de blancs commence, et on ajoute les
 * fermetures manquantes — **seulement si le résultat se relit en JSON**. Le
 * chemin principal ne change pas ; seule cette panne nommée est reprise
 * (`chat` dans `OllamaService.ts`).
 */

/** Une queue de blancs de cette longueur n'est plus de la mise en forme. */
const QUEUE_DE_BLANCS = 120;

/** Le refus d'Ollama qui signale cette panne-là, et pas une autre. */
export function estUnRefusDeRepetition(refus: string): boolean {
    return /repeat limit/i.test(refus);
}

/**
 * La position juste après la première valeur JSON complète (objet ou
 * tableau) du texte, ou `null` si elle n'est pas encore fermée.
 *
 * On compte les accolades et les crochets **hors des chaînes** : une `}` dans
 * une description n'est pas la fin de l'objet. Ce qui précède la première
 * ouverture (blancs, balise de code) est ignoré.
 */
export function finDuPremierJson(texte: string): number | null {
    const debut = texte.search(/[{[]/);
    if (debut < 0) return null;
    let profondeur = 0;
    let dansUneChaine = false;
    let echappe = false;
    for (let i = debut; i < texte.length; i++) {
        const c = texte[i];
        if (dansUneChaine) {
            if (echappe) echappe = false;
            else if (c === '\\') echappe = true;
            else if (c === '"') dansUneChaine = false;
            continue;
        }
        if (c === '"') dansUneChaine = true;
        else if (c === '{' || c === '[') profondeur++;
        else if (c === '}' || c === ']') {
            profondeur--;
            if (profondeur === 0) return i + 1;
        }
    }
    return null;
}

/**
 * Ferme un JSON interrompu entre deux valeurs : ajoute, dans l'ordre, les `}`
 * et `]` qui manquent. Rend `null` si le texte s'arrête au milieu d'une chaîne,
 * après une virgule ou deux-points, ou si le résultat ne se relit pas — on ne
 * devine jamais une valeur, seulement des fermetures.
 */
export function fermerLeJson(texte: string): { json: string; fermetures: number } | null {
    const debut = texte.search(/[{[]/);
    if (debut < 0) return null;
    const corps = texte.slice(debut).trimEnd();
    const pile: string[] = [];
    let dansUneChaine = false;
    let echappe = false;
    for (const c of corps) {
        if (dansUneChaine) {
            if (echappe) echappe = false;
            else if (c === '\\') echappe = true;
            else if (c === '"') dansUneChaine = false;
            continue;
        }
        if (c === '"') dansUneChaine = true;
        else if (c === '{') pile.push('}');
        else if (c === '[') pile.push(']');
        else if (c === '}' || c === ']') pile.pop();
    }
    if (dansUneChaine || /[,:]$/.test(corps)) return null;
    const json = corps + pile.reverse().join('');
    try {
        JSON.parse(json);
    } catch {
        return null;
    }
    return { json, fermetures: pile.length };
}

/** Ce que la lecture du flux a rendu. */
export interface JsonReprisDuFlux {
    /** Le JSON coupé à sa fin, ou tout ce qui est venu s'il n'a jamais été fermé. */
    contenu: string;
    /** `true` si `contenu` est une valeur JSON complète — et le flux coupé là. */
    complet: boolean;
    /** Le nombre de `}` ou `]` ajoutées par la reprise (0 si le modèle a fermé seul). */
    fermetures: number;
}

/**
 * Lit un flux `/api/chat` d'Ollama (une ligne JSON par morceau), accumule
 * `message.content`, et **arrête la lecture** dès que la première valeur JSON
 * est fermée : `cancel()` ferme la connexion, et Ollama cesse de générer la
 * queue de blancs au lieu de l'écrire jusqu'à son plafond.
 */
export async function lireLeFluxJusquAuJson(
    reader: ReadableStreamDefaultReader<Uint8Array>,
): Promise<JsonReprisDuFlux> {
    const decodeur = new TextDecoder();
    let reste = '';
    let contenu = '';
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            reste += decodeur.decode(value, { stream: true });
            const lignes = reste.split('\n');
            reste = lignes.pop() ?? '';
            for (const ligne of lignes) {
                if (!ligne.trim()) continue;
                try {
                    const morceau = JSON.parse(ligne) as { message?: { content?: string } };
                    contenu += morceau.message?.content ?? '';
                } catch {
                    // Une ligne illisible ne porte pas de contenu : on passe.
                }
            }
            const fin = finDuPremierJson(contenu);
            if (fin !== null) {
                await reader.cancel().catch(() => undefined);
                return { contenu: contenu.slice(contenu.search(/[{[]/), fin), complet: true, fermetures: 0 };
            }
            // La queue de blancs a commencé : inutile d'attendre le plafond d'Ollama.
            if ((/\s+$/.exec(contenu)?.[0].length ?? 0) >= QUEUE_DE_BLANCS) {
                const ferme = fermerLeJson(contenu);
                if (ferme) {
                    await reader.cancel().catch(() => undefined);
                    return { contenu: ferme.json, complet: true, fermetures: ferme.fermetures };
                }
            }
        }
    } finally {
        reader.releaseLock?.();
    }
    // Le flux s'est arrêté (le refus d'Ollama arrive aussi en flux) : on ferme si on peut.
    const ferme = fermerLeJson(contenu);
    if (ferme) return { contenu: ferme.json, complet: true, fermetures: ferme.fermetures };
    return { contenu, complet: false, fermetures: 0 };
}
