import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSET_ROOT = ROOT / "gallery" / "seasons" / "assets" / "ingredients"
MANIFEST = ASSET_ROOT / "manifest.json"


def metrics(path: Path) -> dict:
    with Image.open(path) as image:
        rgba = np.asarray(image.convert("RGBA"))
        alpha = rgba[:, :, 3]
        rgb = rgba[:, :, :3]
        bbox = Image.fromarray(alpha).getbbox()
        width, height = image.size
        partial = (alpha > 0) & (alpha < 255)
        transparent = alpha == 0
        bright = rgb.mean(axis=2) > 220
        nonblack_transparent = (rgb[transparent].max(axis=1) > 0).mean() if transparent.any() else 0.0
        occupancy = 0.0 if not bbox else ((bbox[2] - bbox[0]) * (bbox[3] - bbox[1])) / (width * height)
        return {
            "format": image.format,
            "mode": image.mode,
            "size": [width, height],
            "bbox": list(bbox) if bbox else None,
            "occupancy": round(float(occupancy), 4),
            "partial_alpha": int(partial.sum()),
            "bright_partial_ratio": round(float((partial & bright).sum() / max(1, partial.sum())), 4),
            "transparent_nonblack_ratio": round(float(nonblack_transparent), 6),
            "corners": [int(alpha[0, 0]), int(alpha[0, -1]), int(alpha[-1, 0]), int(alpha[-1, -1])],
        }


def validate_asset(path: Path) -> dict:
    data = metrics(path)
    failures = []
    width, height = data["size"]
    bbox = data["bbox"]
    if data["format"] != "PNG": failures.append("format must be PNG")
    if data["mode"] != "RGBA": failures.append("mode must be RGBA")
    if max(width, height) < 1536: failures.append("long edge must be at least 1536px")
    if data["corners"] != [0, 0, 0, 0]: failures.append("all corners must be transparent")
    if bbox is None: failures.append("alpha subject is empty")
    else:
        bbox_width, bbox_height = bbox[2] - bbox[0], bbox[3] - bbox[1]
        if bbox_width / width < 0.18: failures.append("alpha bbox width below 18%")
        if bbox_height / height < 0.18: failures.append("alpha bbox height below 18%")
        if not 0.12 <= data["occupancy"] <= 0.78: failures.append("alpha bbox occupancy outside 12%-78%")
    if data["transparent_nonblack_ratio"] >= 0.001: failures.append("transparent RGB contamination exceeds 0.1%")
    data["file"] = path.name
    data["failures"] = failures
    return data


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--allow-missing", action="store_true")
    args = parser.parse_args()
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    failed = False
    for asset in manifest["assets"]:
        path = ASSET_ROOT / asset["filename"]
        if not path.exists():
            print(json.dumps({"file": path.name, "missing": True}, ensure_ascii=False))
            failed = failed or not args.allow_missing
            continue
        result = validate_asset(path)
        print(json.dumps(result, ensure_ascii=False))
        failed = failed or bool(result["failures"])
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
