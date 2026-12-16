# lancer-la-recette.ps1 — la recette automatique de GM-OS, d'un seul geste.
#
# Demande de David, 16/12/2026 : « fais les tests UAT avec Playwright et donne-moi un guide pour
# être plus efficace ». Le guide : documentation/Planning/2026-12-16-guide-des-essais.md.
#
# Ce que fait le script :
#   1. construit l'application (npm run build) — un essai e2e lit dist/, pas src/ ;
#   2. lance les essais de recette des chantiers livrés (liste $Essais ci-dessous), avec une
#      instance JETABLE de GM-OS : ni tes campagnes ni %APPDATA%\gm-os-v5 ne sont touchées, et
#      GM-OS peut rester ouvert (les essais évitent les ports 3001/3002) ;
#   3. envoie toutes les captures dans output\recette\<date-heure>\ (hors du dépôt), jamais dans
#      documentation\ : une recette ne doit pas modifier les guides ;
#   4. ajoute les écrans de référence SEULEMENT si le Zenbook (1440×900) est l'écran principal —
#      sinon ils échouent tous sur la taille, sans rien dire du code ;
#   5. écrit le journal et le rapport HTML dans le même dossier, et dit où les lire.
#
# Usage (PowerShell, à la racine du dépôt) :
#   .\scripts\lancer-la-recette.ps1               tout
#   .\scripts\lancer-la-recette.ps1 -SansBuild    sans reconstruire (rien n'a changé dans src/)
#   .\scripts\lancer-la-recette.ps1 -Filtre Malefices   seulement les essais dont le nom contient « Malefices »

param(
    [switch]$SansBuild,
    [string]$Filtre = ''
)

$ErrorActionPreference = 'Stop'
$racine = Split-Path -Parent $PSScriptRoot
Set-Location $racine

# Chaque essai, avec le chantier du registre qu'il couvre (documentation/Planning/2026-08-23-chantiers-gares.md).
$Essais = @(
    @{ Fichier = 'e2e/carteProjeteeEtEchos.spec.ts';        Chantier = '287 · grille, volume et zones projetés ; échos des fenêtres' },
    @{ Fichier = 'e2e/relaisEntreFenetres.spec.ts';         Chantier = '287 · relais entre fenêtres' },
    @{ Fichier = 'e2e/projecteur.spec.ts';                  Chantier = '287 · projecteur' },
    @{ Fichier = 'e2e/inventaireDesChiffres.spec.ts';       Chantier = '288 · taille des chiffres' },
    @{ Fichier = 'e2e/calendrierSurLaTablette.spec.ts';     Chantier = '286 · calendrier sur la tablette' },
    @{ Fichier = 'e2e/calendrierReveDeDragon.spec.ts';      Chantier = '286 · calendrier de Rêve de Dragon' },
    @{ Fichier = 'e2e/clockOsParCampagne.spec.ts';          Chantier = '285 · Clock-OS par campagne' },
    @{ Fichier = 'e2e/clockSuitLeCosm.spec.ts';             Chantier = '267 · Clock-OS suit le Cosm de Torg' },
    @{ Fichier = 'e2e/mapOs.spec.ts';                       Chantier = '284 · Map-OS' },
    @{ Fichier = 'e2e/capturesEchelleDesCartes.spec.ts';    Chantier = '284 · échelle des cartes' },
    @{ Fichier = 'e2e/capturesDuGuideMapOs.spec.ts';        Chantier = '284 · guide de Map-OS (pilote Pendragon)' },
    @{ Fichier = 'e2e/jetsDemandesEtCaches.spec.ts';        Chantier = 'jets demandés et cachés' },
    @{ Fichier = 'e2e/jetDeMaleficesSurLaTablette.spec.ts'; Chantier = '§ 1 bis 16/12 · Maléfices sur la tablette' },
    @{ Fichier = 'e2e/capturesDesGuidesDesJoueurs.spec.ts'; Chantier = 'guides des joueurs (une tablette par jeu)' }
)

$horodatage = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$sortie = Join-Path $racine "output\recette\$horodatage"
New-Item -ItemType Directory -Force -Path $sortie | Out-Null

# Les captures qui iraient sinon dans documentation\ partent dans le dossier de la recette.
$env:GMOS_SORTIE_CAPTURES_JOUEURS   = Join-Path $sortie 'guides-des-joueurs'
$env:GMOS_SORTIE_CAPTURES_ECHELLE   = Join-Path $sortie 'echelle-des-cartes'
$env:GMOS_SORTIE_CAPTURES_GUIDE_MAP = Join-Path $sortie 'guide-map-os'
$env:GMOS_SORTIE_INVENTAIRE         = Join-Path $sortie 'inventaire-des-chiffres'
$env:GMOS_INVENTAIRE_ETIQUETTE      = 'recette'
$env:PLAYWRIGHT_HTML_OUTPUT_DIR     = Join-Path $sortie 'rapport'
$env:PLAYWRIGHT_HTML_OPEN           = 'never'
# Un shell d'agent peut porter cette variable : Electron démarrerait alors comme Node.
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue

# Le Zenbook en principal ? Alors les écrans de référence ont un sens.
Add-Type -AssemblyName System.Windows.Forms
$principal = [System.Windows.Forms.Screen]::PrimaryScreen
$zenbook = $principal.Bounds.Width -eq 1440 -and $principal.Bounds.Height -eq 900
if ($zenbook) {
    $Essais += @{ Fichier = 'e2e/ecransDeReference.spec.ts'; Chantier = '288 · écrans de référence (Centre de liaison, tableau de bord…)' }
}

$choisis = @($Essais | Where-Object { -not $Filtre -or $_.Fichier -like "*$Filtre*" })
if ($choisis.Count -eq 0) { Write-Host "Aucun essai ne contient « $Filtre »." -ForegroundColor Red; exit 2 }

Write-Host ''
Write-Host '=== Recette automatique de GM-OS ===' -ForegroundColor Cyan
Write-Host "Dossier : $sortie"
if ($zenbook) {
    Write-Host 'Écran principal : le Zenbook — les écrans de référence sont inclus.' -ForegroundColor Green
} else {
    Write-Host ("Écran principal : {0} ({1}×{2}) — écrans de référence SAUTÉS. Mets le Zenbook en principal pour les avoir." -f $principal.DeviceName, $principal.Bounds.Width, $principal.Bounds.Height) -ForegroundColor Yellow
}
foreach ($e in $choisis) { Write-Host ("  • {0,-42} {1}" -f (Split-Path $e.Fichier -Leaf), $e.Chantier) }
Write-Host ''

# PowerShell 5.1 change chaque ligne que Node écrit sur sa sortie d'erreur (un avertissement de
# Vite, de Playwright) en erreur PowerShell : sous « Stop », la recette mourait à la première,
# en pleine construction (16/12). Seul le code de retour de la commande décide.
$ErrorActionPreference = 'Continue'

if (-not $SansBuild) {
    Write-Host '--- Construction (npm run build) ---' -ForegroundColor Cyan
    npm run build *> (Join-Path $sortie 'build.log')
    if ($LASTEXITCODE -ne 0) {
        Write-Host "La construction a échoué : voir $(Join-Path $sortie 'build.log')" -ForegroundColor Red
        exit 1
    }
    Write-Host 'Construction faite.' -ForegroundColor Green
}

Write-Host '--- Essais ---' -ForegroundColor Cyan
$journal = Join-Path $sortie 'journal.txt'
# Un tableau passé tel quel : `@x` sur une chaîne seule l'éclate en lettres, et chaque lettre
# devient un filtre de Playwright — les 868 essais partent (constaté le 16/12).
[string[]]$fichiers = @($choisis | ForEach-Object { $_.Fichier })
npx playwright test $fichiers --reporter=list,html 2>&1 | Tee-Object -FilePath $journal
$code = $LASTEXITCODE

Write-Host ''
if ($code -eq 0) {
    Write-Host '✅ Recette automatique : tout est vert.' -ForegroundColor Green
} else {
    Write-Host '❌ Au moins un essai a échoué. Ouvre le rapport : il montre la capture et la trace de chaque échec.' -ForegroundColor Red
}
Write-Host "Journal  : $journal"
Write-Host "Rapport  : npx playwright show-report `"$($env:PLAYWRIGHT_HTML_OUTPUT_DIR)`""
Write-Host "Captures : $sortie"
Write-Host 'Reste à faire à la main : la partie « À l''œil » du guide des essais.'
exit $code
