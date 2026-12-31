# Vorka México · taller de videos cortos (preguntas.py del PAA, piense.py): dibujo, revisión, voz y tiempos.
# Cada lote define VIDEOS = {clave: (tema, título, superficie, pasos)} y llama a principal():
#   python3 lote.py            → escribe los JSON      python3 lote.py --texto → lo que se le manda a la voz (eleven_v4, «Brandon»)
#   ~/venv-voz/bin/python lote.py --armar D [claves]    → toma D/<clave>.mp3, normaliza y anota los tiempos
import json, os, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..', '..', '..'))
VOZ = {"voice_id": "1xS79gv6DdMmXOOsmZFg", "nombre": "Brandon", "modelo": "eleven_v4"}


def E(texto, x, y, en, color=None, tam=None, id=None):
    a = {"a": "escribe", "texto": texto, "x": x, "y": y, "en": en}
    if id: a["id"] = id
    if color: a["color"] = color
    if tam: a["tam"] = tam
    return a
def C(sobre, en, color="rosa"): return {"a": "circulo", "sobre": sobre, "color": color, "en": en}
def S(sobre, en, color="amarillo"): return {"a": "subraya", "sobre": sobre, "color": color, "en": en}
def T(sobre, en): return {"a": "tacha", "sobre": sobre, "color": "rojo", "en": en}
def F(de, hacia, en, color="amarillo"): return {"a": "flecha", "de": de, "hacia": hacia, "color": color, "en": en}
def D(d, en, color="blanco"): return {"a": "trazo", "d": d, "color": color, "en": en}
def B(x, y, w, h, en, color="amarillo"): return {"a": "caja", "x": x, "y": y, "w": w, "h": h, "color": color, "en": en}
def P(x, y, en): return {"a": "palomita", "x": x, "y": y, "en": en}
def paso(escena, voz, *acciones, sigue=False, pausa=None):
    p = {"escena": escena, "voz": voz, "acciones": list(acciones)}
    if not sigue: p["limpia"] = True
    if pausa: p["pausa"] = pausa
    return p


def revisar(VIDEOS):
    for r, (_, _, _, pasos) in VIDEOS.items():
        for i, p in enumerate(pasos):
            v, ult = p['voz'].lower(), -1
            for a in p['acciones']:
                k = v.find(a['en'].lower()); assert k >= 0, (r, i, a['en'])
                if k < ult: print('  orden:', r, i, a['en'])
                ult = max(ult, k)
                if a['a'] == 'escribe':
                    ancho = len(a['texto']) * a.get('tam', 76) * 0.40
                    if a['x'] + ancho > 990: print('  ancho:', r, i, a['texto'], round(a['x'] + ancho))

def escribir(VIDEOS, ruta, datos):
    """datos(clave) → id, audio, etc.; conserva los tiempos si la voz no cambió."""
    for r, (tema, titulo, sup, pasos) in VIDEOS.items():
        d = datos(r); audio = d.pop('audio')
        v = {**d, "tema": tema, "titulo": titulo, "superficie": sup, "publicado": True, "voz": VOZ, "audio": audio, "pasos": pasos}
        if os.path.exists(ruta(r)):
            viejo = json.load(open(ruta(r), encoding='utf-8'))
            if [p['voz'] for p in viejo['pasos']] == [p['voz'] for p in pasos] and 'duracion' in viejo:
                v['duracion'] = viejo['duracion']
                for a, b in zip(pasos, viejo['pasos']): a['inicio'] = b['inicio']
        json.dump(v, open(ruta(r), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def texto(VIDEOS, r): return ' [pause] '.join(p['voz'] for p in VIDEOS[r][3])

def al_silencio(mp3, t):
    """Si el corte cae junto a una pausa y no dentro, lo lleva a la mitad de esa pausa."""
    import re
    o = subprocess.run(['ffmpeg', '-i', mp3, '-af', 'silencedetect=n=-35dB:d=0.4', '-f', 'null', '-'], capture_output=True, text=True).stderr
    Z = list(zip(map(float, re.findall(r'silence_start: ([\d.-]+)', o)), map(float, re.findall(r'silence_end: ([\d.]+)', o))))
    if not Z or any(a <= t <= b for a, b in Z): return t
    a, b = min(Z, key=lambda z: min(abs(z[0] - t), abs(z[1] - t)))
    return round((a + b) / 2, 2) if min(abs(a - t), abs(b - t)) < 0.6 else t


def armar(VIDEOS, ruta, carpeta, cuales=()):
    """Cada <reactivo>.mp3 trae el video de corrido, con una pausa entre pasos. Whisper dice en qué segundo cae cada
    palabra y el paso nuevo empieza a la mitad del silencio. Necesita faster-whisper (~/venv-voz/bin/python)."""
    import difflib, re, unicodedata
    from faster_whisper import WhisperModel
    from num2words import num2words
    fichas = lambda t: re.findall(r'[a-z]+', ''.join(c for c in unicodedata.normalize('NFD', re.sub(r'\d+', lambda m: ' ' + num2words(int(m.group()), lang='es') + ' ', t.lower())) if unicodedata.category(c) != 'Mn'))
    oido = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4)
    for r in cuales or VIDEOS:
        fuente = os.path.join(carpeta, r + '.mp3')
        if not os.path.exists(fuente): print('  falta', r); continue
        v = json.load(open(ruta(r), encoding='utf-8')); mp3 = os.path.join(RAIZ, v['audio'].lstrip('/'))
        os.makedirs(os.path.dirname(mp3), exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', fuente, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '64k', mp3], check=True)
        segs, _ = oido.transcribe(mp3, language='es', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
        W = [(f, w.start, w.end) for s in segs for w in s.words for f in fichas(w.word)]
        D, cortes = [], [0]
        for p in v['pasos']: D += fichas(p['voz']); cortes.append(len(D))
        m = difflib.SequenceMatcher(None, D, [w[0] for w in W], autojunk=False); par = {a + k: b + k for a, b, n in m.get_matching_blocks() for k in range(n)}
        for i, p in enumerate(v['pasos']):
            if not i: p['inicio'] = 0; continue
            a = max(k for k in par if k < cortes[i]); b = min(k for k in par if k >= cortes[i])
            p['inicio'] = al_silencio(mp3, round(float(W[par[a]][2] + W[par[b]][1]) / 2, 2))
            if a < cortes[i] - 1 or b > cortes[i]: print('  revisar corte', r, i, D[a:b + 1])
        v['duracion'] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])), 2)
        json.dump(v, open(ruta(r), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        mal = [(' '.join(D[a:b]), ' '.join(w[0] for w in W[c:d])) for t, a, b, c, d in m.get_opcodes() if t != 'equal']
        print(f"· {r} · {v['duracion']} s · {[p['inicio'] for p in v['pasos']]} · distinto: {mal}", flush=True)


def principal(VIDEOS, ruta, datos):
    revisar(VIDEOS)
    if '--texto' in sys.argv:
        for r in VIDEOS: print(r, '|', texto(VIDEOS, r))
        return
    escribir(VIDEOS, ruta, datos)
    if '--armar' in sys.argv: i = sys.argv.index('--armar'); armar(VIDEOS, ruta, sys.argv[i + 1], sys.argv[i + 2:])
    print(len(VIDEOS), 'videos')
