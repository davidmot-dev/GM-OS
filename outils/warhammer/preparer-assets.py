from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/gmos-studio/warhammer/creation-20261231"
GAME = ROOT / "docs/systems/warhammer"
GAME.mkdir(parents=True, exist_ok=True)
raw = Path("C:/Users/david/.codex/generated_images/01a2b441-82d9-7212-a498-1ac3d288e482/exec-0a2868a9-17ad-44c2-b86c-7298815e01bd.png")
im = Image.open(raw).convert("RGB")
native = im.size
crop_height = im.width // 4
top = (im.height - crop_height) // 2
im = im.crop((0, top, im.width, top + crop_height))
# Agrandissement explicitement accepté par David le 31/12/2026.
im = im.resize((2400, 600), Image.Resampling.LANCZOS)
banner = GAME / "Warhammer Band.webp"
assert not banner.exists(), "Ne pas remplacer une bannière existante."
im.save(banner, format="WEBP", quality=88, method=6)
assert banner.stat().st_size <= 500000
for n in [1, 2]:
    page = Image.open(OUT / f"Livre de base_Fiche PJ-{n}.png").convert("RGB")
    page.save(OUT / f"fiche-pj-fond-{n}.webp", format="WEBP", quality=92, method=6)
report = {"source": str(raw), "nativeDimensions": list(native), "crop": [0, top, native[0], top + crop_height],
          "output": str(banner.relative_to(ROOT)), "dimensions": [2400, 600], "bytes": banner.stat().st_size,
          "upscalePercent": round((2400 / native[0] - 1) * 100, 2), "upscaleApprovedByDavid": "2026-12-31"}
(OUT / "banniere-verification.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(report, ensure_ascii=True))
