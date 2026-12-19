# Preludio de Programa tu música: API que ven los estudiantes.
# Ejecuta el código del estudiante y devuelve eventos de nota en JSON.
import ast, json, sys

_events = []
_cursor = 0.0
_names = {}     # línea -> nombre de variable usada como nota
_aliases = set()  # variables de bucle / parámetros (no son el nombre "real" de la nota)


def _target_names(node, out):
    if isinstance(node, ast.Name):
        out.add(node.id)
    elif isinstance(node, (ast.Tuple, ast.List)):
        for e in node.elts:
            _target_names(e, out)
    elif isinstance(node, ast.Starred):
        _target_names(node.value, out)


def _collect_names(source):
    """Devuelve ({línea: nombre usado como nota}, {nombres de variables de bucle o parámetros})."""
    names, aliases = {}, set()
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return names, aliases
    for node in ast.walk(tree):
        if isinstance(node, (ast.For, ast.AsyncFor)):
            _target_names(node.target, aliases)
        elif isinstance(node, ast.comprehension):
            _target_names(node.target, aliases)
        elif isinstance(node, (ast.FunctionDef, ast.Lambda)):
            for a in node.args.args + node.args.kwonlyargs:
                aliases.add(a.arg)
        if isinstance(node, ast.Call) and getattr(node.func, "id", "") in ("play", "playNote") and node.args:
            a = node.args[0]
            if isinstance(a, ast.Name):
                names[node.lineno] = a.id
    return names, aliases


def _resolve_name(frame, arg_name, value):
    """Si la nota viene de una variable de bucle/parámetro (p. ej. `for acorde in [Am, F]`),
    busca la variable "de verdad" que guarda ese mismo valor (Am, F...). Si no hay, usa el nombre tal cual."""
    if arg_name not in _aliases:
        return arg_name
    scope = {**frame.f_globals, **frame.f_locals}
    for n, v in scope.items():
        if n == arg_name or n.startswith("_") or n in _aliases or n in ("play", "playNote", "rest"):
            continue
        if isinstance(value, (list, tuple)):
            if v is value:
                return n
        elif type(value) is int and type(v) is int and v == value:
            return n
    return arg_name


def play(note, duration=1):
    global _cursor
    if not isinstance(duration, (int, float)) or duration <= 0:
        raise ValueError("La duración debe ser un número mayor que 0")
    pitches = list(note) if isinstance(note, (list, tuple)) else [note]
    for p in pitches:
        if not isinstance(p, int) or not (0 <= p <= 127):
            raise ValueError("La nota debe ser un número entero entre 0 y 127")
    frame = sys._getframe(1)
    line = frame.f_lineno
    arg_name = _names.get(line)
    _events.append({
        "pitches": pitches, "start": _cursor, "duration": duration,
        "line": line, "name": _resolve_name(frame, arg_name, note) if arg_name else None,
    })
    _cursor += duration


def rest(duration=1):
    global _cursor
    _cursor += duration


# --- Teoría musical: ayudas disponibles en todas las celdas ---
def _raiz(raiz):
    if not isinstance(raiz, int) or isinstance(raiz, bool) or not (0 <= raiz <= 127):
        raise ValueError("La raíz debe ser un número entero entre 0 y 127")
    return raiz


def escala_mayor(raiz):
    r = _raiz(raiz)
    return [r + i for i in (0, 2, 4, 5, 7, 9, 11)]


def escala_menor(raiz):
    r = _raiz(raiz)
    return [r + i for i in (0, 2, 3, 5, 7, 8, 10)]


def acorde_mayor(raiz):
    r = _raiz(raiz)
    return [r, r + 4, r + 7]


def acorde_menor(raiz):
    r = _raiz(raiz)
    return [r, r + 3, r + 7]


_AYUDAS = {"escala_mayor": escala_mayor, "escala_menor": escala_menor,
           "acorde_mayor": acorde_mayor, "acorde_menor": acorde_menor}

# --- Salida de print: se muestra bajo la celda ---
_out = []


def _print(*args, sep=" ", end="\n", **_kw):
    _out.append(sep.join(str(a) for a in args) + end)


# --- Funciones incluidas por las clases (el estudiante las llama sin ver su código) ---
_NOMBRES_NOTA = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"]
_ESCALAS = {
    "mayor": ([0, 2, 4, 5, 7, 9, 11], ["I", "ii", "iii", "IV", "V", "vi", "vii_dis"],
              ["Mayor", "Menor", "Menor", "Mayor", "Mayor", "Menor", "Disminuido"]),
    "menor": ([0, 2, 3, 5, 7, 8, 10], ["i", "ii_dis", "III", "iv", "v", "VI", "VII"],
              ["Menor", "Disminuido", "Mayor", "Menor", "Menor", "Mayor", "Mayor"]),
}


def _escala_de(tonica, tipo_escala):
    tipo = str(tipo_escala).lower()
    if tipo not in _ESCALAS:
        raise ValueError('El tipo de escala debe ser "mayor" o "menor"')
    return tipo, _ESCALAS[tipo], [_raiz(tonica) + i for i in _ESCALAS[tipo][0]]


def crear_modulo_musical(tonica, tipo_escala="mayor"):
    """Imprime la escala y los siete acordes (como código listo para copiar)."""
    tipo, (_, grados, cualidades), escala = _escala_de(tonica, tipo_escala)
    _print("# ==============================================")
    _print("# ESCALA DE {} {}".format(_NOMBRES_NOTA[tonica % 12].upper(), tipo.upper()))
    _print("# ==============================================")
    _print("")
    _print("# Notas de la escala completa")
    _print("escala_{} = {}".format(tipo, escala))
    _print("")
    for i in range(7):
        acorde = [escala[i], escala[(i + 2) % 7] + (12 if i + 2 >= 7 else 0), escala[(i + 4) % 7] + (12 if i + 4 >= 7 else 0)]
        _print("# Grado {} - Acorde {}".format(grados[i], cualidades[i]))
        _print("acorde_{} = {}".format(grados[i], acorde))
        _print("")
    return escala


def guia_de_acordes(tonica, tipo_escala="mayor"):
    """Imprime qué acorde se debe formar en cada grado, sin darlo hecho."""
    tipo, (_, grados, cualidades), escala = _escala_de(tonica, tipo_escala)
    _print("# ESCALA DE {} {}".format(_NOMBRES_NOTA[tonica % 12].upper(), tipo.upper()))
    _print("# Notas de la escala: {}".format(escala))
    _print("")
    for i in range(7):
        _print("# Grado {} -> forma un acorde {} sobre {} (fundamental {})".format(grados[i], cualidades[i], _NOMBRES_NOTA[escala[i] % 12], escala[i]))
    return escala


_EXTRAS = {"crear_modulo_musical": crear_modulo_musical, "guia_de_acordes": guia_de_acordes}

# --- Visualizador: marcas de color sobre el instrumento ---
_COLORS = ("rosa", "amarillo", "verde")
_marks = []


def resaltar(nota, color="amarillo"):
    if color not in _COLORS:
        raise ValueError('El color debe ser "rosa", "amarillo" o "verde"')
    for p in (list(nota) if isinstance(nota, (list, tuple)) else [nota]):
        if not isinstance(p, int) or isinstance(p, bool) or not (0 <= p <= 127):
            raise ValueError("La nota debe ser un número entero entre 0 y 127")
        _marks.append({"pitch": p, "color": color})


def _error(e, filename):
    line = getattr(e, "lineno", None)
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == filename:
            line = tb.tb_lineno
        tb = tb.tb_next
    return {"type": type(e).__name__, "message": str(e), "line": line}


def _env(ayudas, extras):
    env = {"play": play, "playNote": play, "rest": rest,  # playNote: nombre antiguo, para proyectos ya guardados
           "print": _print, "__name__": "__student__"}
    if ayudas:
        env.update(_AYUDAS)
    for n in extras:
        if n in _EXTRAS:
            env[n] = _EXTRAS[n]
    return env


def run_student_code(source, ayudas=True, extras=()):
    """Devuelve JSON: {ok, events, totalBeats, output, error?}.
    ayudas: si las funciones de teoría (escala_mayor...) están a mano; extras: funciones incluidas por la clase."""
    global _events, _cursor, _names, _aliases, _out
    _events, _cursor, _out = [], 0.0, []
    _names, _aliases = _collect_names(source)
    env = _env(ayudas, extras)
    try:
        exec(compile(source, "<celda>", "exec"), env)
    except Exception as e:  # el mensaje se muestra al estudiante
        return json.dumps({"ok": False, "error": _error(e, "<celda>"), "events": _events, "totalBeats": _cursor, "output": "".join(_out)})
    return json.dumps({"ok": True, "events": _events, "totalBeats": _cursor, "output": "".join(_out)})


def run_probe(source, expr, ayudas=True, extras=()):
    """Ejecuta el código del estudiante y evalúa una expresión (para revisar sus funciones con entradas conocidas)."""
    global _events, _cursor, _names, _aliases, _out
    _events, _cursor, _out = [], 0.0, []
    _names, _aliases = _collect_names(source)
    env = _env(ayudas, extras)
    try:
        exec(compile(source, "<celda>", "exec"), env)
        value = eval(compile(expr, "<prueba>", "eval"), env)
        return json.dumps({"ok": True, "value": value}, default=list)
    except Exception as e:
        return json.dumps({"ok": False, "error": {"type": type(e).__name__, "message": str(e)}})


def run_visualizer(source):
    """Devuelve JSON: {ok, marks, error?}. Cada marca es {pitch, color}; la última manda."""
    global _marks
    _marks = []
    env = {"resaltar": resaltar, "__name__": "__visualizador__", **_AYUDAS}
    try:
        exec(compile(source, "<visualizador>", "exec"), env)
    except Exception as e:
        return json.dumps({"ok": False, "error": _error(e, "<visualizador>"), "marks": _marks})
    return json.dumps({"ok": True, "marks": _marks})
