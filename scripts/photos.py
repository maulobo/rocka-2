"""Prepara las fotos reales para la web: recorta, empareja el color y saca los metadatos (traen GPS).

Uso: python3 scripts/photos.py [nombre…]   (necesita Pillow)
Lee los originales de fotos/, que no se sube a git, y escribe public/fotos/<nombre>-{wide,tall,half,mini}.webp.
De dónde sale cada original: docs/rolcka-fuentes.md
"""
import sys
from pathlib import Path

from PIL import Image, ImageEnhance, ImageOps

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).parent.parent
SIZES = {"wide": (2000, 1250), "tall": (900, 1240), "half": (1400, 1045), "mini": (1000, 625)}
MAX_BYTES = 280_000
# Por formato: centro del recorte (x, y) y cuánto acercarse. 1 es lo máximo que entra.
CROPS = {
    "armar": {"wide": (0.5, 0.42, 1), "tall": (0.5, 0.4, 1)},
    "soldar": {"wide": (0.5, 0.5, 1), "tall": (0.5, 0.45, 1)},
    "pintar": {"wide": (0.5, 0.45, 1), "tall": (0.68, 0.5, 1)},
    "terminar": {"wide": (0.5, 0.45, 1), "tall": (0.72, 0.5, 1), "half": (0.5, 0.45, 1), "mini": (0.5, 0.45, 1)},
    "entregar": {"wide": (0.45, 0.5, 1), "tall": (0.5, 0.5, 1)},
    "taller": {"wide": (0.5, 0.45, 1), "tall": (0.7, 0.5, 1)},
    "casco": {"half": (0.5, 0.45, 1), "tall": (0.55, 0.45, 1), "mini": (0.5, 0.42, 1)},
    "manifold": {"half": (0.5, 0.38, 1), "tall": (0.5, 0.38, 1)},
    "arenar": {"half": (0.5, 0.2, 1), "tall": (0.5, 0.2, 1)},
    "pasarela": {"half": (0.5, 0.6, 1), "tall": (0.62, 0.6, 1)},
    "pileta": {"half": (0.5, 0.42, 1), "tall": (0.5, 0.42, 1), "mini": (0.5, 0.4, 1)},
    "camion": {"wide": (0.5, 0.5, 1), "mini": (0.5, 0.5, 1)},
}


def crop(image, size, x, y, zoom):
    ratio = size[0] / size[1]
    width = min(image.width, image.height * ratio) / zoom
    height = width / ratio
    left = min(max(0, x * image.width - width / 2), image.width - width)
    top = min(max(0, y * image.height - height / 2), image.height - height)
    return image.resize(size, Image.LANCZOS, (left, top, left + width, top + height))


def grade(image):
    """Una misma mano para todas: menos color, un poco más de contraste y sombras hacia el azul."""
    image = ImageOps.autocontrast(image, cutoff=(0.4, 0.2), preserve_tone=True)
    image = ImageEnhance.Color(image).enhance(0.8)
    image = ImageEnhance.Contrast(image).enhance(1.06)
    red, green, blue = image.split()
    red = red.point([round(v * 0.965) for v in range(256)])
    blue = blue.point([round(7 + v * (248 / 255)) for v in range(256)])
    return Image.merge("RGB", (red, green, blue))


out = ROOT / "public/fotos"
out.mkdir(exist_ok=True)
for name in sys.argv[1:] or CROPS:
    original = ImageOps.exif_transpose(Image.open(ROOT / f"fotos/{name}.jpg")).convert("RGB")
    for shape, focus in CROPS[name].items():
        file = out / f"{name}-{shape}.webp"
        # Imagen nueva: no arrastra EXIF ni ubicación.
        photo = grade(crop(original, SIZES[shape], *focus))
        for quality in (74, 66, 58, 50):
            photo.save(file, quality=quality, method=6)
            if file.stat().st_size <= MAX_BYTES:
                break
        print(f"{file.name}: {file.stat().st_size / 1000:.0f} kB")
