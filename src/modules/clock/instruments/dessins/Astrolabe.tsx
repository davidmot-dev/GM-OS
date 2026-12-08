import React from 'react';
import type { LectureDeLHeure } from '../lectures';
import { aspectsDuDisque, nomPourLaRoue, roueDesHeures, type AspectDuDisque } from '../lectures';
import { cheminDeTexte, point, secteur } from './geometrie';
import { symbolesDesHeures, type SymboleDHeure } from '../symboles/heuresDraconiques';

/**
 * **Famille Astrolabe et roue** — Nephilim, Pendragon, Rêve de Dragon (§ 331,
 * T6). Planche Stitch « Rêve de Dragon » gardée par David le 07/12 : une roue
 * des heures où **chaque heure nommée a son secteur**, dans l'ordre du
 * calendrier, une alidade qui montre l'heure en cours, l'araignée de l'astrolabe
 * au centre. Le minuteur est le sablier de la famille Sablier (§ 3 bis).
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
    const bord = symboles ? R_SYMBOLES : R_EXTERIEUR + 6;
    const cadre = bord + 4;
    const reglage = lecture.disque ?? 'heure';
    const plus4 = symboles && reglage !== 'aucun' ? (reglage === 'heure' ? roue.rang : reglage) : null;
    const aspects = plus4 === null ? [] : aspectsDuDisque(plus4);
    const surLeDisque = (heure: number) => point(C, C, R_DISQUE, (heure + 0.5) * pas);
    return (
        <div className="flex items-center gap-8">
            <svg viewBox={`${C - cadre} ${C - cadre} ${cadre * 2} ${cadre * 2}`} className="size-80 shrink-0" aria-hidden="true" stroke="currentColor" fill="none">
                <circle cx={C} cy={C} r={bord} strokeWidth={2.5} className="text-app-text" />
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
                    /* L'araignée : cercles et étoiles fixes. */
                    <g>
                        <circle cx={C} cy={C} r={70} strokeWidth={1} className="text-app-border" />
                        <circle cx={C} cy={C - 18} r={44} strokeWidth={0.75} strokeDasharray="3 3" className="text-app-muted" />
                        {[30, 110, 200, 290].map(a => {
                            const p = point(C, C, 58, a);
                            return <circle key={a} cx={p.x} cy={p.y} r={2.5} fill="currentColor" className="text-app-muted" />;
                        })}
                    </g>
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
                {/* L'alidade : une règle qui traverse la roue, la pointe vers l'heure. */}
                <g data-aiguille="heures" transform={`rotate(${roue.aiguille} ${C} ${C})`} className="text-accent">
                    <line x1={C} y1={C + 30} x2={C} y2={C - (R_INTERIEUR - 6)} strokeWidth={3} strokeLinecap="round" />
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
