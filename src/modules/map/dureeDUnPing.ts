/**
 * **La vie d'un ping, en millisecondes.** La fenêtre qui le crée le retire au bout de ce temps
 * (`useMapStore.addPing`) ; le meneur s'en sert aussi pour écarter un ping expiré que la liste d'une
 * autre fenêtre porterait encore, et pour éteindre lui-même les pings qu'il reçoit
 * (`CrossWindowEventService`, § 1 bis du 13/12, revue du § 352).
 *
 * Dans son propre module : les essais du service imitent `useMapStore` en entier.
 */
export const DUREE_D_UN_PING = 3000;
