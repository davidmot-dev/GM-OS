import React from 'react';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { aspectsDuDisque, enMinutes, graduationsDuMinuteur, nomPourLaRoue, roueDesHeures, type AspectDuDisque } from '../lectures';
import { CadreDAlarme } from './communs';
import { arc, cheminDeTexte, point, secteur } from './geometrie';
import { symbolesDesHeures, type SymboleDHeure } from '../symboles/heuresDraconiques';

/**
 * **Famille Astrolabe et roue** — Nephilim, Pendragon, Rêve de Dragon (§ 331,
 * T6). Planche Stitch « Rêve de Dragon » gardée par David le 07/12 : une roue
 * des heures où **chaque heure nommée a son secteur**, dans l'ordre du
 * calendrier, une alidade qui montre l'heure en cours, l'araignée de l'astrolabe
 * au centre.
 *
 * **Un vrai astrolabe, horloge et minuteur** (David, 08/12, sur la galerie :
 * « l'astrolab ne ressemble pas vraiment à un astrolab » ; planche Stitch
 * `stitch/horloge/astrolabe-2026-12-08.png` gardée « avec ces corrections »).
 * Le minuteur prenait le sablier de la famille Sablier (§ 3 bis) et la roue
 * n'était qu'un cadran de secteurs. Les deux portent désormais les pièces de
 * l'instrument : le **trône et l'anneau** de suspension, le **limbe gradué**,
 * le **tympan** et ses almucantarats, l'**araignée** ajourée à pointes
 * d'étoiles, l'**alidade**. Sur la roue de Rêve de Dragon, le disque des
 * aspects tient la place de l'araignée, comme le disque de carton posé sur la
 * roue imprimable ; le tympan reste dessous.
 *
 * **Rêve de Dragon : les vrais symboles du livre** (David, 07/12 : « utiliser
 * les vrais symboles que tu peux trouver dans le livre de base »), sur un
 * anneau extérieur, un par secteur ; celui de l'heure en cours aussi à côté de
 * son nom (`symboles/heuresDraconiques.ts`, relevés p. 78).
 *
 * **Le disque des aspects** (David, 08/12 : « rajouter les lignes indicatives
 * de la roue », d'après `Roue draconique imprimable.pdf`) : comme le disque de
 * carton qui tourne sur la roue, un +4 posé sur une heure — l'heure en cours
 * d'office, ou celle que le meneur fixe —, un trait épais jusqu'au −4 opposé,
 * deux traits fins vers les +2, deux tirets vers les −2. Seulement sur la roue
 * des heures draconiques : ce sont les aspects de son astrologie (p. 155).
 *
 * Deux défauts de la planche corrigés ici : le secteur allumé est **celui que
 * montre l'aiguille** (`roueDesHeures` les calcule ensemble) ; aucune icône ⚠
 * hors alarme. Sans heures nommées, la roue porte les chiffres du cadran.
 */

const C = 180;
const R_INTERIEUR = 90;
const R_EXTERIEUR = 144;
/** L'anneau des symboles, quand le calendrier en a. */
const R_SYMBOLES = 176;
/** Le cercle où le disque des aspects pose ses pastilles. */
const R_DISQUE = 72;
/** La bande graduée du limbe, autour de la roue. */
const LARGEUR_DU_LIMBE = 10;

/**
 * **Le trône et l'anneau de suspension**, posés sur le haut du limbe (`haut` :
 * l'ordonnée du bord). Ce sont eux qui font reconnaître l'astrolabe d'un coup
 * d'œil, même réduit à une tuile.
 */
const Suspension: React.FC<{ cx: number; haut: number }> = ({ cx, haut }) => (
    <g data-suspension="" className="text-app-text" strokeWidth={2}>
        <circle cx={cx} cy={haut - 28} r={10} strokeWidth={3} />
        <path fill="var(--app-surface)"
            d={`M ${cx - 26} ${haut + 2} C ${cx - 25} ${haut - 9} ${cx - 13} ${haut - 9} ${cx - 9} ${haut - 18} L ${cx + 9} ${haut - 18} C ${cx + 13} ${haut - 9} ${cx + 25} ${haut - 9} ${cx + 26} ${haut + 2}`} />
        <circle cx={cx} cy={haut - 8} r={3} />
    </g>
);

/** Les traits du limbe, entre `r1` et `r2` : `nombre` traits, un sur `tousLes` plus long. */
const Graduations: React.FC<{ cx: number; r1: number; r2: number; nombre: number; tousLes: number }> = ({ cx, r1, r2, nombre, tousLes }) => (
    <g data-limbe={nombre} className="text-app-muted">
        {Array.from({ length: nombre }, (_, i) => {
            const majeur = i % tousLes === 0;
            const a = point(cx, cx, majeur ? r1 : (r1 + r2) / 2, (i * 360) / nombre);
            const b = point(cx, cx, r2, (i * 360) / nombre);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={majeur ? 1.25 : 0.75} />;
        })}
    </g>
);

/**
 * **Le tympan** : la plaque fixe gravée des almucantarats — des cercles de
 * hauteur, emboîtés vers le zénith — avec l'horizon et la méridienne. Tracés
 * fins : c'est le fond, l'heure se lit ailleurs.
 */
const Tympan: React.FC<{ cx: number; r: number; id: string }> = ({ cx, r, id }) => (
    <g data-tympan="" className="text-app-muted" strokeWidth={0.75} opacity={0.75}>
        <defs><clipPath id={`tympan-${id}`}><circle cx={cx} cy={cx} r={r} /></clipPath></defs>
        <g clipPath={`url(#tympan-${id})`}>
            {[0, 1, 2, 3, 4, 5].map(k => (
                <circle key={k} cx={cx} cy={cx - r * (0.12 + k * 0.09)} r={r * (0.86 - k * 0.14)} />
            ))}
            <line x1={cx - r} y1={cx + r * 0.1} x2={cx + r} y2={cx + r * 0.1} />
            <line x1={cx} y1={cx - r} x2={cx} y2={cx + r} />
        </g>
        <circle cx={cx} cy={cx} r={r} strokeWidth={1} />
    </g>
);

/** Les étoiles de l'araignée : leur angle et leur distance au centre, en fraction du rayon. */
const ETOILES: readonly [number, number][] = [[28, 0.8], [104, 0.56], [158, 0.84], [212, 0.66], [262, 0.42], [312, 0.82]];

/**
 * **L'araignée** (le *rete*) : la pièce ajourée qui tourne sur le tympan — son
 * anneau, l'écliptique excentrée, les barres et des branches courbes qui
 * finissent en pointes de flamme, une par étoile. Défaut de la planche
 * corrigé : un vrai réseau, pas un cercle décentré à crochets. Elle tourne avec
 * `angle`, d'un bloc.
 */
const Araignee: React.FC<{ cx: number; r: number; angle: number }> = ({ cx, r, angle }) => {
    const pointe = (rr: number, a: number) => {
        const g = point(cx, cx, rr - 2, a - 5);
        const d = point(cx, cx, rr - 2, a + 5);
        const bout = point(cx, cx, rr + 11, a + 3);
        const cg = point(cx, cx, rr + 5, a - 4);
        const cd = point(cx, cx, rr + 6, a + 7);
        return `M ${g.x} ${g.y} Q ${cg.x} ${cg.y} ${bout.x} ${bout.y} Q ${cd.x} ${cd.y} ${d.x} ${d.y} Z`;
    };
    return (
        <g data-araignee={angle.toFixed(2)} transform={`rotate(${angle} ${cx} ${cx})`} className="text-accent">
            <circle cx={cx} cy={cx} r={r * 0.97} strokeWidth={1.5} />
            <circle data-ecliptique="" cx={cx} cy={cx - r * 0.27} r={r * 0.62} strokeWidth={2.5} />
            <line x1={cx - r * 0.97} y1={cx} x2={cx + r * 0.97} y2={cx} strokeWidth={1.25} />
            <line x1={cx} y1={cx - r * 0.97} x2={cx} y2={cx + r * 0.97} strokeWidth={1.25} />
            {ETOILES.map(([a, f]) => {
                const depart = point(cx, cx, r * 0.97, a - 16);
                const pli = point(cx, cx, r * (0.97 + f) / 2, a - 11);
                const pied = point(cx, cx, r * f - 2, a);
                return (
                    <g key={a} data-etoile={a}>
                        <path d={`M ${depart.x} ${depart.y} Q ${pli.x} ${pli.y} ${pied.x} ${pied.y}`} strokeWidth={1.25} />
                        <path d={pointe(r * f, a)} fill="currentColor" strokeWidth={0.5} />
                    </g>
                );
            })}
        </g>
    );
};

/** Le trait de chaque aspect : épais pour l'opposition, en tirets pour les carrés (pas la couleur seule, C11). */
const TRAIT: Record<AspectDuDisque['valeur'], { epaisseur: number; tirets?: string; teinte: string }> = {
    '+4': { epaisseur: 0, teinte: 'text-accent' },
    '-4': { epaisseur: 4, teinte: 'text-etat-danger' },
    '+2': { epaisseur: 1.75, teinte: 'text-accent' },
    '-2': { epaisseur: 1.75, tirets: '6 4', teinte: 'text-etat-danger' },
};

/** Un symbole du livre, centré sur `(x, y)` et inscrit dans un carré de `taille`. */
const Symbole: React.FC<{ symbole: SymboleDHeure; x: number; y: number; taille: number; className?: string }> = ({ symbole, x, y, taille, className }) => {
    const e = taille / Math.max(symbole.largeur, symbole.hauteur);
    return (
        <path data-symbole={symbole.nom} d={symbole.d} fill="currentColor" stroke="none" className={className}
            transform={`translate(${x - (symbole.largeur * e) / 2} ${y - (symbole.hauteur * e) / 2}) scale(${e})`} />
    );
};

export const HeureAstrolabe: React.FC<{ lecture: LectureDeLHeure }> = ({ lecture }) => {
    const id = React.useId().replace(/:/g, '');
    const roue = roueDesHeures(lecture);
    const n = roue.secteurs;
    const pas = 360 / n;
    const nomme = Boolean(lecture.nomsDesHeures);
    const bout = point(C, C, R_INTERIEUR - 6, roue.aiguille);
    const symboles = symbolesDesHeures(lecture.nomsDesHeures);
    const anneau = symboles ? R_SYMBOLES : R_EXTERIEUR;
    const bord = anneau + LARGEUR_DU_LIMBE;
    const cadre = bord + 4;
    /* Le haut du dessin laisse la place du trône et de l'anneau. */
    const haut = C - bord - 42;
    const reglage = lecture.disque ?? 'heure';
    const plus4 = symboles && reglage !== 'aucun' ? (reglage === 'heure' ? roue.rang : reglage) : null;
    const aspects = plus4 === null ? [] : aspectsDuDisque(plus4);
    const surLeDisque = (heure: number) => point(C, C, R_DISQUE, (heure + 0.5) * pas);
    return (
        <div className="flex items-center gap-8">
            <svg viewBox={`${C - cadre} ${haut} ${cadre * 2} ${C + cadre - haut}`} className="w-80 shrink-0" aria-hidden="true" stroke="currentColor" fill="none">
                <Suspension cx={C} haut={C - bord} />
                <circle cx={C} cy={C} r={bord} strokeWidth={2.5} className="text-app-text" />
                <circle cx={C} cy={C} r={anneau} strokeWidth={1} className="text-app-muted" />
                <Graduations cx={C} r1={anneau} r2={bord} nombre={n * 5} tousLes={5} />
                <circle cx={C} cy={C} r={R_EXTERIEUR} strokeWidth={1} className="text-app-muted" />
                {symboles && (
                    <g>
                        {symboles.map((symbole, i) => {
                            const p = point(C, C, (R_EXTERIEUR + R_SYMBOLES) / 2, (i + 0.5) * pas);
                            return <Symbole key={symbole.nom} symbole={symbole} x={p.x} y={p.y} taille={28}
                                className={i === roue.rang ? 'text-accent' : 'text-app-text'} />;
                        })}
                        {Array.from({ length: n }, (_, i) => {
                            const a = point(C, C, R_EXTERIEUR, i * pas);
                            const b = point(C, C, R_SYMBOLES, i * pas);
                            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={0.75} className="text-app-muted" />;
                        })}
                    </g>
                )}
                <Tympan cx={C} r={R_INTERIEUR - 4} id={id} />
                <circle cx={C} cy={C} r={R_INTERIEUR} strokeWidth={1} className="text-app-muted" />
                <path data-secteur-allume={roue.rang} d={secteur(C, C, R_INTERIEUR, bord, roue.debut, roue.fin)}
                    fill="currentColor" fillOpacity={0.22} strokeWidth={2} className="text-accent" />
                {Array.from({ length: n }, (_, i) => {
                    const a = point(C, C, R_INTERIEUR, i * pas);
                    const b = point(C, C, R_EXTERIEUR, i * pas);
                    return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={1} className="text-app-muted" />;
                })}
                {/* Les noms, sur le cercle, à l'endroit en haut comme en bas. */}
                <g stroke="none" fill="currentColor" fontSize={nomme ? 14 : 16} fontWeight={600} textAnchor="middle">
                    {Array.from({ length: n }, (_, i) => {
                        const lignes = nomme ? nomPourLaRoue(roue.libelle(i)) : [roue.libelle(i)];
                        const allume = i === roue.rang;
                        const debut = i * pas;
                        const fin = (i + 1) * pas;
                        const enBas = cheminDeTexte(C, C, 1, debut, fin).enBas;
                        /* En haut, les lettres montent vers l'extérieur ; en bas, vers le centre. */
                        /* Des lettres de 14 sur un anneau de 90 à 144 : une ligne centrée sur 117, ou deux. */
                        const rayons = lignes.length === 1
                            ? [enBas ? 122 : 112]
                            : enBas ? [111, 127] : [125, 109];
                        const largeur = (Math.PI * 2 * 117 * pas) / 360 * 0.9;
                        return lignes.map((ligne, j) => {
                            const chemin = cheminDeTexte(C, C, rayons[j], debut, fin);
                            const trop = ligne.length * (nomme ? 7.7 : 9) > largeur;
                            return (
                                <g key={`${i}-${j}`}>
                                    {/* Le chemin n'est qu'un guide : dans `<defs>`, sinon il se peint (capture du 07/12). */}
                                    <defs><path id={`roue-${id}-${i}-${j}`} d={chemin.d} /></defs>
                                    <text className={allume ? 'text-accent' : 'text-app-text'}
                                        {...(trop ? { textLength: largeur, lengthAdjust: 'spacingAndGlyphs' } : {})}>
                                        <textPath href={`#roue-${id}-${i}-${j}`} startOffset="50%">{ligne}</textPath>
                                    </text>
                                </g>
                            );
                        });
                    })}
                </g>
                {plus4 === null ? (
                    /* L'araignée tourne avec l'heure. */
                    <Araignee cx={C} r={R_INTERIEUR - 8} angle={roue.aiguille} />
                ) : (
                    /* Le disque des aspects : ses lignes partent du +4. */
                    <g data-disque={plus4}>
                        <circle cx={C} cy={C} r={R_INTERIEUR - 4} strokeWidth={1} className="text-app-border" />
                        {aspects.filter(a => a.valeur !== '+4').map(a => {
                            const de = surLeDisque(plus4);
                            const vers = surLeDisque(a.heure);
                            const trait = TRAIT[a.valeur];
                            return <line key={`${a.valeur}-${a.heure}`} data-ligne={a.valeur} x1={de.x} y1={de.y} x2={vers.x} y2={vers.y}
                                strokeWidth={trait.epaisseur} strokeDasharray={trait.tirets} strokeLinecap="round" className={trait.teinte} />;
                        })}
                    </g>
                )}
                {/* L'alidade : une règle qui traverse toute la roue, la pointe vers l'heure. */}
                <g data-aiguille="heures" transform={`rotate(${roue.aiguille} ${C} ${C})`} className="text-accent">
                    <line x1={C} y1={C + (R_INTERIEUR - 6)} x2={C} y2={C - (R_INTERIEUR - 6)} strokeWidth={3} strokeLinecap="round" />
                </g>
                <path d={`M ${bout.x} ${bout.y} m -5 0 l 5 -5 l 5 5 l -5 5 Z`} fill="currentColor" className="text-accent" />
                {/* Les pastilles du disque, par-dessus l'alidade : la valeur s'y lit en chiffres. */}
                {aspects.map(a => {
                    const p = surLeDisque(a.heure);
                    return (
                        <g key={`p-${a.valeur}-${a.heure}`} data-aspect={a.valeur} data-heure={a.heure} className={TRAIT[a.valeur].teinte}>
                            <circle cx={p.x} cy={p.y} r={11} fill="var(--app-surface)" strokeWidth={1.5} />
                            <text x={p.x} y={p.y} fill="currentColor" stroke="none" fontSize={11} fontWeight={700}
                                textAnchor="middle" dominantBaseline="central">{a.valeur.replace('-', '−')}</text>
                        </g>
                    );
                })}
                <circle cx={C} cy={C} r={6} fill="var(--app-surface)" strokeWidth={2} className="text-accent" />
            </svg>
            <div className="flex min-w-0 flex-col gap-2">
                {nomme && (
                    <p className="flex items-center gap-3 text-3xl font-semibold leading-tight text-accent">
                        {symboles && (
                            <svg viewBox="0 0 40 40" className="size-12 shrink-0" aria-hidden="true">
                                <Symbole symbole={symboles[roue.rang]} x={20} y={20} taille={36} />
                            </svg>
                        )}
                        {roue.libelle(roue.rang)}
                    </p>
                )}
                <div className="flex items-baseline gap-2 tabular-nums text-app-text">
                    <span className={`${nomme ? 'text-4xl' : 'text-6xl'} font-semibold leading-none`}>{lecture.hh}:{lecture.mm}</span>
                    <span className="text-xl text-app-muted">{lecture.ss}</span>
                </div>
                <p className="text-sm text-app-muted">{lecture.date}</p>
            </div>
        </div>
    );
};

/* ── Le minuteur ─────────────────────────────────────────────────────────── */

const CM = 150;
const R_BORD_M = 134;
const R_TRAITS_M = 124;
const R_ARC_M = 115;
const R_CHIFFRES_M = 102;
const R_TYMPAN_M = 92;

/**
 * **Le minuteur de l'astrolabe** — le même instrument : le limbe porte la
 * durée, 0 en haut, dans le sens des aiguilles (`graduationsDuMinuteur`) ; le
 * temps qui reste est un **arc épais le long du limbe**, de 0 jusqu'à
 * l'alidade ; l'araignée tourne avec elle. Le temps se lit aussi en chiffres
 * (`role="timer"`), et l'alarme par le cadre, pas par la couleur seule (C11).
 */
export const MinuteurAstrolabe: React.FC<{ lecture: LectureDuMinuteur }> = ({ lecture }) => {
    const id = React.useId().replace(/:/g, '');
    const fraction = Math.max(0, Math.min(1, lecture.fraction));
    const angle = fraction * 360;
    const reperes = graduationsDuMinuteur(lecture.duree);
    const bout = point(CM, CM, R_TYMPAN_M - 4, angle);
    const haut = CM - R_BORD_M - 42;
    return (
        <CadreDAlarme alarme={lecture.alarme} className="flex flex-col items-center gap-3 px-6 py-3">
            <p className="text-lg font-semibold uppercase tracking-[0.2em] text-app-text">{lecture.libelle}</p>
            <svg viewBox={`${CM - R_BORD_M - 4} ${haut} ${(R_BORD_M + 4) * 2} ${CM + R_BORD_M + 4 - haut}`} className="w-60 shrink-0"
                aria-hidden="true" stroke="currentColor" fill="none">
                <Suspension cx={CM} haut={CM - R_BORD_M} />
                <circle cx={CM} cy={CM} r={R_BORD_M} strokeWidth={2.5} className="text-app-text" />
                <Graduations cx={CM} r1={R_TRAITS_M} r2={R_BORD_M} nombre={60} tousLes={5} />
                <circle cx={CM} cy={CM} r={R_TRAITS_M} strokeWidth={0.75} className="text-app-muted" />
                <path data-reste={fraction.toFixed(3)} d={arc(CM, CM, R_ARC_M, 0, angle)} strokeWidth={8} strokeLinecap="butt"
                    className={lecture.alarme ? 'text-etat-danger' : 'text-accent'} />
                <g stroke="none" fill="currentColor" fontSize={13} fontWeight={600} textAnchor="middle" className="text-app-text">
                    {reperes.map(({ secondes, libelle }) => {
                        const p = point(CM, CM, R_CHIFFRES_M, lecture.duree > 0 ? (secondes / lecture.duree) * 360 : 0);
                        return <text key={secondes} data-repere={libelle} x={p.x} y={p.y} dominantBaseline="central">{libelle}</text>;
                    })}
                </g>
                <Tympan cx={CM} r={R_TYMPAN_M} id={id} />
                <Araignee cx={CM} r={R_TYMPAN_M - 4} angle={angle} />
                <g data-aiguille="minuteur" data-angle={angle.toFixed(2)} transform={`rotate(${angle} ${CM} ${CM})`}
                    className={lecture.alarme ? 'text-etat-danger' : 'text-accent'}>
                    <line x1={CM} y1={CM + R_TYMPAN_M - 4} x2={CM} y2={CM - (R_TRAITS_M - 2)} strokeWidth={3} strokeLinecap="round" />
                </g>
                <path d={`M ${bout.x} ${bout.y} m -5 0 l 5 -5 l 5 5 l -5 5 Z`} fill="currentColor"
                    className={lecture.alarme ? 'text-etat-danger' : 'text-accent'} />
                <circle cx={CM} cy={CM} r={6} fill="var(--app-surface)" strokeWidth={2} className="text-accent" />
            </svg>
            <p className="tabular-nums">
                <span role="timer" className={`text-4xl font-semibold ${lecture.alarme ? 'text-etat-danger' : 'text-app-text'}`}>{enMinutes(lecture.restant)}</span>
                <span className="text-xl text-app-muted"> / {enMinutes(lecture.duree)}</span>
            </p>
        </CadreDAlarme>
    );
};
