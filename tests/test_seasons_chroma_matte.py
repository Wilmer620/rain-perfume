import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[2] / "rain-website"
sys.path.insert(0, str(ROOT / "work"))

from matte_seasons_asset import matte_image, soft_edge_plate


class ChromaMatteTests(unittest.TestCase):
    def test_removes_key_background_and_decontaminates_transparent_rgb(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp) / "source.png"
            output = Path(temp) / "output.png"
            large = Image.new("RGB", (256, 256), "#ff00ff")
            draw = ImageDraw.Draw(large)
            draw.ellipse((56, 32, 208, 224), fill="#2c8b42")
            large.resize((64, 64), Image.Resampling.LANCZOS).save(source)

            metrics = matte_image(source, output, "ff00ff", low=18, high=105)
            result = Image.open(output).convert("RGBA")
            alpha = result.getchannel("A")

            self.assertEqual(result.getpixel((0, 0)), (0, 0, 0, 0))
            self.assertGreater(alpha.getpixel((32, 32)), 250)
            self.assertGreater(len(np.unique(np.asarray(alpha))), 2)
            self.assertLess(metrics["transparent_nonblack_ratio"], 0.001)
            self.assertIsNotNone(alpha.getbbox())

    def test_soft_plate_fades_every_edge_to_clean_transparency(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp) / "source.png"
            output = Path(temp) / "output.png"
            Image.new("RGB", (100, 80), "#203020").save(source)

            metrics = soft_edge_plate(source, output, min_long_edge=0)
            result = Image.open(output).convert("RGBA")
            self.assertEqual(result.getpixel((0, 0)), (0, 0, 0, 0))
            self.assertGreater(result.getpixel((50, 40))[3], 250)
            self.assertGreater(result.getpixel((10, 40))[3], 0)
            self.assertLess(result.getpixel((10, 40))[3], 255)
            self.assertLess(metrics["transparent_nonblack_ratio"], 0.001)

if __name__ == "__main__":
    unittest.main()


