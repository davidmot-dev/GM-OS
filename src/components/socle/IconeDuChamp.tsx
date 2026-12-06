import React from 'react';
import { Award, Brain, Heart, HeartHandshake, type LucideIcon } from 'lucide-react';
import { Icone } from './Icone';
import { iconeValide } from '../../theme/iconesDesChamps';

/**
 * **L'icône d'un champ de fiche** — registre § 322, 06/12/2026.
 *
 * David, sur les notions de jeu absentes du contrat : « Les trois noms propres aux
 * jeux », « Partout où le champ s'affiche », « Le pilote le déclare ». Le champ porte
 * `icone` (`SheetField.icone`) ; chaque endroit qui écrit son libellé pose ce composant
 * devant. Le thème du jeu fournit le dessin (`icones.json`) ; sans lui, l'icône de
 * GM-OS ci-dessous. Un nom absent, ou hors du § 9, n'affiche **rien** : la Forge le
 * signale (`controlesDuPilote`), l'écran ne casse pas. La règle du nom : `theme/iconesDesChamps.ts`.
 */
/** Les icônes de GM-OS pour les notions qu'un champ peut porter. Un nom du § 9 sans repli ne s'affiche qu'avec le dessin du thème. */
const REPLIS_DES_NOTIONS: Readonly<Record<string, LucideIcon>> = {
    sante: Heart,
    'sante-mentale': Brain,
    humanite: HeartHandshake,
    promotion: Award,
};

export const IconeDuChamp: React.FC<{ nom?: string; taille?: number; className?: string }> = ({ nom, taille = 12, className = '' }) => {
    const valide = iconeValide(nom);
    if (!valide) return null;
    const Repli = REPLIS_DES_NOTIONS[valide];
    const classe = `mr-1 align-[-0.125em] ${className}`;
    return (
        <span data-icone-du-champ={valide} className="inline">
            <Icone nom={valide} taille={taille} className={classe}
                repli={Repli ? <Repli size={taille} aria-hidden="true" className={`inline-block shrink-0 ${classe}`} /> : null} />
        </span>
    );
};
