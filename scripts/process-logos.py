"""Remove baked-in checkerboard background from goldi.png and copy silbi.png."""
from PIL import Image
import os
import sys

SRC_DIR = r"C:\Users\Adria\Downloads"
DST_DIR = r"C:\Users\Adria\maison-lumiere\public\assets"


def remove_checkerboard(src_path: str, dst_path: str) -> None:
    img = Image.open(src_path).convert("RGBA")
    px = img.load()
    w, h = img.size

    for y in range(h):
        for x in range(w):
            r, g, b, _ = px[x, y]
            mx, mn = max(r, g, b), min(r, g, b)
            sat = mx - mn
            brightness = mx

            if brightness >= 230 and sat <= 25:
                px[x, y] = (r, g, b, 0)
            elif brightness >= 200 and sat <= 12:
                alpha = int(255 * (230 - brightness) / 30) if brightness < 230 else 0
                px[x, y] = (r, g, b, max(0, min(255, alpha)))

    img.save(dst_path, "PNG", optimize=True)
    print(f"wrote {dst_path}")


def main() -> int:
    os.makedirs(DST_DIR, exist_ok=True)
    remove_checkerboard(
        os.path.join(SRC_DIR, "goldi.png"),
        os.path.join(DST_DIR, "goldi.png"),
    )
    silbi_src = os.path.join(SRC_DIR, "silbi.png")
    silbi_dst = os.path.join(DST_DIR, "silbi.png")
    Image.open(silbi_src).convert("RGBA").save(silbi_dst, "PNG", optimize=True)
    print(f"wrote {silbi_dst}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
