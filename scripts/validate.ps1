# validate.ps1 - Local CI Validation Script for GM-OS
$ErrorActionPreference = "Stop"

function Write-Header ($text) {
    Write-Host "`n==================================================" -ForegroundColor Cyan
    Write-Host "  $text" -ForegroundColor Cyan
    Write-Host "==================================================" -ForegroundColor Cyan
}

function Write-Success ($text) {
    Write-Host "  [OK] $text" -ForegroundColor Green
}

function Write-Failure ($text) {
    Write-Host "  [FAIL] $text" -ForegroundColor Red
}

try {
    # 0. Le cerveau (18/12/2026, David : "Oui, ajoute le controle du cerveau a la validation").
    #
    # En tete parce qu'il dure une seconde : un oubli refuse le push tout de suite, pas
    # au bout du quart d'heure des essais. Il verifie les en-tetes des notes de Planning
    # et les liens du cerveau (index, note du jour, pages des jeux et des modules, vues
    # de tableau, sections du registre citees) -- la liste "Tenir le cerveau", a la section 7 de
    # la passation. Ses propres essais passent d'abord : une garde qui ne refuse plus
    # rien ressemblerait a une garde qui marche.
    Write-Header "Etape 0 : Le cerveau (en-tetes des notes et liens)"
    node --test scripts/cerveau/en-tetes-des-notes.test.mjs
    if ($LASTEXITCODE -ne 0) {
        Write-Failure "Les essais du controle du cerveau ont echoue."
        exit 1
    }
    node scripts/cerveau/en-tetes-des-notes.mjs
    if ($LASTEXITCODE -ne 0) {
        Write-Failure "Le cerveau n'est pas a jour : corriger les constats ci-dessus (passation, section 7, Tenir le cerveau)."
        exit 1
    }
    Write-Success "Cerveau a jour."

    # 1. Type Checking
    Write-Header "Etape 1 : Verification du Typage TypeScript"
    npx tsc -b
    if ($LASTEXITCODE -ne 0) {
        Write-Failure "Erreur de typage TypeScript."
        exit 1
    }
    Write-Success "Typage TypeScript valide."

    # 2. Linting
    Write-Header "Etape 2 : Analyse Statique (Linting)"
    npm run lint
    if ($LASTEXITCODE -ne 0) {
        # 07/10/2026 : le parcours global est réparé ; une erreur ne doit plus
        # être annoncée comme une validation réussie avant le push.
        Write-Failure "Le lint global a echoue."
        exit 1
    }
    Write-Success "Linting valide (aucune erreur)."

    # 3. Unit & Integration Tests
    Write-Header "Etape 3 : Execution des Tests Unitaires et d'Integration"
    #
    # `--maxWorkers=4` n'est pas un reglage de confort : sans bride, vitest
    # ouvre autant de processus que la machine a de coeurs, et la suite devient
    # instable ici. Symptome deja paye deux fois -- 263 fichiers rendus en
    # echec sans qu'un seul test ait ete execute, puis, le 2026-09-04, un a
    # deux echecs qui SE DEPLACENT d'une execution a l'autre et disparaissent
    # des qu'on rejoue le fichier seul.
    #
    # Une CI qui echoue au hasard ne dit plus rien : on finit par la croire
    # quand elle passe et par la contourner quand elle bloque. C'est
    # exactement ce qu'il ne faut pas d'un garde-fou pose devant `git push`.
    npx vitest run --maxWorkers=4
    if ($LASTEXITCODE -ne 0) {
        Write-Failure "Des tests ont echoue."
        exit 1
    }
    Write-Success "Tous les tests sont passes avec succes."

    # 4. Production Build
    Write-Header "Etape 4 : Validation du Build de Production"
    npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Failure "Le build de production a echoue."
        exit 1
    }
    Write-Success "Build de production reussi."

    Write-Header "RAPPORT GLOBAL DE VALIDATION"
    Write-Host "  Le code respecte tous les criteres de stabilite de GM-OS v6." -ForegroundColor Green
    Write-Host "  Pret pour l'integration.`n" -ForegroundColor Green
    exit 0

} catch {
    Write-Failure "Une erreur est survenue lors de la validation."
    exit 1
}
