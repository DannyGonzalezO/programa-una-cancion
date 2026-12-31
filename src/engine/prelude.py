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


# --- De qué elemento de qué lista salió cada nota (para mostrar la lista «en vivo») ---
_srcs = {}   # línea -> [("sub", lista, índice compilado) | ("var", variable del for)]
_iter = {}   # variable del for -> (lista, posición actual)
_MAX_VUELTAS = 5000
_PUROS = (ast.Constant, ast.Name, ast.BinOp, ast.UnaryOp, ast.operator, ast.unaryop, ast.expr_context)


def _collect_srcs(tree):
    out = {}
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Call) and getattr(node.func, "id", "") in ("play", "playNote")):
            continue
        specs = []
        for arg in node.args[:2]:
            for sub in ast.walk(arg):
                if isinstance(sub, ast.Subscript) and isinstance(sub.value, ast.Name) and all(isinstance(x, _PUROS) for x in ast.walk(sub.slice)):
                    specs.append(("sub", sub.value.id, compile(ast.Expression(sub.slice), "<indice>", "eval")))
                elif isinstance(sub, ast.Name):
                    specs.append(("var", sub.id, None))
        out[node.lineno] = specs
    return out


def _recorrer(variable, nombre, valores):
    """`for x in lista` pasa por aquí: anota en qué posición va y corta los ciclos que no terminan."""
    if not isinstance(valores, (list, tuple)):
        return valores

    def pasos():
        for i, v in enumerate(valores):
            if i >= _MAX_VUELTAS:
                raise RuntimeError("Este for no termina nunca: ¿estás agregando elementos a la misma lista que recorres?")
            _iter[variable] = (nombre, i)
            yield v
    return pasos()


class _AnotarFor(ast.NodeTransformer):
    def visit_For(self, node):
        self.generic_visit(node)
        if isinstance(node.target, ast.Name) and isinstance(node.iter, ast.Name):
            it = node.iter
            call = ast.Call(func=ast.Name("_recorrer", ast.Load()), args=[ast.Constant(node.target.id), ast.Constant(it.id), it], keywords=[])
            node.iter = ast.fix_missing_locations(ast.copy_location(call, it))
        return node


def _compilar(source):
    """Compila el código del estudiante, anotando los for sobre listas."""
    global _srcs, _iter
    _srcs, _iter = {}, {}
    tree = ast.parse(source, "<celda>")
    _srcs = _collect_srcs(tree)
    return compile(_AnotarFor().visit(tree), "<celda>", "exec")


def _origen(frame, line):
    res = []
    for tipo, nombre, idx in _srcs.get(line, ()):
        if tipo == "var":
            if nombre in _iter:
                res.append(_iter[nombre])
            continue
        try:
            i = eval(idx, frame.f_globals, frame.f_locals)
            lista = frame.f_locals.get(nombre, frame.f_globals.get(nombre))
            if isinstance(i, int) and isinstance(lista, (list, tuple)):
                res.append((nombre, i % len(lista)))
        except Exception:
            pass  # es solo para mostrar: nunca debe impedir que suene
    return [{"list": n, "index": i} for n, i in dict.fromkeys(res)]


def _simple(v, nivel=0):
    if isinstance(v, (list, tuple)) and nivel < 2:
        return [_simple(x, nivel + 1) for x in list(v)[:64]]
    return v if isinstance(v, (int, float, str)) else repr(v)[:40]


def _listas(env, previas):
    """Las listas que creó el estudiante, con sus valores finales."""
    return [{"name": n, "values": _simple(v)} for n, v in env.items()
            if isinstance(v, list) and not n.startswith("_") and previas.get(n) is not v]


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
    propia = frame.f_code.co_filename == "<celda>"
    if not propia:  # la llamó una función de «Mis funciones»: se destaca la línea de esta celda que la usó
        f = frame
        while f is not None and f.f_code.co_filename != "<celda>":
            f = f.f_back
        line = f.f_lineno if f is not None else 0
    else:
        line = frame.f_lineno
    arg_name = _names.get(line) if propia else None
    if len(_events) >= _MAX_VUELTAS:
        raise RuntimeError("Son demasiadas notas: revisa si algún ciclo se repite más de lo que querías")
    _events.append({
        "pitches": pitches, "start": _cursor, "duration": duration,
        "line": line, "name": _resolve_name(frame, arg_name, note) if arg_name else getattr(note, "nombre", None),
        "src": _origen(frame, line) if propia else [],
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


class _Acorde(list):
    nombre = None


_GRADOS = ["i", "ii", "iii", "iv", "v", "vi", "vii"]


def _modulo(tonica, tipo_escala):
    """Módulo musical: `escala` (15 notas, dos octavas) y `acorde("IV")` en la tonalidad elegida en el panel."""
    tipo, (_, grados, _c), base = _escala_de(tonica, tipo_escala)
    escala = [n + 12 * o for o in range(2) for n in base] + [base[0] + 24]

    def acorde(grado):
        g = grado.replace("°", "").strip().lower() if isinstance(grado, str) else None
        if g not in _GRADOS:
            raise ValueError('El grado debe ser un número romano entre comillas, del "I" al "VII"')
        i = _GRADOS.index(g)
        a = _Acorde(escala[i + k] - 12 for k in (0, 2, 4))  # una octava bajo la melodía
        a.nombre = grados[i].replace("_dis", "°")
        return a

    return {"escala": escala, "acorde": acorde}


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


# --- Clase 5: las funciones del estudiante como «máquinas» y su propio módulo musical ---
def _es_lista_de_notas(v):
    return isinstance(v, (list, tuple)) and len(v) > 0 and all(isinstance(x, int) and not isinstance(x, bool) and 0 <= x <= 127 for x in v)


def _funciones(source, env):
    """Las funciones que definió el estudiante; `lista` dice si el parámetro se usa como lista."""
    res = []
    for node in ast.parse(source).body:
        if not isinstance(node, ast.FunctionDef) or not callable(env.get(node.name)):
            continue
        listas = set()
        for x in ast.walk(node):
            cand = [x.iter] if isinstance(x, (ast.For, ast.comprehension)) else [x.value] if isinstance(x, ast.Subscript) else x.args if isinstance(x, ast.Call) and getattr(x.func, "id", "") in ("len", "reversed", "sorted") else []
            for c in cand:
                for y in ast.walk(c):
                    if isinstance(y, ast.Name):
                        listas.add(y.id)
        res = [f for f in res if f["name"] != node.name]
        res.append({"name": node.name, "params": [{"name": a.arg, "lista": a.arg in listas} for a in node.args.args]})
    return res


_TIPOS_ACORDE = {"mayor": [0, 4, 7], "menor": [0, 3, 7], "dis": [0, 3, 6]}
_SALTOS = {"mayor": [2, 2, 1, 2, 2, 2], "menor": [2, 1, 2, 2, 1, 2]}
_TIPO_GRADO = {"Mayor": "mayor", "Menor": "menor", "Disminuido": "dis"}


def _receta(env, nombre, defecto):
    v = env.get(nombre)
    return v if isinstance(v, list) and v and all(isinstance(x, int) for x in v) else defecto


def _propio(env, tonica, tipo):
    """Módulo musical hecho con las funciones del estudiante: `escala(fundamental, tipo)` y `acorde(fundamental, tipo)`."""
    info = {"escala": None, "acordes": None, "errorEscala": None, "errorAcorde": None}
    nuevo = {}
    base = [tonica + i for i in _ESCALAS[tipo][0]]
    notas = base + [n + 12 for n in base] + [tonica + 24]
    f = env.get("escala")
    if callable(f):
        try:
            receta = _receta(env, "escala_" + tipo, _SALTOS[tipo])
            baja, alta = f(tonica, receta), f(tonica + 12, receta)
            if not _es_lista_de_notas(baja) or len(baja) < 7 or not _es_lista_de_notas(alta):
                raise ValueError("no entregó una lista de 7 notas")
            notas = list(baja[:7]) + list(alta[:7]) + [tonica + 24]
            info["escala"] = nuevo["mi_escala"] = notas
        except Exception as e:
            info["errorEscala"] = str(e)
    g = env.get("acorde")
    grados = [x.replace("_dis", "°") for x in _ESCALAS[tipo][1]]

    def mi_acorde(grado):
        n = grado.replace("°", "").strip().lower() if isinstance(grado, str) else None
        if n not in _GRADOS:
            raise ValueError('El grado debe ser un número romano entre comillas, del "I" al "VII"')
        i = _GRADOS.index(n)
        t = _TIPO_GRADO[_ESCALAS[tipo][2][i]]
        r = g(notas[i] - 12, _receta(env, "acorde_" + t, _TIPOS_ACORDE[t]))
        if not _es_lista_de_notas(r):
            raise ValueError("tu función acorde no entregó una lista de notas")
        a = _Acorde(r)
        a.nombre = grados[i]
        return a

    if callable(g):
        try:
            info["acordes"] = [list(mi_acorde(n)) for n in _GRADOS]
            nuevo["mi_acorde"] = mi_acorde
        except Exception as e:
            info["errorAcorde"] = str(e)
    return nuevo, info


def run_llamada(source, expr, ayudas=True, extras=()):
    """Usa una «máquina»: ejecuta el código (sin contar lo que suena) y luego evalúa la llamada `expr`."""
    global _events, _cursor, _names, _aliases, _out
    _events, _cursor, _out = [], 0.0, []
    _names, _aliases = _collect_names(source) if _parsea(source) else ({}, set())
    try:
        env = _env(ayudas, extras)
        exec(_compilar(source), env)
        _events, _cursor = [], 0.0
        value = eval(compile(expr, "<prueba>", "eval"), env)
    except Exception as e:
        return json.dumps({"ok": False, "nada": False, "value": None, "events": [], "error": {"type": type(e).__name__, "message": str(e)}})
    return json.dumps({"ok": True, "nada": value is None, "value": _simple(value), "events": _events})


def _parsea(source):
    try:
        ast.parse(source)
        return True
    except SyntaxError:
        return False


def _env(ayudas, extras):
    env = {"play": play, "playNote": play, "rest": rest,  # playNote: nombre antiguo, para proyectos ya guardados
           "print": _print, "__name__": "__student__"}
    if ayudas:
        env.update(_AYUDAS)
    for n in extras:
        if n in _EXTRAS:
            env[n] = _EXTRAS[n]
        elif n.startswith("modulo:"):  # modulo:<tónica>:<mayor|menor>
            _m, tonica, tipo = n.split(":")
            env.update(_modulo(int(tonica), tipo))
        elif n.startswith("biblio:"):  # el código de la celda «Mis funciones»: presta sus funciones, pero no suena
            env["_recorrer"] = _recorrer
            try:
                exec(compile(n[7:], "<biblioteca>", "exec"), env)
            except Exception as e:
                raise RuntimeError("Hay un error en la celda «Mis funciones»: {}".format(e)) from None
        elif n.startswith("propio:"):
            _m, tonica, tipo = n.split(":")
            env.update(_propio(env, int(tonica), tipo)[0])
    env["_recorrer"] = _recorrer
    return env


def run_student_code(source, ayudas=True, extras=()):
    """Devuelve JSON: {ok, events, totalBeats, output, error?}.
    ayudas: si las funciones de teoría (escala_mayor...) están a mano; extras: funciones incluidas por la clase."""
    global _events, _cursor, _names, _aliases, _out
    _events, _cursor, _out = [], 0.0, []
    _names, _aliases = _collect_names(source)
    try:
        env = _env(ayudas, extras)
        _events, _cursor, _out = [], 0.0, []  # lo que haya sonado en «Mis funciones» no cuenta
        previas = dict(env)
        exec(_compilar(source), env)
    except Exception as e:  # el mensaje se muestra al estudiante
        return json.dumps({"ok": False, "error": _error(e, "<celda>"), "events": _events, "totalBeats": _cursor, "output": "".join(_out)})
    eventos, fin, propio = list(_events), _cursor, None
    for n in extras:
        if n.startswith("propio:"):
            _m, tonica, tipo = n.split(":")
            propio = _propio(env, int(tonica), tipo)[1]
    return json.dumps({"ok": True, "events": eventos, "totalBeats": fin, "output": "".join(_out), "listas": _listas(env, previas),
                       "funciones": _funciones(source, env), "propio": propio})


def run_probe(source, expr, ayudas=True, extras=()):
    """Ejecuta el código del estudiante y evalúa una expresión (para revisar sus funciones con entradas conocidas)."""
    global _events, _cursor, _names, _aliases, _out
    _events, _cursor, _out = [], 0.0, []
    _names, _aliases = _collect_names(source)
    try:
        env = _env(ayudas, extras)
        exec(_compilar(source), env)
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
