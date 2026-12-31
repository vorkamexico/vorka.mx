# Vorka México · videos que resuelven UNA pregunta del banco (no el tema). Salen en la solución, ya que el estudiante la falló.
# Uso: python3 _tienda/simulador/videos/preguntas.py            → escribe videos/paa/p-<reactivo>.json
#      python3 _tienda/simulador/videos/preguntas.py --texto    → lo que se le manda a la voz (eleven_v4, voz «Brandon»)
#      ~/venv-voz/bin/python …/preguntas.py --armar D           → toma D/<reactivo>.mp3, normaliza y anota los tiempos
# Reglas: cada video arranca distinto (sin «La pregunta / Cuidado / Tu turno / Recuerda»), 25 a 45 s, y nunca dice
# «la opción B»: las opciones salen revueltas.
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


# reactivo: (tema, título, superficie, pasos)
VIDEOS = {
  "M3-dat-8": ("datos", "Moneda y dado: ¿sumas o multiplicas?", "plano", [
    paso("¿Tan fácil?", "Cinco sextos. Eso te sale si sumas, y es más del ochenta por ciento. ¿De verdad es tan fácil?",
      E("5/6", 90, 230, "Cinco sextos", "rojo", 150, "m"), E("1/2 + 1/3", 420, 220, "si sumas", tam=90), E("¡más de 80 %!", 90, 440, "más del ochenta", "amarillo", 90), T("m", "¿De verdad")),
    paso("Águila", "Piénsalo por partes. La mitad de las veces cae águila.",
      E("águila", 70, 160, "La mitad", tam=90), E("1/2", 420, 160, "cae águila", "azul", 110)),
    paso("Mayor que 4", "Y además, el dado tiene que ser mayor que cuatro. Solo sirven el cinco y el seis: dos de seis, o sea, un tercio.",
      E("1  2  3  4", 70, 350, "el dado", tam=90, id="no"), E("5  6", 460, 350, "el cinco", "verde", 90, "si"), C("si", "el seis", "verde"), E("2/6 = 1/3", 70, 530, "dos de seis", "azul", 100), sigue=True),
    paso("Las dos cosas", "Quieres un tercio de esa mitad. Se multiplica: un medio por un tercio, un sexto.",
      E("1/2 × 1/3 =", 80, 230, "Se multiplica", tam=120), E("1/6", 700, 235, "un sexto", "verde", 140, "r"), C("r", "un sexto", "verde")),
    paso("Para no caer", "Si te piden que pasen las dos cosas, la probabilidad nunca sube. Si te subió, sumaste.",
      E("las dos cosas →", 70, 220, "las dos cosas", tam=90), E("×", 640, 225, "nunca sube", "verde", 150), E("¿subió? sumaste", 70, 440, "Si te subió", "rojo", 90)),
  ]),
  "R-con-3": ("concordancia", "Blusa y pantalón… ¿blanco?", "raya", [
    paso("Suena bien", "Compró una blusa y un pantalón blanco. Suena bien, ¿no? Pues ahí está la trampa.",
      E("una blusa y un pantalón", 80, 200, "una blusa", tam=84), E("blanco", 80, 340, "blanco", "amarillo", 100, "b"), S("b", "la trampa", "rojo")),
    paso("¿Y la blusa?", "Si dices blanco, solo hablas del pantalón. ¿Y la blusa, de qué color es?",
      E("pantalón → blanco", 80, 220, "solo hablas", tam=90), E("blusa → ¿?", 80, 400, "la blusa", "rojo", 90)),
    paso("Prueba «ellos»", "Haz esta prueba: cambia las dos prendas por ellos. Ellos son blancos.",
      E("blusa + pantalón", 80, 200, "las dos prendas", tam=90), E("= ellos", 620, 200, "por ellos", "azul", 90), E("son blancos", 80, 420, "son blancos", "verde", 120, "r"), C("r", "blancos", "verde")),
    paso("Quédate con esto", "Son dos cosas, entonces va en plural. Y si una es masculina, gana el masculino. Blancos.",
      E("dos cosas → plural", 80, 180, "dos cosas", tam=84), E("fem. + masc. → masc.", 80, 320, "una es masculina", tam=84), E("blancos", 80, 500, "Blancos", "verde", 130), P(480, 470, "Blancos")),
  ]),
  "R2-pun-5": ("puntuacion", "¿Coma o punto y coma? Tápala con el dedo", "blanco", [
    paso("Tapa la derecha", "Tapa con el dedo la segunda parte. Llovió toda la noche. ¿Se entiende sola? Sí.",
      E("Llovió toda la noche", 70, 180, "Llovió", tam=84, id="a"), P(760, 150, "Sí")),
    paso("Tapa la izquierda", "Ahora tapa la primera. Las calles amanecieron inundadas. También se entiende sola.",
      E("las calles amanecieron inundadas", 70, 340, "Las calles", tam=66, id="b"), P(890, 300, "También"), sigue=True),
    paso("Une las dos", "Son dos oraciones completas. Una coma es muy débil para unirlas. Aquí va punto y coma.",
      E("oración", 80, 220, "dos oraciones", tam=90), E("oración", 620, 220, "completas", tam=90), E(",", 460, 215, "Una coma", "rojo", 150, "c"), T("c", "muy débil"), E(";", 470, 440, "punto y coma", "verde", 190), E("aquí sí", 570, 430, "punto y coma", "verde", 76)),
    paso("¿Y cuándo sí coma?", "La coma sí funciona cuando pones un conector: llovió toda la noche, así que las calles amanecieron inundadas.",
      E("Llovió toda la noche,", 70, 180, "llovió", tam=80), E("así que", 70, 320, "así que", "verde", 90, "q"), S("q", "así que", "verde"), E("las calles amanecieron…", 330, 320, "las calles", tam=70)),
  ]),
  "R4-pun-4": ("puntuacion", "¿Fueron tres personas o seis?", "noche", [
    paso("¿Cuántos fueron?", "¿Cuántas personas fueron? Con puras comas, parecen seis: Ana, Puebla, Luis, Toluca, Marta y León.",
      E("Ana, de Puebla, Luis, de", 70, 200, "Con puras comas", tam=76), E("Toluca, y Marta, de León", 70, 310, "parecen seis", tam=76), E("¿6?", 420, 510, "Marta y", "rojo", 130)),
    paso("Haz cajitas", "Haz cajitas. Ana con su ciudad. Luis con la suya. Marta con la suya. Son tres.",
      B(60, 90, 420, 110, "Ana"), E("Ana, de Puebla", 90, 170, "Ana", tam=70), B(60, 250, 420, 110, "Luis"), E("Luis, de Toluca", 90, 330, "Luis", tam=70), B(60, 410, 420, 110, "Marta"), E("Marta, de León", 90, 490, "Marta", tam=70), E("3", 680, 370, "Son tres", "verde", 220)),
    paso("Dentro y entre", "Dentro de cada cajita va coma. Entre una caja y otra, punto y coma.",
      E("dentro →  ,", 80, 220, "Dentro", "azul", 110), E("entre →  ;", 80, 430, "Entre una", "verde", 110)),
    paso("La otra trampa", "Y ojo con esta: después de asistieron no van dos puntos. El verbo y su lista van pegados.",
      E("Asistieron:", 80, 220, "asistieron", "rojo", 110, "x"), T("x", "no van"), E("Asistieron Ana, de Puebla;…", 80, 420, "El verbo", "verde", 76)),
  ]),
  "R3-ort-3": ("ortografia", "Camión lleva acento. ¿Y camiones?", "cuadricula", [
    paso("Camión, camiones", "Camión lleva acento. Pero dilo en plural: camiones. La fuerza quedó en medio y termina en ese. Ya no lleva.",
      E("camión", 70, 180, "Camión", tam=110), E("ca · mio · nes", 70, 380, "camiones", tam=110), E("sin acento", 70, 530, "Ya no lleva", "verde", 90)),
    paso("Jóvenes", "Jóvenes es otro caso: la fuerza está en la antepenúltima sílaba. Esas siempre llevan acento.",
      E("JÓ · ve · nes", 70, 230, "Jóvenes", tam=120, id="j"), E("esdrújula: siempre", 70, 430, "siempre", "verde", 96)),
    paso("Examen y guion", "Examen termina en ene y suena fuerte en medio: sin acento. Y guion, desde dos mil diez, tampoco lleva.",
      E("e · XA · men", 70, 200, "Examen", tam=110), E("guión", 70, 420, "Y guion", "rojo", 110, "g"), T("g", "desde dos mil"), E("guion", 450, 420, "tampoco", "verde", 110)),
    paso("El atajo", "En el examen no revises todo. Busca primero la palabra que te hace dudar y descarta con ella.",
      E("1. la que te hace dudar", 70, 220, "Busca primero", "amarillo", 84), E("2. descarta", 70, 400, "descarta", "verde", 84)),
  ]),
  "R4-con-5": ("concordancia", "Se buscan meseros, pero se busca a…", "libro", [
    paso("Dos letreros", "Un letrero dice: se buscan meseros. Otro dice: se busca a los responsables. Los dos están bien. ¿Por qué?",
      B(60, 80, 700, 130, "se buscan"), E("Se buscan meseros", 100, 170, "se buscan", tam=90), B(60, 290, 860, 130, "se busca a"), E("Se busca a los responsables", 90, 380, "se busca a", tam=80), E("¿por qué?", 340, 550, "¿Por qué?", "rojo", 90)),
    paso("La letra que manda", "Todo depende de una letra: la a.",
      E("a", 420, 400, "la a.", "rojo", 340)),
    paso("Sin «a» y con «a»", "Sin la a, el verbo sigue a los meseros: buscan. Con la a, ya no sigue a nadie y se queda en singular: busca.",
      E("sin «a» → buscan", 70, 230, "Sin la a", "azul", 104), E("con «a» → busca", 70, 430, "Con la a", "verde", 104)),
    paso("En pasado, igual", "Y en pasado pasa lo mismo. No es se buscaron a los culpables, es se buscó a los culpables.",
      E("se buscaron a los…", 70, 230, "se buscaron", "rojo", 96, "x"), T("x", "los culpables"), E("se buscó a los…", 70, 430, "se buscó", "verde", 96)),
  ]),
  "M4-alg-18": ("algebra", "La mezcla de café, sin ecuación", "pizarra", [
    paso("En la cafetería", "Una cafetería mezcla café de ciento veinte con café de ciento ochenta, y vende a ciento sesenta. ¿De cuál usó más?",
      E("$120", 90, 200, "ciento veinte", "azul", 120), E("$180", 640, 200, "ciento ochenta", "rosa", 120), E("$160", 370, 430, "ciento sesenta", "amarillo", 120), E("¿de cuál más?", 330, 560, "¿De cuál", tam=76)),
    paso("Ponlos en fila", "Ponlos en una línea. Ciento sesenta queda más cerca de ciento ochenta. Entonces usó más del caro.",
      D("M100 300 L900 300", "en una línea"), E("120", 60, 390, "en una línea", "azul", 80), E("160", 590, 390, "Ciento sesenta", "amarillo", 80), E("180", 850, 390, "ciento ochenta", "rosa", 80), E("más del caro", 330, 530, "usó más", "verde", 84)),
    paso("Mide", "Mide las distancias: cuarenta hasta el barato, veinte hasta el caro. El doble. Por eso va el doble de café caro.",
      E("40", 330, 250, "cuarenta", tam=100), E("20", 720, 250, "veinte", tam=100), sigue=True),
    paso("Reparte 30", "Entonces son tres partes de diez kilos: una del barato y dos del caro. Diez kilos del de ciento veinte.",
      E("30 kg = 10 + 10 + 10", 70, 200, "tres partes", tam=92), E("barato: 10", 70, 400, "una del barato", "verde", 110, "r"), E("caro: 20", 560, 400, "dos del caro", "rosa", 110), C("r", "Diez kilos del", "verde")),
  ]),
  "M3-alg-13": ("algebra", "f(3): la máquina de números", "cuadricula", [
    paso("La máquina", "Efe de equis es una máquina: le metes un número y te regresa otro. Hoy le metemos el tres.",
      B(370, 170, 260, 190, "una máquina"), E("f(x)", 415, 300, "una máquina", tam=120), E("3", 130, 310, "el tres", "azul", 150), F([220, 265], [350, 265], "el tres"), F([650, 265], [780, 265], "el tres"), E("?", 820, 310, "el tres", "rojo", 150)),
    paso("Cambia la x", "Donde veas equis, pon tres. Tres al cuadrado, menos cuatro por tres, más uno.",
      E("x² − 4x + 1", 70, 200, "Donde veas", tam=110), E("3² − 4(3) + 1", 70, 400, "Tres al cuadrado", "azul", 120)),
    paso("Te toca", "Queda nueve, menos doce, más uno. ¿Cuánto da?",
      E("9 − 12 + 1 = ?", 70, 300, "nueve", tam=130), pausa=5),
    paso("El signo", "Menos dos. Si te salió dos, se te escapó el signo. En el celular, ponlo con el botón de más menos.",
      E("−2", 380, 290, "Menos dos", "verde", 220, "r"), C("r", "Menos dos", "verde"), E("usa el botón ±", 270, 520, "con el botón", "amarillo", 90)),
  ]),
  "M4-ari-12": ("aritmetica", "Múltiplos de 4 o de 6: prueba en chiquito", "plano", [
    paso("En chiquito", "Antes de contar hasta doscientos, prueba en chiquito: del uno al doce.",
      E("1 al 200", 70, 200, "doscientos", "rojo", 110, "g"), T("g", "prueba"), E("1 al 12", 70, 430, "del uno al doce", "verde", 130)),
    paso("El repetido", "De cuatro: cuatro, ocho, doce. De seis: seis, doce. ¿Lo viste? El doce salió dos veces.",
      E("de 4:  4  8", 70, 200, "De cuatro", tam=110), E("12", 510, 200, "doce", "amarillo", 110, "a"), E("de 6:  6", 70, 410, "De seis", tam=110), E("12", 510, 410, "seis, doce", "amarillo", 110, "b"), C("a", "El doce", "rosa"), C("b", "dos veces", "rosa")),
    paso("La cuenta", "Tres más dos, cinco. Menos el repetido, cuatro. Esa es toda la idea.",
      E("3 + 2 − 1 = 4", 90, 320, "Tres más dos", tam=140)),
    paso("Ahora en grande", "Ahora en grande. Doscientos entre cuatro, cincuenta. Entre seis, treinta y tres. Los repetidos van de doce en doce: dieciséis.",
      E("200 ÷ 4 → 50", 70, 170, "entre cuatro", tam=100), E("200 ÷ 6 → 33", 70, 330, "Entre seis", tam=100), E("200 ÷ 12 → 16", 70, 490, "de doce en doce", "rosa", 100)),
    paso("El resultado", "Cincuenta más treinta y tres, menos dieciséis. Sesenta y siete.",
      E("50 + 33 − 16", 90, 230, "Cincuenta", tam=130), E("= 67", 90, 450, "dieciséis.", "verde", 170, "r"), C("r", "Sesenta y siete", "verde")),
  ]),
  "M4-dat-12": ("datos", "¿Quién vive más lejos del 10?", "blanco", [
    paso("Imagina una casa", "Imagina que el diez es tu casa, y cada dato es un amigo. La desviación te dice qué tan lejos viven.",
      E("10", 420, 270, "el diez", "amarillo", 150, "c"), C("c", "tu casa", "azul"), E("desviación = qué tan lejos", 90, 500, "La desviación", tam=84)),
    paso("El que engaña", "Dos, diez, diez, dieciocho. Dos amigos viven lejos, a ocho. Pero los otros dos están en tu casa.",
      E("2   10   10   18", 90, 200, "Dos, diez", tam=120), E("8    0     0     8", 90, 400, "a ocho", "rojo", 120), E("distancias", 640, 540, "Pero los otros", tam=60)),
    paso("Todos lejos", "Cuatro, cuatro, dieciséis, dieciséis. Aquí los cuatro viven a seis. Nadie está cerca.",
      E("4   4   16   16", 90, 200, "Cuatro, cuatro", tam=120), E("6   6    6     6", 90, 400, "a seis", "verde", 120)),
    paso("¿Quién gana?", "Las distancias se elevan al cuadrado y se suman. El primero da ciento veintiocho. El segundo, ciento cuarenta y cuatro. Gana el segundo.",
      E("8² + 8² = 128", 70, 230, "El primero", tam=104), E("6²+6²+6²+6² = 144", 70, 430, "El segundo", "verde", 100, "r"), P(850, 400, "Gana")),
  ]),
  "L4-voc-7": ("vocabulario", "El comentario que arruinó la cena", "libro", [
    paso("La cena", "Cena familiar. Alguien suelta un comentario. Parecía que no pasaba nada, y revive un pleito de hace años.",
      E("un comentario", 80, 180, "un comentario", tam=100, id="c"), E("parecía: nada", 80, 330, "Parecía", "azul", 90), E("pasó: ¡pleito!", 80, 490, "un pleito", "rojo", 100)),
    paso("La pista", "Eso dice la oración: aunque parecía inocuo, reavivó una disputa. Aunque te avisa que pasó lo contrario.",
      E("Aunque", 70, 200, "aunque", "verde", 90, "a"), E("parecía inocuo,", 320, 200, "parecía inocuo", tam=90), E("reavivó una disputa", 70, 340, "reavivó", tam=90), S("a", "te avisa"), E("= lo contrario", 70, 510, "lo contrario", "verde", 90)),
    paso("Dale la vuelta", "¿Qué pasó? Daño. Entonces, ¿qué parecía? Que no haría daño. Eso es inocuo.",
      E("pasó: daño", 70, 180, "Daño", "rojo", 100), E("parecía: sin daño", 70, 340, "Que no haría", "azul", 100), E("inocuo", 70, 520, "Eso es", "verde", 130, "r"), C("r", "inocuo.", "verde")),
    paso("Su falso gemelo", "No lo confundas con inocente. Inocente habla de la intención. Inocuo, del efecto.",
      E("inocente → intención", 70, 250, "Inocente habla", "rosa", 92), E("inocuo → efecto", 70, 430, "Inocuo, del", "verde", 92)),
  ]),
  "L4-voc-9": ("vocabulario", "Es bueno porque es antiguo… ¿seguro?", "pizarra", [
    paso("¿Te convence?", "Es buena, porque es antigua. ¿Te convence? Entonces operar sin anestesia también es bueno. También es antiguo.",
      E("antigua → buena", 80, 200, "Es buena", tam=110, id="x"), E("operar sin anestesia", 80, 380, "operar", "rojo", 90), E("→ ¿¿buena??", 80, 510, "también es bueno", "rojo", 90)),
    paso("¿Dónde falla?", "Suena absurdo. Y nadie mintió: sí es antiguo. Lo que falla es la conclusión.",
      E("el dato: cierto", 80, 220, "nadie mintió", "verde", 100), P(660, 190, "sí es antiguo"), E("la conclusión", 80, 420, "la conclusión", "rojo", 100, "c"), T("c", "conclusión.")),
    paso("La palabra", "Eso es una falacia: un argumento que parece válido, pero no lo es. No es lo mismo que una mentira.",
      E("falacia", 80, 190, "una falacia", "amarillo", 140, "f"), E("parece válido, no lo es", 80, 350, "parece válido", tam=92), E("≠ mentira", 80, 510, "No es lo mismo", "rosa", 100)),
    paso("Dónde estaba la pista", "La pista estaba en los dos puntos. Lo que viene después casi siempre explica la palabra difícil.",
      E("falacia", 80, 280, "La pista", tam=120), E(":", 400, 280, "los dos puntos", "amarillo", 170, "p"), C("p", "los dos puntos", "amarillo"), E("aquí se explica", 480, 280, "Lo que viene", "verde", 84)),
  ]),
}


def ruta(r): return os.path.join(AQUI, 'paa', f'p-{r}.json')

def revisar():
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

def escribir():
    for r, (tema, titulo, sup, pasos) in VIDEOS.items():
        v = {"id": f"paa-p-{r}", "reactivo": r, "tema": tema, "titulo": titulo, "superficie": sup, "publicado": True,
             "voz": VOZ, "audio": f"/assets/tienda/simulador-videos/paa/p-{r}.mp3", "pasos": pasos}
        if os.path.exists(ruta(r)):   # conserva los tiempos si la voz no cambió
            viejo = json.load(open(ruta(r), encoding='utf-8'))
            if [p['voz'] for p in viejo['pasos']] == [p['voz'] for p in pasos] and 'duracion' in viejo:
                v['duracion'] = viejo['duracion']
                for a, b in zip(pasos, viejo['pasos']): a['inicio'] = b['inicio']
        json.dump(v, open(ruta(r), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def texto(r): return ' [pause] '.join(p['voz'] for p in VIDEOS[r][3])

def armar(carpeta, cuales=()):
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
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', fuente, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ac', '1', '-ar', '44100', '-b:a', '64k', mp3], check=True)
        segs, _ = oido.transcribe(mp3, language='es', beam_size=5, word_timestamps=True, condition_on_previous_text=False)
        W = [(f, w.start, w.end) for s in segs for w in s.words for f in fichas(w.word)]
        D, cortes = [], [0]
        for p in v['pasos']: D += fichas(p['voz']); cortes.append(len(D))
        m = difflib.SequenceMatcher(None, D, [w[0] for w in W], autojunk=False); par = {a + k: b + k for a, b, n in m.get_matching_blocks() for k in range(n)}
        for i, p in enumerate(v['pasos']):
            if not i: p['inicio'] = 0; continue
            a = max(k for k in par if k < cortes[i]); b = min(k for k in par if k >= cortes[i])
            p['inicio'] = round((W[par[a]][2] + W[par[b]][1]) / 2, 2)
            if a < cortes[i] - 1 or b > cortes[i]: print('  revisar corte', r, i, D[a:b + 1])
        v['duracion'] = round(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp3])), 2)
        json.dump(v, open(ruta(r), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        mal = [(' '.join(D[a:b]), ' '.join(w[0] for w in W[c:d])) for t, a, b, c, d in m.get_opcodes() if t != 'equal']
        print(f"· {r} · {v['duracion']} s · {[p['inicio'] for p in v['pasos']]} · distinto: {mal}", flush=True)

if __name__ == '__main__':
    revisar()
    if '--texto' in sys.argv:
        for r in VIDEOS: print(r, '|', texto(r))
    elif '--armar' in sys.argv: i = sys.argv.index('--armar'); escribir(); armar(sys.argv[i + 1], sys.argv[i + 2:])
    else: escribir()
    print(len(VIDEOS), 'videos por pregunta')
