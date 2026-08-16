from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "gallery" / "seasons"
SCALES = {"spring": 1.01, "summer": 1.075, "autumn": 1.075, "winter": 1.09}
WRAPPER = (178, 300)


def contain_size(source, target):
    ratio = min(target[0] / source[0], target[1] / source[1])
    return source[0] * ratio, source[1] * ratio


visible_heights = {}
for season, scale in SCALES.items():
    path = ASSETS / f"seasons-{season}.png"
    with Image.open(path) as image:
        assert image.mode == "RGBA", f"{path.name}: expected RGBA"
        assert image.size == (1024, 1536), f"{path.name}: unexpected size {image.size}"
        alpha = image.getchannel("A")
        bbox = alpha.getbbox()
        assert bbox, f"{path.name}: empty alpha"
        corners = [alpha.getpixel((0, 0)), alpha.getpixel((1023, 0)), alpha.getpixel((0, 1535)), alpha.getpixel((1023, 1535))]
        assert corners == [0, 0, 0, 0], f"{path.name}: non-transparent corner"
        _, rendered_height = contain_size(image.size, WRAPPER)
        visible = (bbox[3] - bbox[1]) / image.height * rendered_height * scale
        visible_heights[season] = round(visible, 2)

spread = max(visible_heights.values()) - min(visible_heights.values())
assert spread <= 4, f"visible-height spread too large: {spread:.2f}px"
print({"wrapper": WRAPPER, "visible_heights": visible_heights, "spread_px": round(spread, 2), "rgba_corners": "transparent"})
