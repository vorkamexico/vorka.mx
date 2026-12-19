#!/usr/bin/env python3
"""Portada de una noticia de Sparks (1600 × 900), estilo «limpio y elegante» (Brandon, 19 dic 2026):
la foto real sin letreros encima, abajo a la izquierda la marca + categoría, la cabeza del título grande y el resto en una
línea más chica, con degradado oscuro y la barra del color de la nota. Es el mismo diseño de la tarjeta para compartir
(tarjeta.py), así que el sitio usa la portada tal cual para WhatsApp/Facebook (tarjeta.ya_disenada).

Uso: python3 _sparks/portada.py foto.jpg "Cabeza: el resto del título" "Categoría" salida.jpg [--municipio Celaya] [--tono green]
Tonos: purple, pink, mustard, terra, green, orange. Sin --tono usa el de la categoría (el mismo que el sitio).
"""
import argparse
import sys
from pathlib import Path

from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tarjeta as t  # noqa: E402
from build import tono as tono_de  # noqa: E402  mismo color por categoría que el sitio



def portada(foto, titulo, categoria, municipio='Celaya', tono=None):
    viejo = (t.W, t.H, t.S)
    t.W, t.H, t.S = 1200, 675, 4          # se diseña a 1200 × 675 (16:9) al cuádruple y se baja a 1600 × 900
    foto = ImageOps.fit(foto.convert('RGB'), (1600, 900), Image.LANCZOS, centering=(0.5, 0.45))   # fotos verticales: el centro, no la parte de abajo
    try:
        return t.tarjeta(foto, titulo, categoria, municipio, tono or tono_de(categoria), desde=0,
                         salida=(1600, 900))
    finally:
        t.W, t.H, t.S = viejo


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('foto'); a.add_argument('titulo'); a.add_argument('categoria'); a.add_argument('salida')
    a.add_argument('--municipio', default='Celaya'); a.add_argument('--tono')
    o = a.parse_args()
    portada(Image.open(o.foto), o.titulo, o.categoria, o.municipio, o.tono).save(o.salida, quality=90, optimize=True, progressive=True)
    print(o.salida)
