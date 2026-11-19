#!/usr/bin/env python3
"""Generate crisp 1200x630 Open Graph cover image (src/assets/og-cover.png)."""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "og-cover.png"

SCALE = 2
W, H = 1200 * SCALE, 630 * SCALE

BG = "#FBF7F0"
BORDER = "#DFD4C2"
CRIMSON = "#A63D2D"
ORBIT = "#E9E0D0"
CREAM = "#FFFCF6"
PILL_BG = "#EBF2EE"
PILL_TEXT = "#3A5F55"
INK = "#1F1B18"
SUB_INK = "#544B43"
FOOT_INK = "#5C534B"

GEORGIA_BOLD = "/System/Library/Fonts/Supplemental/Georgia Bold.ttf"
GEORGIA = "/System/Library/Fonts/Supplemental/Georgia.ttf"
HELVETICA_NEUE = "/System/Library/Fonts/HelveticaNeue.ttc"


def load_font(path: str, size: int, index: int = 0) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size * SCALE, index=index)


def main() -> None:
    OUT.parent.mkdir(parents=True, exist_ok=True)
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    # Subtle concentric celestial orbit arcs on the right half
    cx, cy = int(990 * SCALE), int(300 * SCALE)
    for r, w in [(125, 2), (205, 2), (295, 2), (390, 2)]:
        rs = r * SCALE
        bbox = [cx - rs, cy - rs, cx + rs, cy + rs]
        draw.ellipse(bbox, outline=ORBIT, width=w * SCALE)

    # Subtle celestial crosshairs + compass tick dots on right orbit
    tick_r = 295 * SCALE
    tick_len = 16 * SCALE
    draw.line([(cx - tick_r - tick_len, cy), (cx + tick_r + tick_len, cy)], fill=ORBIT, width=2 * SCALE)
    draw.line([(cx, cy - tick_r - tick_len), (cx, cy + tick_r + tick_len)], fill=ORBIT, width=2 * SCALE)
    for dr in [125 * SCALE, 205 * SCALE, 295 * SCALE]:
        dot_r = 4 * SCALE
        draw.ellipse([cx - dot_r, cy - dr - dot_r, cx + dot_r, cy - dr + dot_r], fill="#DFD4C2")
        draw.ellipse([cx + dr - dot_r, cy - dot_r, cx + dr + dot_r, cy + dot_r], fill="#DFD4C2")

    # Subtle outer border and top 8px crimson rule
    draw.rectangle([0, 0, W - 1, H - 1], outline=BORDER, width=2 * SCALE)
    draw.rectangle([0, 0, W, 8 * SCALE], fill=CRIMSON)

    pad_x = 76 * SCALE

    # Top-left geometric vermilion Celestial Compass emblem (74x74)
    emblem_size = 74 * SCALE
    ex, ey = pad_x, 68 * SCALE
    draw.rounded_rectangle([ex, ey, ex + emblem_size, ey + emblem_size], radius=16 * SCALE, fill=CRIMSON)

    # Inner ring & 4-point compass star matching favicon SVG proportions (scale from 28 -> 74)
    k = emblem_size / 28.0
    draw.ellipse(
        [ex + (14 - 9.6) * k, ey + (14 - 9.6) * k, ex + (14 + 9.6) * k, ey + (14 + 9.6) * k],
        outline=CREAM,
        width=max(2, int(1.4 * k)),
    )
    star_pts = [
        (ex + 14 * k, ey + 4.2 * k),
        (ex + 16.1 * k, ey + 11.9 * k),
        (ex + 23.8 * k, ey + 14 * k),
        (ex + 16.1 * k, ey + 16.1 * k),
        (ex + 14 * k, ey + 23.8 * k),
        (ex + 11.9 * k, ey + 16.1 * k),
        (ex + 4.2 * k, ey + 14 * k),
        (ex + 11.9 * k, ey + 11.9 * k),
    ]
    draw.polygon(star_pts, fill="#B95D4F", outline=CREAM, width=max(2, int(1.2 * k)))
    draw.rectangle(
        [ex + 12.2 * k, ey + 12.2 * k, ex + 15.8 * k, ey + 15.8 * k],
        fill=CREAM,
    )

    # Pill badge beside emblem
    pill_font = load_font(HELVETICA_NEUE, 16, index=1)  # Medium/Bold weight in HelveticaNeue
    pill_text = "ZERO EMAIL WALL · TRUE SOLAR TIME VERIFIED"
    px = ex + emblem_size + 24 * SCALE
    p_bbox = draw.textbbox((0, 0), pill_text, font=pill_font)
    tw, th = p_bbox[2] - p_bbox[0], p_bbox[3] - p_bbox[1]
    pill_pad_x, pill_pad_y = 20 * SCALE, 11 * SCALE
    pw, ph = tw + pill_pad_x * 2, th + pill_pad_y * 2
    py = ey + (emblem_size - ph) // 2
    draw.rounded_rectangle([px, py, px + pw, py + ph], radius=ph // 2, fill=PILL_BG, outline="#D4E2DA", width=1 * SCALE)
    draw.text((px + pill_pad_x - p_bbox[0], py + pill_pad_y - p_bbox[1]), pill_text, font=pill_font, fill=PILL_TEXT)

    # Main Headline
    h1_font = load_font(GEORGIA_BOLD, 64)
    h1_text = "Soren Saju & Oracle Lab"
    h1_y = 204 * SCALE
    draw.text((pad_x, h1_y), h1_text, font=h1_font, fill=INK)

    # Subtitle
    sub_font = load_font(GEORGIA, 27)
    sub_line1 = "Korean Four Pillars · Dual-Chart Synastry"
    sub_line2 = "City Relocation Map · Classic I Ching Reflection"
    draw.text((pad_x, 304 * SCALE), sub_line1, font=sub_font, fill=SUB_INK)
    draw.text((pad_x, 348 * SCALE), sub_line2, font=sub_font, fill=SUB_INK)

    # Small structural crimson accent divider under subtitle
    draw.rectangle([pad_x, 422 * SCALE, pad_x + 76 * SCALE, 426 * SCALE], fill=CRIMSON)

    # Bottom rule + Footer bar
    rule_y = 516 * SCALE
    draw.line([(pad_x, rule_y), (W - pad_x, rule_y)], fill=BORDER, width=2 * SCALE)

    foot_left_font = load_font(GEORGIA_BOLD, 24)
    foot_right_font = load_font(HELVETICA_NEUE, 20)
    left_txt = "saju.sorencraft.com"
    right_txt = "100% Browser Calculated · Personalized Decision Dossiers"

    foot_y_left = 550 * SCALE
    r_bbox = draw.textbbox((0, 0), right_txt, font=foot_right_font)
    rw = r_bbox[2] - r_bbox[0]
    draw.text((pad_x, foot_y_left), left_txt, font=foot_left_font, fill=CRIMSON)
    draw.text((W - pad_x - rw, 554 * SCALE), right_txt, font=foot_right_font, fill=FOOT_INK)

    final_img = img.resize((1200, 630), Image.Resampling.LANCZOS)
    final_img.save(OUT, format="PNG", optimize=True)
    print(f"Generated {OUT} ({final_img.size[0]}x{final_img.size[1]})")


if __name__ == "__main__":
    main()
