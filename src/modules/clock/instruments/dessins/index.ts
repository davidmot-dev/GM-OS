import type React from 'react';
import type { FamilleDInstrument } from '../familles';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { HeureTerminal, MinuteurTerminal } from './Terminal';
import { HeureConsole, MinuteurConsole } from './Console';
import { HeureMecaniqueModerne, MinuteurMecaniqueModerne } from './MecaniqueModerne';
import { HeureGousset, MinuteurGousset } from './Gousset';

export interface DessinDeFamille {
    Heure: React.FC<{ lecture: LectureDeLHeure }>;
    Minuteur: React.FC<{ lecture: LectureDuMinuteur }>;
}

/**
 * **Les familles déjà dessinées** — T5 (07/12/2026) : les numériques et les
 * aiguilles. Solaire, Sablier et Astrolabe viennent en T6 ; d'ici là, elles se
 * dessinent comme le neutre, avec les trois thèmes historiques — le jeu reste
 * lisible, il n'a simplement pas encore sa forme.
 */
export const DESSINS: Partial<Record<FamilleDInstrument, DessinDeFamille>> = {
    'terminal': { Heure: HeureTerminal, Minuteur: MinuteurTerminal },
    'console': { Heure: HeureConsole, Minuteur: MinuteurConsole },
    'mecanique-moderne': { Heure: HeureMecaniqueModerne, Minuteur: MinuteurMecaniqueModerne },
    'gousset': { Heure: HeureGousset, Minuteur: MinuteurGousset },
};
