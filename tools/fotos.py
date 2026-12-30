"""Descarga y recorta las fotos del catálogo de HUALCA.

Uso:  python tools/fotos.py
Crea: src/assets/img/*.jpg  (ya están en el repositorio; solo hace falta correrlo para cambiar fotos)

Todas las fotos son de Unsplash (Licencia Unsplash: uso comercial libre, sin atribución obligatoria).
Fotógrafos: Sage Atlas (@sageatlas), Luiz Rogério Nunes (@luizr_ph) y @prateek_sxn.
"""
import io, pathlib, urllib.request
from PIL import Image

OUT = pathlib.Path(__file__).parent.parent / "src/assets/img"
U = "https://images.unsplash.com/photo-{}?w=1800&q=85&fm=jpg"

# nombre -> id de la foto en Unsplash
FOTOS = {
    "casaca-1": "1787044785481-e72ab76dc218", "casaca-2": "1787435903217-7c73593affbf",
    "casaca-3": "1787435906030-f52e34c2b440", "casaca-4": "1787435899080-5bd0d0cc3dd8",
    "blanco-1": "1787435914097-c6522bec13e0", "blanco-2": "1787044797835-0901dbd3d0aa",
    "blanco-3": "1787435929220-0aae20d049e8", "blanco-4": "1787044803595-4a4c80fbc97e",
    "blazer-1": "1787435943727-76751e10f4df", "blazer-2": "1787044864685-a46c18614e8e",
    "blazer-3": "1787044817434-b6d1f927ac21",
    "abrigo-1": "1787045107944-9c4381635d93", "abrigo-2": "1787436025288-874f0696fcca",
    "abrigo-3": "1787045098569-2e17ae871df4", "abrigo-4": "1787436025265-bcad6b5bd1ce",
    "abrigo-5": "1787436030941-5e3ac8aba398",
    "pique-arena-1": "1788500304741-9feb49fb6237", "manga-larga-1": "1788500304816-a1558c12cfe2",
    "pique-blanco-b": "1788500304837-5c4d87012261", "sobrecamisa-1": "1788500304842-710d18642b77",
    "texturado-1": "1788500304851-698886835fe8", "pique-azul-1": "1788500304857-256ab412295c",
    "pique-blanco-a": "1788500304864-724658f3e260", "olivo-1": "1788500304866-19adb6a1fac9",
    "cacao-1": "1788500304887-6711fead4b54", "camisa-1": "1788500304960-ea146cc872a8",
    "tejidos": "1788500304966-2c60274a5de7", "henley-1": "1794978316068-db5ddf107e73",
}

# recortes: nombre nuevo -> (foto de origen, x0, y0, x1, y1) en fracciones de la foto
RECORTES = {
    "chino-olivo-1": ("casaca-3", .18, .42, .82, .953),
    "chino-olivo-2": ("blanco-4", .10, .50, .90, 1.0),
    "botin-1": ("blanco-4", .50, .58, 1.0, .997),
    "botin-2": ("abrigo-3", .60, .40, 1.0, .733),
    "chino-beige-1": ("abrigo-2", .20, .50, .80, 1.0),
    "chino-beige-2": ("abrigo-3", .30, .22, 1.0, .80),
    "pantalon-negro-1": ("blazer-2", .10, .33, .90, .997),
    "pantalon-negro-2": ("manga-larga-1", .10, .40, .90, 1.0),
    "short-crudo-1": ("olivo-1", .25, .38, .85, .88),
    "short-arena-1": ("cacao-1", .15, .40, .75, .90),
    "short-ladrillo-1": ("camisa-1", .20, .42, .80, .92),
    "jean-1": ("pique-arena-1", .15, .40, .85, .983),
    "bufanda-1": ("abrigo-4", .10, .05, .90, .72),
    "camisa-blanca-1": ("sobrecamisa-1", .20, .22, .80, .72),
    "sueter-camel-1": ("tejidos", .02, .17, .50, .57),
    "sueter-crudo-1": ("tejidos", .27, .17, .75, .57),
    "sueter-cacao-1": ("tejidos", .50, .15, .98, .55),
    "pique-blanco-1": ("pique-blanco-a", .44, .0, .973, 1.0),
    "pique-blanco-2": ("pique-blanco-b", .28, .0, .81, 1.0),
}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    cache = pathlib.Path("/tmp/raw")
    orig = {}
    for nombre, pid in FOTOS.items():
        local = cache / f"{pid}.jpg"
        data = local.read_bytes() if local.exists() else urllib.request.urlopen(U.format(pid)).read()
        im = Image.open(io.BytesIO(data)).convert("RGB")
        orig[nombre] = im
        if nombre not in ("pique-blanco-a", "pique-blanco-b"):
            im.save(OUT / f"{nombre}.jpg", quality=88, optimize=True)
    for nombre, (src, x0, y0, x1, y1) in RECORTES.items():
        im = orig[src]
        w, h = im.size
        im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))).save(OUT / f"{nombre}.jpg", quality=88, optimize=True)
    print("Listo:", len(list(OUT.glob("*.jpg"))), "fotos en", OUT)


if __name__ == "__main__":
    main()
