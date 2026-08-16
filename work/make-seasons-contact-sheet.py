from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "Documents" / "ChatGPT" / "rain网站" / "outputs"
OUTPUT = SOURCE / "seasons-final-contact-sheet.png"

ITEMS = [
    ("seasons-final-01-intro.png", "01  入场序章"),
    ("seasons-final-02-spring.png", "02  春生 · 橙花/铃兰/白茶/蕨"),
    ("seasons-final-03-summer.png", "03  夏长 · 无花果/杜松/紫藤"),
    ("seasons-final-04-autumn.png", "04  秋收 · 桂花/红茶/纸莎草"),
    ("seasons-final-05-winter.png", "05  冬藏 · 焚香/霜晶/树脂"),
    ("seasons-final-05-orbit.png", "06  四瓶真实椭圆公转"),
    ("seasons-final-06-summer-focus.png", "07  夏之长聚焦"),
    ("seasons-final-07-collection-focus.png", "08  典藏 · 四季凝聚之答"),
    ("seasons-final-08-reduced.png", "09  减少动态替代状态"),
]

cell_w, cell_h = 520, 350
sheet = Image.new("RGB", (cell_w * 3, cell_h * 3), "#111310")
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 16)

for index, (name, label) in enumerate(ITEMS):
    image = Image.open(SOURCE / name).convert("RGB")
    image.thumbnail((480, 300), Image.Resampling.LANCZOS)
    column, row = index % 3, index // 3
    x = column * cell_w + (cell_w - image.width) // 2
    y = row * cell_h + 14
    sheet.paste(image, (x, y))
    draw.text((column * cell_w + 20, y + image.height + 14), label, font=font, fill="#e8ddc4")

sheet.save(OUTPUT, optimize=True)
print(OUTPUT)


