import type { MapPing, MapToken } from '../modules/map/types';

/*
 * 18/12/2026 (registre § 1 bis, David : « corrige aussi le défaut du relais, pas seulement
 * l'essai »). Une fenêtre secondaire (Player Hub, projecteur) diffère de 33 ms l'envoi de ses
 * pings et de ses jetons. Le meneur, lui, renvoie 50 ms après ce qu'il reçoit la liste qui fait
 * autorité. Quand cet écho arrivait pendant le délai, la fenêtre prenait la liste du meneur
 * telle quelle : le geste du joueur, pas encore parti, était effacé, puis tenu pour « connu »,
 * et ne partait plus jamais. Le jeton revenait en arrière, le ping disparaissait.
 *
 * Ces deux fonctions gardent ce que la fenêtre a fait depuis son dernier envoi (ce qui diffère
 * de ce qu'elle « connaît ») par-dessus la liste reçue. Tout le reste vient du meneur.
 */

/** Les jetons reçus, avec la position locale de ceux que la fenêtre a déplacés sans l'envoyer. */
export function jetonsAvecLesGestesNonEnvoyes(
    recus: MapToken[],
    locaux: MapToken[],
    connus: MapToken[],
): MapToken[] {
    const connuParId = new Map(connus.map(t => [t.id, t]));
    const deplaces = new Map(
        locaux
            .filter(t => {
                const connu = connuParId.get(t.id);
                return !connu || connu.x !== t.x || connu.y !== t.y;
            })
            .map(t => [t.id, t]),
    );
    if (deplaces.size === 0) return recus;
    return recus.map(t => {
        const local = deplaces.get(t.id);
        return local ? { ...t, x: local.x, y: local.y } : t;
    });
}

/** Les pings reçus, plus ceux que la fenêtre a posés, moins ceux qu'elle a retirés, sans l'avoir envoyé. */
export function pingsAvecLesGestesNonEnvoyes(
    recus: MapPing[],
    locaux: MapPing[],
    connus: MapPing[],
): MapPing[] {
    const idsConnus = new Set(connus.map(p => p.id));
    const idsLocaux = new Set(locaux.map(p => p.id));
    const poses = locaux.filter(p => !idsConnus.has(p.id));
    const retires = new Set(connus.filter(p => !idsLocaux.has(p.id)).map(p => p.id));
    if (poses.length === 0 && retires.size === 0) return recus;
    const gardes = recus.filter(p => !retires.has(p.id));
    const idsGardes = new Set(gardes.map(p => p.id));
    return [...gardes, ...poses.filter(p => !idsGardes.has(p.id))];
}
