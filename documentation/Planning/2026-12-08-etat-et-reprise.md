# État et reprise — 08/12/2026

> Claude Code. Chantier du jour : Clock-OS, instruments visuels par famille de jeu (registre § 331,
> [dossier](2026-12-05-clock-os-instruments-par-pilote.md)). **Clos le 08/12** : David, « 1. ok
> 2. ok 3. j'approuve les planche et les associations de Torgs ».

## Ce que la session a produit

- **T6 à T14 du chantier** (`f34aab44`, `74b9011c`, `8d5ce65d`, `655eaa69`) : familles dessinées,
  jauges réservoir et secteurs, galeries à aperçus, instruments sur les tablettes et au Player Hub,
  variantes de Torg par Cosm, mesures hors ligne, mouvement réduit et endurance
  (`e2e/mesuresDeClockOs.spec.ts`), manuel des instruments.
- **L'astrolabe redessiné** (`fbcda47f`, `030a7edd`) après « l'astrolab ne ressemble pas vraiment
  à un astrolab » : planche Stitch d'abord, puis suspension, limbe, tympan, araignée ; minuteur à
  lui (`MinuteurAstrolabe`).
- **Retouches après l'essai sur la Fire** :
  - `6d5690f2` : la vue Direct sans cadre vide quand rien n'est projeté (`HubDirect.tsx`) ;
    l'alarme du minuteur entière (`AjusteALaPlace`, marge `p-4`) ; l'Écran de table dessine
    l'horloge et le minuteur choisis (`dessinsDepuisLHorloge`, `AjusteALaPlace remplir`) ;
  - `39cbd3a0` : les horloges de tension de l'Écran de table sous leur forme (`NarrativeClock`) ;
  - `73504a64` : l'interrupteur « Sur l'afficheur de table » devient « Sur l'Ulanzi » ;
  - `f315f225` : sur la tablette, les jauges ont leur ligne sous les instruments, à 72 px.
- **Clock-OS suit le Cosm en cours de Torg** (registre § 332, non commité à l'écriture de cette
  note) : `familleDuJeuEtDuCosm`, posé par le `Shell` ; e2e `clockSuitLeCosm.spec.ts`. Le pilote
  écrit Terre Prime `prime-terre` : alias côté Clock-OS.

## Par quoi reprendre

1. Ajouter la **ligne Clock-OS** à la synthèse des pilotes
   (`2026-10-20-ameliorations-tous-les-pilotes.md`, § « Améliorations communes ») : fichier modifié
   par un autre agent toute la journée, non touché.
2. Le **calendrier aux tablettes et à l'Écran de table** (§ 1 bis du 08/12) : `segmentDesHorloges`
   ne porte ni `calendars` ni `activeCalendarId` ; la roue de Rêve de Dragon y porte des chiffres.

## Ce qu'il ne faut pas repayer

- **Une jauge cachée aux joueurs n'apparaît nulle part chez eux**, Écran de table compris.
  « Sur l'Ulanzi » ne vaut que pour l'afficheur 32 × 8 ; son ancien nom faisait croire le contraire.
- **L'Écran de table a son propre rendu** (`EcranDeTable.tsx`), alimenté par
  `composerLEcranDeTable` : ce qui est ajouté aux tablettes (`HubHorlogesPubliques`) ne l'atteint
  pas tout seul.
- **`AjusteALaPlace` cache ce qui dépasse** : un dessin qui déborde (contour d'alarme, halo) se
  mesure avec sa marge, ou laisse son SVG en `overflow-visible`.
- **Le push valide le dossier de travail** : ne rien écrire dans `src/` pendant qu'il tourne
  (préparer la modification dans un script, l'appliquer après).
- En `npm run dev`, la Fire s'ouvre sur `http://192.168.0.211:5173/?window=tablet&sync=3001` ;
  le port 4100 est celui des instances jetables des essais.
