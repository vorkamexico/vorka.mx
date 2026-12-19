#!/usr/bin/env python3
"""Tarjeta para compartir una noticia de Sparks (1200 × 630): la imagen que sale en WhatsApp, Facebook y X.

Antes era la portada recortada, sin marca ni título. Ahora es una tarjeta con diseño:
- La foto llena la tarjeta (solo su parte de abajo, sin los letreros de la portada) y abajo se oscurece con un degradado.
- Todo el texto va abajo (en el 45 % de abajo), porque arriba suelen venir los globos o datos de la portada:
  la marca (logo + «Sparks Celaya») con la categoría en una etiqueta del color de la nota, la cabeza del título grande
  (hasta los dos puntos) y el resto del título en una línea más chica. WhatsApp pone abajo el título completo.
- Una barra del color de la nota en la orilla de abajo, para que todas se reconozcan como Sparks en el chat.
Usa Inter Display (assets/fuentes, licencia OFL), así sale igual en GitHub Actions que en una Mac.

Prueba local: python3 _sparks/tarjeta.py foto.jpg "Título: resto" "Categoría" salida.jpg
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

AQUI = Path(__file__).resolve().parent
FUENTES = AQUI / 'assets' / 'fuentes'
# Mismos tonos que build.py (TONOS) y sparks.css: (color de la etiqueta, color claro para el texto de apoyo)
COLORES = {
    'purple': ((124, 52, 156), (226, 200, 238)),
    'pink': ((196, 62, 128), (250, 208, 228)),
    'mustard': ((176, 124, 18), (246, 224, 170)),
    'terra': ((196, 65, 47), (250, 206, 196)),
    'green': ((38, 128, 78), (196, 236, 212)),
    'orange': ((200, 104, 30), (250, 216, 182)),
}
W, H, S = 1200, 630, 2          # se dibuja al doble y se baja, para orillas suaves
M = 64


def fuente(peso, tam):
    return ImageFont.truetype(str(FUENTES / f'InterDisplay-{peso}.otf'), tam * S)


def partes(titulo):
    """«Cabeza: el resto» → ('Cabeza', 'El resto'). Sin dos puntos (o si la cabeza es muy larga), todo es cabeza."""
    t = ' '.join(titulo.replace('**', '').split())
    if '|' in t:
        cab, resto = t.split('|', 1)
    elif ':' in t[:70]:
        cab, resto = t.split(':', 1)
    else:
        return t, ''
    cab, resto = cab.strip(), resto.strip()
    return cab, (resto[:1].upper() + resto[1:]) if resto else ''


def lineas(d, texto, f, ancho):
    out, actual = [], ''
    for p in texto.split():
        prueba = f'{actual} {p}'.strip()
        if actual and d.textlength(prueba, font=f) > ancho:
            out.append(actual)
            actual = p
        else:
            actual = prueba
    if actual:
        out.append(actual)
    return out


def recortar(d, texto, f, ancho):
    """Una sola línea; si no cabe, se corta en una palabra y se pone «…»."""
    if d.textlength(texto, font=f) <= ancho:
        return texto
    pals = texto.split()
    while pals and d.textlength(' '.join(pals) + '…', font=f) > ancho:
        pals.pop()
    return (' '.join(pals).rstrip(',;:') + '…') if pals else ''


def degradado(alto_rel, fuerza):
    """Máscara vertical: transparente arriba, oscura abajo (curva suave)."""
    g = Image.new('L', (1, 256))
    for y in range(256):
        f = y / 255
        a = max(0.0, (f - (1 - alto_rel)) / alto_rel)
        g.putpixel((0, y), int(255 * fuerza * (a ** 1.25)))
    return g.resize((W * S, H * S), Image.BICUBIC)


# Las portadas traen arriba globos y datos pintados (letreros que en la tarjeta se ven chafas): se usa solo la parte de
# abajo de la foto, desde el 41 % de su alto, centrada a lo ancho.
DESDE = 0.41


def ya_disenada(foto):
    """¿La portada ya trae el diseño (título abajo y barra de color en la orilla)? Desde el 19 dic 2026 las portadas
    se hacen así (portada.py); entonces la tarjeta es la misma portada recortada desde abajo, sin volver a escribir el título."""
    im = foto.convert('RGB')
    w, h = im.size
    tira = im.crop((0, h - max(3, h // 120), w, h)).resize((64, 1))
    px = list(tira.getdata())
    return any(all(sum(abs(a - b) for a, b in zip(q, c)) < 60 for q in px) for c, _ in COLORES.values())


def tarjeta(foto, titulo, categoria, municipio='Celaya', tono='purple', desde=DESDE, salida=None):
    if salida is None and ya_disenada(foto):
        f = foto.convert('RGB')
        alto = round(f.width * H / W)
        return f.crop((0, f.height - alto, f.width, f.height)).resize((W, H), Image.LANCZOS)
    color, claro = COLORES.get(tono, COLORES['purple'])
    foto = foto.convert('RGB')
    fw, fh = foto.size
    alto = fh * (1 - desde)
    ancho = min(fw, alto * W / H)
    alto = ancho * H / W
    x0 = (fw - ancho) / 2
    base = foto.resize((W * S, H * S), Image.LANCZOS, box=(x0, fh - alto, x0 + ancho, fh))
    # Abajo oscuro para el texto, y una sombra suave arriba a la izquierda para la marca
    oscuro = Image.new('RGB', base.size, (12, 10, 16))
    base.paste(oscuro, (0, 0), degradado(0.6, 0.95))
    d = ImageDraw.Draw(base, 'RGBA')
    cabeza, resto = partes(titulo)
    ancho = (W - 2 * M) * S
    # Todo el texto va en el 45 % de abajo: arriba suelen venir globos o datos de la portada y no se tapan.
    for tam in (70, 66, 62, 58, 54, 50, 46, 42):
        fc = fuente('Black', tam)
        lc = lineas(d, cabeza, fc, ancho)
        if len(lc) == 1 or (len(lc) == 2 and tam <= 58):
            break
    if len(lc) > 2:                                   # cabeza larguísima: 2 líneas y «…»
        lc = [lc[0], recortar(d, ' '.join(lc[1:]), fc, ancho)]
    fr = fuente('SemiBold', 28)
    lr = recortar(d, resto, fr, ancho) if resto else ''
    salto = int(tam * 1.06) * S
    asc = fc.getbbox('ÁH')[1]                         # aire de la fuente arriba de las mayúsculas
    y = H * S - 54 * S - (44 * S if lr else 0) - len(lc) * salto

    # Fila de arriba del texto: logo + «Sparks Celaya» y la categoría en una etiqueta del color de la nota
    logo = Image.open(AQUI / 'assets' / 'logo.png').convert('RGBA')
    alfa = logo.getchannel('A')
    alfa = alfa.crop(alfa.getbbox() or (0, 0, logo.width, logo.height))
    lado = 30 * S
    alfa = alfa.resize((round(alfa.width * lado / alfa.height), lado), Image.LANCZOS)
    hf = 38 * S
    yf = y + asc - hf - 20 * S
    base.paste(Image.new('RGB', alfa.size, (255, 255, 255)), (M * S, yf + (hf - alfa.height) // 2), alfa)
    fm = fuente('Bold', 24)
    tm = f'Sparks {municipio}'
    bm = d.textbbox((0, 0), tm, font=fm)
    xm = M * S + alfa.width + 12 * S
    d.text((xm, yf + (hf - (bm[3] - bm[1])) // 2 - bm[1]), tm, font=fm, fill=(255, 255, 255))
    fe = fuente('Bold', 20)
    te = categoria.strip()
    be = d.textbbox((0, 0), te, font=fe)
    xe, pe = xm + bm[2] + 18 * S, 14 * S
    d.rounded_rectangle([xe, yf + 2 * S, xe + (be[2] - be[0]) + 2 * pe, yf + hf - 2 * S], radius=9 * S, fill=color + (255,))
    d.text((xe + pe - be[0], yf + (hf - (be[3] - be[1])) // 2 - be[1]), te, font=fe, fill=(255, 255, 255))

    # Sombra suave debajo del texto (Brandon, 19 dic 2026: «para que se lea bien, no tan fuerte»): el texto se dibuja
    # en una máscara, se difumina y se pone en negro al 55 % un poco abajo; luego va el texto encima.
    sombra = Image.new('L', base.size, 0)
    ds = ImageDraw.Draw(sombra)
    ys = y
    for linea in lc:
        ds.text((M * S, ys + 4 * S), linea, font=fc, fill=255)
        ys += salto
    if lr:
        ds.text((M * S, ys + 6 * S + 3 * S), lr, font=fr, fill=255)
    ds.text((xm, yf + (hf - (bm[3] - bm[1])) // 2 - bm[1] + 3 * S), tm, font=fm, fill=255)
    sombra = sombra.filter(ImageFilter.GaussianBlur(9 * S)).point(lambda v: int(v * 0.55))
    base.paste((0, 0, 0), (0, 0), sombra)
    d = ImageDraw.Draw(base, 'RGBA')
    d.rounded_rectangle([xe, yf + 2 * S, xe + (be[2] - be[0]) + 2 * pe, yf + hf - 2 * S], radius=9 * S, fill=color + (255,))
    d.text((xe + pe - be[0], yf + (hf - (be[3] - be[1])) // 2 - be[1]), te, font=fe, fill=(255, 255, 255))
    d.text((xm, yf + (hf - (bm[3] - bm[1])) // 2 - bm[1]), tm, font=fm, fill=(255, 255, 255))
    for linea in lc:
        d.text((M * S, y), linea, font=fc, fill=(255, 255, 255))
        y += salto
    if lr:
        d.text((M * S, y + 6 * S), lr, font=fr, fill=claro + (255,))
    # Barra del color de la nota en la orilla de abajo
    d.rectangle([0, H * S - 12 * S, W * S, H * S], fill=color + (255,))
    return base.resize(salida or (W, H), Image.LANCZOS)


if __name__ == '__main__':
    foto, titulo, categoria, salida = sys.argv[1:5]
    tono = sys.argv[5] if len(sys.argv) > 5 else 'purple'
    tarjeta(Image.open(foto), titulo, categoria, tono=tono).save(salida, quality=86, optimize=True, progressive=True)
    print(salida)
