import type React from 'react';
import type { FamilleDInstrument } from '../familles';
import type { LectureDeLHeure, LectureDuMinuteur } from '../lectures';
import { HeureTerminal, MinuteurTerminal } from './Terminal';
import { HeureConsole, MinuteurConsole } from './Console';
import { HeureMecaniqueModerne, MinuteurMecaniqueModerne } from './MecaniqueModerne';
import { HeureGousset, MinuteurGousset } from './Gousset';
import { HeureSolaire, MinuteurClepsydre } from './Solaire';
import { HeureSablier, MinuteurSablier } from './Sablier';
import { HeureAstrolabe, MinuteurAstrolabe } from './Astrolabe';

export interface DessinDeFamille {
    Heure: React.FC<{ lecture: LectureDeLHeure }>;
    Minuteur: React.FC<{ lecture: LectureDuMinuteur }>;
}

/**
 * **Les familles dessinées** — T5 (07/12/2026) : les numériques et les
 * aiguilles ; T6 (même jour) : Solaire, Sablier, Astrolabe. Seul le neutre
 * garde les trois thèmes historiques de `ClockVisualizer`.
 */
export const DESSINS: Partial<Record<FamilleDInstrument, DessinDeFamille>> = {
    'terminal': { Heure: HeureTerminal, Minuteur: MinuteurTerminal },
    'console': { Heure: HeureConsole, Minuteur: MinuteurConsole },
    'mecanique-moderne': { Heure: HeureMecaniqueModerne, Minuteur: MinuteurMecaniqueModerne },
    'gousset': { Heure: HeureGousset, Minuteur: MinuteurGousset },
    'solaire': { Heure: HeureSolaire, Minuteur: MinuteurClepsydre },
    'sablier': { Heure: HeureSablier, Minuteur: MinuteurSablier },
    // Son propre minuteur depuis le 08/12 (David : « l'astrolab ne ressemble pas vraiment à un astrolab ») ;
    // il reprenait le sablier de la famille Sablier (§ 3 bis du dossier).
    'astrolabe': { Heure: HeureAstrolabe, Minuteur: MinuteurAstrolabe },
};
