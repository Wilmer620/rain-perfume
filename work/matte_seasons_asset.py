import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image


def parse_hex(value: str) -> np.ndarray:
    value = value.strip().lstrip("#")
    if len(value) != 6:
        raise ValueError("key colour must be six hexadecimal digits")
    return np.array([int(value[index:index + 2], 16) for index in (0, 2, 4)], dtype=np.float32)


def matte_image(source: Path, output: Path, key_hex: str, low: float = 18, high: float = 105) -> dict:
    key = parse_hex(key_hex)
    with Image.open(source) as image:
        rgb = np.asarray(image.convert("RGB"), dtype=np.float32)
    distance = np.linalg.norm(rgb - key, axis=2)
    alpha = np.clip((distance - low) / (high - low), 0, 1)
    alpha[alpha < 0.015] = 0
    alpha[alpha > 0.985] = 1
    safe_alpha = np.maximum(alpha[:, :, None], 1 / 255)
    foreground = (rgb - (1 - alpha[:, :, None]) * key) / safe_alpha
    foreground = np.clip(foreground, 0, 255)
    foreground[alpha == 0] = 0
    rgba = np.dstack((foreground.astype(np.uint8), np.round(alpha * 255).astype(np.uint8)))
    output.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(output, optimize=True)
    transparent = rgba[:, :, 3] == 0
    nonblack = (rgba[:, :, :3][transparent].max(axis=1) > 0).mean() if transparent.any() else 0.0
    bbox = Image.fromarray(rgba[:, :, 3]).getbbox()
    return {
        "source": str(source),
        "output": str(output),
        "key": key_hex,
        "bbox": list(bbox) if bbox else None,
        "transparent_nonblack_ratio": float(nonblack),
        "partial_alpha": int(((rgba[:, :, 3] > 0) & (rgba[:, :, 3] < 255)).sum()),
    }


def soft_edge_plate(source: Path, output: Path, transparent_border: float = 0.06, fade_end: float = 0.16,
                    min_long_edge: int = 1536) -> dict:
    with Image.open(source) as image:
        image = image.convert("RGBA")
        if max(image.size) < min_long_edge:
            scale = min_long_edge / max(image.size)
            image = image.resize(tuple(round(dimension * scale) for dimension in image.size), Image.Resampling.LANCZOS)
        rgba = np.asarray(image, dtype=np.float32).copy()
    height, width = rgba.shape[:2]
    x = np.minimum(np.arange(width), np.arange(width)[::-1]) / width
    y = np.minimum(np.arange(height), np.arange(height)[::-1]) / height
    edge_distance = np.minimum(y[:, None], x[None, :])
    fade = np.clip((edge_distance - transparent_border) / (fade_end - transparent_border), 0, 1)
    fade = fade * fade * (3 - 2 * fade)
    alpha = (rgba[:, :, 3] / 255) * fade
    alpha[alpha < 0.01] = 0
    alpha[alpha > 0.99] = 1
    rgba[:, :, 3] = np.round(alpha * 255)
    rgba[alpha == 0, :3] = 0
    result = rgba.astype(np.uint8)
    output.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(result, "RGBA").save(output, optimize=True)
    transparent = result[:, :, 3] == 0
    nonblack = (result[:, :, :3][transparent].max(axis=1) > 0).mean() if transparent.any() else 0.0
    bbox = Image.fromarray(result[:, :, 3]).getbbox()
    return {
        "source": str(source),
        "output": str(output),
        "bbox": list(bbox) if bbox else None,
        "transparent_nonblack_ratio": float(nonblack),
        "partial_alpha": int(((result[:, :, 3] > 0) & (result[:, :, 3] < 255)).sum()),
    }

def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--key", required=True)
    parser.add_argument("--low", type=float, default=18)
    parser.add_argument("--high", type=float, default=105)
    args = parser.parse_args()
    print(json.dumps(matte_image(args.source, args.output, args.key, args.low, args.high), ensure_ascii=False))


if __name__ == "__main__":
    main()

