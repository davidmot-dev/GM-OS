# État et reprise — 16/12/2026 (Claude Code)

## Ce que la session a produit

- **Note du 15/12 complétée** : le correctif « Centre de liaison » (`40c60e69`), les commits
  `e9ae798d` et `f33b2918` (qui étaient encore dits « non commités ») et les deux pushs validés.
- **Le dernier constat ouvert du § 1 bis, traité** : les deux commits du 13/12 partis « sans
  validation » (registre, § 1 bis, entrée du 13/12, suite du 16/12).
  - Ce n'était ni Codex ni un second push : `47dc91a6` et `7d53d05a` sont signés Claude Code. Ils
    ont été commités **pendant** la validation d'un push lancé sur `18bdcf26`, et ce push les a
    emportés.
  - La cause a été reproduite dans un dépôt jetable. Par HTTPS, git confie au transport le **nom**
    de la branche, relu au moment d'envoyer, et pas le commit que le crochet a validé.
  - `scripts/hooks/pre-push` relit maintenant chaque branche après la validation et refuse le
    push si elle a bougé.
  - Nouvel essai `scripts/hooks/pre-push.test.mjs`, qui pousse vers un dépôt nu temporaire :
    `node --test scripts/hooks/pre-push.test.mjs`, 3/3 (rouge avant la correction). Gardes 11/11.
- **Non commité** : `scripts/hooks/pre-push`, `scripts/hooks/pre-push.test.mjs`, le registre, la
  note du 15/12 et celle-ci.

## Par quoi reprendre

Si David le demande : commiter le crochet et son essai (un commit `fix(git)`), puis la
documentation. Le premier push qui suivra passera par le nouveau crochet : ne rien commiter
pendant sa validation, et vérifier par `git ls-remote origin refs/heads/production` qu'il a bien
envoyé ce qu'il annonce.

## Ce qu'il ne faut pas repayer

- **Le message d'un push ne dit pas ce qui est parti.** `0730ff10..18bdcf26` s'affiche même quand
  GitHub reçoit un commit plus récent. Seul `git ls-remote` fait foi.
- **Ne rien commiter pendant qu'un push valide.** Le crochet le refuse désormais, mais au prix
  d'une validation perdue (dix minutes).
- **`python -I` ignore `PYTHONIOENCODING`.** Pour écrire de l'UTF-8 dans la console, utiliser
  `sys.stdout.reconfigure(encoding='utf-8')`.
- **Dans le Bash de l'agent, un chemin `C:/…` dans `PATH` se coupe au deux-points.** Écrire
  `/c/…`.
