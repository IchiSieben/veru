"""Quita el fondo a una foto y la deja lista como recorte de la tienda.

Instalar una vez:  pip install "rembg[cpu]"
Usar:              python tools/recortar.py src/assets/img/foto.jpg mi-prenda
Crea:              src/assets/cut/mi-prenda.webp  (ponlo en "cut" y "lookCut" de products.json)
"""
import pathlib
import sys

from PIL import Image
from rembg import new_session, remove

foto, slug = sys.argv[1:3]
im = Image.open(foto).convert("RGB")
im.thumbnail((1100, 1500))
out = remove(im, session=new_session("isnet-general-use"))
# Limpia el velo semitransparente que deja el fondo.
out.putalpha(out.getchannel("A").point(lambda a: max(0, min(255, int((a - 70) / 150 * 255)))))
out = out.crop(out.getchannel("A").getbbox())
dest = pathlib.Path(__file__).parent.parent / "src/assets/cut" / f"{slug}.webp"
out.save(dest, quality=86, method=6)
print("Listo:", dest)
