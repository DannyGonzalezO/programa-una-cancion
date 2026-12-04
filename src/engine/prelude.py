# Preludio de Programa tu música: API que ven los estudiantes.
# Ejecuta el código del estudiante y devuelve eventos de nota en JSON.
import ast, json, sys

_events = []
_cursor = 0.0
_names = {}   # línea -> nombre de variable usada como nota


def _collect_names(source):
    names = {}
    try:
        tree = ast.parse(source)
    except SyntaxError:
        return names
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and getattr(node.func, "id", "") == "playNote" and node.args:
            a = node.args[0]
            if isinstance(a, ast.Name):
                names[node.lineno] = a.id
    return names


def playNote(note, duration=1):
    global _cursor
    if not isinstance(duration, (int, float)) or duration <= 0:
        raise ValueError("La duración debe ser un número mayor que 0")
    pitches = list(note) if isinstance(note, (list, tuple)) else [note]
    for p in pitches:
        if not isinstance(p, int) or not (0 <= p <= 127):
            raise ValueError("La nota debe ser un número entero entre 0 y 127")
    line = sys._getframe(1).f_lineno
    _events.append({
        "pitches": pitches, "start": _cursor, "duration": duration,
        "line": line, "name": _names.get(line),
    })
    _cursor += duration


def rest(duration=1):
    global _cursor
    _cursor += duration


def run_student_code(source):
    """Devuelve JSON: {ok, events, totalBeats, error?}"""
    global _events, _cursor, _names
    _events, _cursor, _names = [], 0.0, _collect_names(source)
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
