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
        if isinstance(node, ast.Call) and getattr(node.func, "id", "") == "playNote" and node.args:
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
        if n == arg_name or n.startswith("_") or n in _aliases or n in ("playNote", "rest"):
            continue
        if isinstance(value, (list, tuple)):
            if v is value:
                return n
        elif type(value) is int and type(v) is int and v == value:
            return n
    return arg_name


def playNote(note, duration=1):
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


def run_student_code(source):
    """Devuelve JSON: {ok, events, totalBeats, error?}"""
    global _events, _cursor, _names, _aliases
    _events, _cursor = [], 0.0
    _names, _aliases = _collect_names(source)
    env = {"playNote": playNote, "rest": rest, "__name__": "__student__"}
    try:
        exec(compile(source, "<celda>", "exec"), env)
    except Exception as e:  # el mensaje se muestra al estudiante
        line = getattr(e, "lineno", None)
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == "<celda>":
                line = tb.tb_lineno
            tb = tb.tb_next
        return json.dumps({"ok": False, "error": {"type": type(e).__name__, "message": str(e), "line": line},
                           "events": _events, "totalBeats": _cursor})
    return json.dumps({"ok": True, "events": _events, "totalBeats": _cursor})
