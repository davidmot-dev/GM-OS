import React from 'react';

/**
 * **Un dessin réduit pour tenir dans sa place, jamais agrandi** — § 331, T9
 * (08/12/2026).
 *
 * Les familles d'instruments sont dessinées pour le panneau du meneur (une roue
 * de 272 px et ses chiffres à côté) ; une colonne de tablette en portrait n'en
 * offre que 150. Plutôt qu'un second dessin « compact » par famille, à tenir
 * en accord avec le premier, on **mesure** le dessin à sa taille naturelle et
 * on le réduit à la largeur offerte (et à `hauteurMax`, s'il y en a une).
 *
 * - La réduction est un `transform` : la taille naturelle se lit toujours
 *   (`offsetWidth` l'ignore), et la boîte extérieure prend la hauteur réduite
 *   pour que rien ne déborde ni ne laisse de vide dessous.
 * - Un `ResizeObserver` suit la rotation de la tablette et un dessin dont le
 *   contenu change (une date plus longue).
 * - ⚠️ **La boîte doit avoir une largeur à elle** (un panneau, une colonne). Dans
 *   un parent qui prend la largeur de son contenu, elle n'en aurait aucune :
 *   ne pas l'employer dans le panneau du meneur.
 * - Sans mesure possible (jsdom, premier rendu), le dessin s'affiche tel quel.
 * - ⚠️ **Une marge autour du dessin, mesurée avec lui** (`p-4`, 16 px). Le cadre
 *   d'alarme pose son contour en tirets à 6 px du dessin et son ⚠ à 16 px
 *   au-dessus du coin : la boîte, qui cache ce qui dépasse, les coupait (David,
 *   08/12/2026, sur la Fire : minuteur « TEST » à 00:00, le haut rogné).
 * - **`remplir`** : l'écran de table, où une tuile vaut un tiers ou la moitié de
 *   la Fire. La boîte prend la place de son parent (largeur **et** hauteur), et
 *   le dessin s'y agrandit jusqu'à la remplir — jusqu'à trois fois, au-delà le
 *   trait d'un dessin fait pour 300 px s'épaissit trop. Centré dans les deux sens.
 */
export const AjusteALaPlace: React.FC<{ children: React.ReactNode; hauteurMax?: number; className?: string; remplir?: boolean }> = ({ children, hauteurMax, className = '', remplir = false }) => {
    const boite = React.useRef<HTMLDivElement>(null);
    const dessin = React.useRef<HTMLDivElement>(null);
    const [mesure, setMesure] = React.useState<{ echelle: number; largeur: number; hauteur: number; place: number; placeEnHauteur: number } | null>(null);

    React.useLayoutEffect(() => {
        const b = boite.current;
        const d = dessin.current;
        if (!b || !d) return;
        const mesurer = () => {
            const largeur = d.offsetWidth;
            const hauteur = d.offsetHeight;
            const place = b.clientWidth;
            const placeEnHauteur = remplir ? b.clientHeight : 0;
            if (!largeur || !hauteur || !place || (remplir && !placeEnHauteur)) { setMesure(null); return; }
            const echelle = remplir
                ? Math.min(3, place / largeur, placeEnHauteur / hauteur)
                : Math.min(1, place / largeur, hauteurMax ? hauteurMax / hauteur : 1);
            setMesure(m => (m && m.echelle === echelle && m.largeur === largeur && m.hauteur === hauteur && m.place === place && m.placeEnHauteur === placeEnHauteur)
                ? m : { echelle, largeur, hauteur, place, placeEnHauteur });
        };
        mesurer();
        if (typeof ResizeObserver === 'undefined') return;
        const observateur = new ResizeObserver(mesurer);
        observateur.observe(b);
        observateur.observe(d);
        return () => observateur.disconnect();
    }, [hauteurMax, remplir]);

    return (
        <div ref={boite} data-ajuste={mesure ? mesure.echelle.toFixed(3) : undefined}
            className={`relative w-full min-w-0 overflow-hidden ${remplir ? 'h-full min-h-0' : ''} ${className}`}
            style={mesure && !remplir ? { height: mesure.hauteur * mesure.echelle } : undefined}>
            <div ref={dessin} className={mesure ? 'absolute top-0 w-max p-4' : 'w-max p-4'}
                style={mesure ? {
                    left: (mesure.place - mesure.largeur * mesure.echelle) / 2,
                    ...(remplir ? { top: (mesure.placeEnHauteur - mesure.hauteur * mesure.echelle) / 2 } : {}),
                    transform: `scale(${mesure.echelle})`, transformOrigin: 'top left',
                } : undefined}>
                {children}
            </div>
        </div>
    );
};

export default AjusteALaPlace;
