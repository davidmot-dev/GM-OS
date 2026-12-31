from pathlib import Path
import hashlib
import json
import zipfile

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/gmos-studio/warhammer/creation-20261231"
files = sorted(p for p in (ROOT / "docs/systems/warhammer/theme").rglob("*") if p.is_file())
files += [ROOT / "docs/systems/warhammer/Warhammer Band.webp",
          ROOT / "docs/fiches/Warhammer/warhammer-v4-fiche-pj-interactive.html"]
names = ["README.md", "galerie.html", "apercu-ressources.html", "identite-visuelle.txt", "banniere-prompt.txt",
         "banniere-verification.json", "theme-validation.md", "fiche-validation.md", "fiche-recette.json",
         "cles-du-modele.json", "theme-apercu.png", "banniere-entete-54px.png", "banniere-entete-etroit.png",
         "fiche-page-1-zones.png", "fiche-page-2-zones.png", "fiche-page-1-remplie.png", "fiche-page-2-remplie.png",
         "fiche-tablette.png"]
files += [OUT / name for name in names]
assert all(p.is_file() for p in files)
sources = [{"file": p.name, "bytes": p.stat().st_size, "sha256": hashlib.sha256(p.read_bytes()).hexdigest()}
           for p in sorted((ROOT / "docs/Reference/_Warhammer").glob("*")) if p.is_file()]
(OUT / "sources-verification.json").write_text(json.dumps(sources, ensure_ascii=False, indent=2), encoding="utf-8")
files.append(OUT / "sources-verification.json")
archive = OUT / "Warhammer-GMOS-Studio.zip"
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as z:
    for file in files:
        z.write(file, file.relative_to(ROOT).as_posix())
    z.writestr("LISEZ-MOI.txt", "Warhammer — GM-OS Studio — 31/12/2026\n\nL’archive conserve l’arborescence relative du dépôt.\nOuvrir output/gmos-studio/warhammer/creation-20261231/galerie.html pour voir les quatre livrables.\nLe HTML de la fiche se trouve dans docs/fiches/Warhammer/.\nLe thème et la bannière se trouvent dans docs/systems/warhammer/.\nCette archive ne modifie aucun réglage de GM-OS. Voir le README de livraison pour l’intégration.\n")
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert all(z.read(p.relative_to(ROOT).as_posix()) == p.read_bytes() for p in files)
print(json.dumps({"archive": str(archive.relative_to(ROOT)), "files": len(files)+1, "bytes": archive.stat().st_size,
                  "sha256": hashlib.sha256(archive.read_bytes()).hexdigest(), "verified": True}, ensure_ascii=True))
