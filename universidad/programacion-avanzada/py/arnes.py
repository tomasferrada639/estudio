# Ejecuta el programa del estudiante y sus pruebas, y resume lo ocurrido para la página
import sys, io, json, traceback, os, ast, builtins
import simulador as S


class _Salida(io.TextIOBase):
    def __init__(self): self.t, self.n = [], 0
    def write(self, x):
        self.n += len(x)
        if self.n > 60000: raise S.ErrorDeSimulacion('el programa imprimió demasiado texto')
        self.t.append(x); return len(x)
    def flush(self): pass


def _error(e, archivo):
    tb, linea = e.__traceback__, None
    while tb:
        if tb.tb_frame.f_code.co_filename == archivo: linea = tb.tb_lineno
        tb = tb.tb_next
    if isinstance(e, SyntaxError) and e.filename == archivo: linea = e.lineno
    t = ''.join(traceback.format_exception_only(type(e), e)).strip().split('\n')[-1]
    if isinstance(e, (S.ErrorDeSimulacion, S.FalloDeQt)): t = str(e)[:1].upper() + str(e)[1:]
    return {'linea': linea, 'texto': t}


def _input(m=''): raise RuntimeError('input() no está disponible en la página. Asigne el valor a una variable')


def correr(codigo, prueba='', archivos=None, semilla=0, azar=0.0):
    for f in os.listdir('.'):
        if os.path.isfile(f): os.remove(f)
    for n, t in (archivos or {}).items():
        if os.path.dirname(n): os.makedirs(os.path.dirname(n), exist_ok=True)
        open(n, 'w', encoding='utf-8').write(t)
    builtins.input = _input; S.reiniciar(semilla, azar); sal, r, viejo = _Salida(), {'marcas': [], 'error': None, 'donde': 'codigo'}, sys.stdout
    sim = S.necesita(codigo) or S.necesita(prueba); sys.stdout = sal; mm = sys.modules.get('__main__'); g = S.principal(S.entorno() if sim else {'__name__': '__main__'}); sys.setrecursionlimit(900)
    def corre(c, arch, g):
        if sim: S.ejecuta(c, g, arch)
        else: exec(compile(c, arch, 'exec'), g)
    try:
        try: corre(codigo, '<codigo>', g)
        except SystemExit: pass
        r['salida'] = ''.join(sal.t); r['registro'] = S.P.registro[:600] if sim and (len(S.P.hilos) > 1 or S.P.qt) else []
        r['ventanas'] = [S.ventana(w) for w in (S.P.qt.ventanas if S.P.qt else []) if w._vis][:3]
        if prueba:
            r['donde'] = 'prueba'; sys.stdout = _Salida()
            def revisar(ok, bien, mal): r['marcas'].append([bool(ok), bien if ok else mal])
            def levanta(exc, f, *a, **k):
                try: f(*a, **k)
                except exc: return True
                except Exception: return False
                return False
            def simular(c, semilla=0, azar=0.0):
                # Corre un fragmento aparte, con los nombres del estudiante, y entrega lo que imprimió
                antes, sys.stdout = sys.stdout, _Salida(); P0 = S.P; S.P = S.Planificador(semilla, azar)
                try: S.ejecuta(c, g, '<prueba>'); return ''.join(sys.stdout.t)
                finally: ultimo[0] = S.P; S.P = P0; sys.stdout = antes
            ultimo = [None]
            g.update(revisar=revisar, levanta=levanta, simular=simular, salida=r['salida'], fuente=codigo, arbol=ast.parse(codigo), ast=ast, usuario=S.Usuario(), planificador=lambda: ultimo[0] or S.P)
            S.reiniciar(); corre(prueba, '<prueba>', g)
    except BaseException as e:
        r['error'] = _error(e, '<codigo>'); r.setdefault('salida', ''.join(sal.t)); r.setdefault('registro', S.P.registro[:600] if sim and (len(S.P.hilos) > 1 or S.P.qt) else []); r.setdefault('ventanas', [])
    finally:
        sys.stdout = viejo
        if mm: sys.modules['__main__'] = mm
    return json.dumps(r)
