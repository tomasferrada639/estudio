# Ejecuta programas con threading, queue, socket, PyQt6, flask y requests dentro del navegador.
# Cada thread es un generador y un planificador decide a quién le toca, con un reloj virtual.
# Para lograrlo se reescribe el árbol sintáctico del programa, de modo que toda llamada pueda pausarse.
import ast, collections, functools, heapq, importlib, inspect, itertools, json as _json, random as _random, re as _re, sys, traceback, types, urllib.parse as _url

CEDE = ('cede',)


class ErrorDeSimulacion(RuntimeError):
    pass


class Hilo:
    def __init__(self, nombre, gen, daemon=False, objeto=None):
        self.nombre, self.gen, self.daemon, self.objeto = nombre, gen, daemon, objeto
        self.estado, self.valor, self.token, self.porque, self.esperan, self.lista = 'nuevo', None, 0, '', [], None


class Planificador:
    def __init__(self, semilla=0, azar=0.0):
        self.t, self.listos, self.reloj, self.hilos, self.registro, self.actual = 0.0, collections.deque(), [], [], [], None
        self.n, self.azar, self.rng, self.avisos, self.pasos, self.limite = itertools.count(), azar, _random.Random(semilla), [], 0, 400000
        self.latencia, self.segmento, self.puertos, self.apps, self.qt, self.cn = 0.01, 1460, {}, {}, None, itertools.count(1)

    def anota(self, tipo, detalle='', hilo=None, **mas):
        h = hilo or self.actual
        self.registro.append({'t': round(self.t, 6), 'h': h.nombre if h else '', 'k': tipo, 'd': detalle, **mas})

    def crea(self, nombre, gen, daemon=False, objeto=None, primero=False):
        h = Hilo(nombre, gen, daemon, objeto); self.hilos.append(h); h.estado = 'listo'
        (self.listos.appendleft if primero else self.listos.append)(h); self.anota('inicio', '', h); return h

    # ---- Peticiones que hacen las primitivas
    def espera(self, lista, porque, plazo=None, tipo='espera'):
        h = self.actual; h.token += 1; h.porque, h.lista, h.estado = porque, lista, 'espera'
        if lista is not None: lista.append(h)
        if plazo is not None: heapq.heappush(self.reloj, (self.t + max(0, plazo), next(self.n), h, h.token))
        self.anota(tipo, porque)
        r = yield ('bloquea',)
        self.anota('sigue', porque); return r

    def despierta(self, h, valor=True):
        if h.estado != 'espera': return
        if h.lista is not None and h in h.lista: h.lista.remove(h)
        h.estado, h.valor, h.lista = 'listo', valor, None; h.token += 1; self.listos.append(h)

    def duerme(self, d):
        if d < 0: raise ValueError('sleep length must be non-negative')
        yield from self.espera(None, f'{d:g}', d, 'duerme')

    # ---- Ejecución
    def paso(self, h):
        self.pasos += 1
        if self.pasos > self.limite: raise ErrorDeSimulacion('el programa no termina. Revise si algún ciclo no tiene condición de salida')
        antes, self.actual = self.actual, h; v, h.valor = h.valor, None; h.estado = 'corre'
        try:
            r = h.gen.send(v)
            if r is CEDE: h.estado = 'listo'; self.listos.append(h)
        except StopIteration: self.termina(h)
        except SystemExit: self.termina(h)
        except ErrorDeSimulacion: raise
        except FalloDeQt as e: self.anota('error', str(e), h); raise
        except BaseException as e:
            if h.nombre == 'MainThread': self.termina(h); h.error = e
            else:
                tb = ''.join(traceback.format_exception_only(type(e), e)).strip()
                print(f'Exception in thread {h.nombre}:\n{tb}'); self.anota('error', tb, h); self.termina(h)
        finally: self.actual = antes

    def termina(self, h):
        h.estado = 'fin'; self.anota('fin', '', h)
        for q in list(h.esperan): self.despierta(q)

    def avanza(self, hasta=None):
        # Adelanta el reloj hasta el próximo que despierta. Devuelve False si nadie puede seguir
        while self.reloj:
            t, _, h, tok = self.reloj[0]
            if h.token != tok or h.estado != 'espera': heapq.heappop(self.reloj); continue
            if self.solo_demonios(): return False
            heapq.heappop(self.reloj); self.t = max(self.t, t)
            if h.lista is not None and h in h.lista: h.lista.remove(h)
            h.estado, h.valor, h.lista = 'listo', False, None; h.token += 1; self.listos.append(h); return True
        return False

    def solo_demonios(self): return all(h.daemon or h.estado == 'fin' for h in self.hilos)

    def corre(self, gen):
        m = self.crea('MainThread', gen); m.error = None
        while not self.solo_demonios():
            if self.listos: self.paso(self.listos.popleft())
            elif not self.avanza():
                if self.solo_demonios() or m.porque == 'event loop' and m.estado == 'espera': break
                L = [h for h in self.hilos if h.estado == 'espera' and not h.daemon]; self.anota('muerto', '', m)
                raise ErrorDeSimulacion('interbloqueo. ' + '. '.join(f'{h.nombre} espera {h.porque}' for h in L))
        for h in self.hilos:
            if h.estado != 'fin': self.anota('corte', '', h)
        if m.error: raise m.error

    # Llamadas que vienen desde código que no se puede pausar, como una lambda o una property
    def sincrono(self, gen):
        yo = self.actual
        try:
            r = next(gen)
            while True:
                if r is CEDE: r = gen.send(None); continue
                while yo.estado == 'espera':
                    otros = [h for h in self.listos if h is not yo]
                    if otros: self.listos.remove(otros[0]); self.paso(otros[0])
                    elif not self.avanza(): raise ErrorDeSimulacion(f'interbloqueo. {yo.nombre} espera {yo.porque}')
                if yo in self.listos: self.listos.remove(yo)
                yo.estado = 'corre'; v, yo.valor = yo.valor, None; r = gen.send(v)
        except StopIteration as e: return e.value


P = Planificador()


sys.unraisablehook = lambda *a: None  # threads daemon que se descartan al terminar


def reiniciar(semilla=0, azar=0.0):
    global P
    viejo, P = P, Planificador(semilla, azar)
    if viejo.actual: # se reinicia desde una prueba en curso
        h = viejo.actual; P.hilos.append(h); P.actual = h
        P.anota('inicio', '', h)
    return P


def bloquea(genf):
    @functools.wraps(genf)
    def w(*a, **k): return P.sincrono(genf(*a, **k))
    w._g = genf; return w


def _c(f, /, *a, **k):
    g = getattr(f, '_g', None)
    if g is not None and not isinstance(f, type):
        if isinstance(f, types.MethodType): return (yield from g(f.__self__, *a, **k))
        return (yield from g(*a, **k))
    if isinstance(f, type) and f.__new__ is object.__new__ and type(f).__call__ is type.__call__ and getattr(f.__init__, '_g', None):
        o = f.__new__(f); yield from f.__init__._g(o, *a, **k); return o
    return f(*a, **k)


def _toca(): return P.azar and P.rng.random() < P.azar


class _Ya:
    def __init__(self, m, v): self.m, self.v = m, v
    def __enter__(self): return self.v
    def __exit__(self, *e): return self.m.__exit__(*e)


def _ent(m):
    f = getattr(type(m), '__enter__', None)
    if f is None: raise TypeError(f"'{type(m).__name__}' object does not support the context manager protocol")
    return _Ya(m, (yield from _c(f, m)))


# ---------------------------------------------------------------- Reescritura del programa
class Reescribe(ast.NodeTransformer):
    def __init__(self): self.en = False; self.tmp = itertools.count()

    def fun(self, n):
        for q in ast.walk(n):
            if isinstance(q, (ast.Yield, ast.YieldFrom)):
                p = n; dueno = None
                for z in ast.walk(n):
                    if isinstance(z, (ast.FunctionDef, ast.Lambda)) and z is not n and q in ast.walk(z): dueno = z
                if dueno is None: # función generadora del propio estudiante
                    antes, self.en = self.en, False; n.body = [self.visit(b) for b in n.body]; self.en = antes; return n
        antes, self.en = self.en, True; n.body = self.cuerpo(n.body); self.en = antes
        n.body.append(ast.Expr(ast.IfExp(ast.Constant(False), ast.Yield(None), ast.Constant(None))))
        n.decorator_list = [self.visit(d) if self.en else d for d in n.decorator_list] + [ast.Name('_w', ast.Load())]
        return n

    visit_FunctionDef = fun

    def visit_AsyncFunctionDef(self, n): return n

    def visit_ClassDef(self, n):
        antes, self.en = self.en, False; n.body = [self.visit(b) for b in n.body]; self.en = antes; return n

    def visit_Lambda(self, n):
        antes, self.en = self.en, False; self.generic_visit(n); self.en = antes; return n

    def comp(self, n):
        # La primera fuente se evalúa afuera y puede pausarse. El resto de la expresión no
        f = self.visit(n.generators[0].iter); antes, self.en = self.en, False; self.generic_visit(n); self.en = antes; n.generators[0].iter = f; return n
    visit_ListComp = visit_SetComp = visit_DictComp = visit_GeneratorExp = comp

    def cuerpo(self, L):
        o = []
        for s in L:
            if self.en and not isinstance(s, (ast.Global, ast.Nonlocal, ast.FunctionDef, ast.ClassDef, ast.Import, ast.ImportFrom)) and not (isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant)):
                o.append(ast.copy_location(ast.If(ast.Call(ast.Name('_toca', ast.Load()), [], []), [ast.Expr(ast.Yield(ast.Name('_CEDE', ast.Load())))], []), s))
            r = self.visit(s); o.extend(r if isinstance(r, list) else [r])
        return o

    def generic_visit(self, n):
        for c, v in ast.iter_fields(n):
            if isinstance(v, list) and v and isinstance(v[0], ast.stmt): setattr(n, c, self.cuerpo(v))
            elif isinstance(v, list): setattr(n, c, [self.visit(x) if isinstance(x, ast.AST) else x for x in v])
            elif isinstance(v, ast.AST): setattr(n, c, self.visit(v))
        return n

    def visit_Call(self, n):
        self.generic_visit(n)
        if not self.en or (isinstance(n.func, ast.Name) and n.func.id in ('super', 'locals', 'globals', 'isinstance', 'len')): return n
        return ast.copy_location(ast.YieldFrom(ast.Call(ast.Name('_c', ast.Load()), [n.func] + n.args, n.keywords)), n)

    def visit_With(self, n):
        self.generic_visit(n)
        if self.en:
            for i in n.items: i.context_expr = ast.copy_location(ast.YieldFrom(ast.Call(ast.Name('_ent', ast.Load()), [i.context_expr], [])), i.context_expr)
        return n

    def visit_AugAssign(self, n):
        self.generic_visit(n)
        simple = isinstance(n.target, ast.Name) or (isinstance(n.target, ast.Attribute) and isinstance(n.target.value, (ast.Name, ast.Attribute))) or (isinstance(n.target, ast.Subscript) and isinstance(n.target.slice, (ast.Name, ast.Constant)))
        if not self.en or not simple: return n
        lee = ast.parse(ast.unparse(n.target), mode='eval').body; v = f'_t{next(self.tmp)}'
        L = [ast.Assign([ast.Name(v, ast.Store())], lee), ast.If(ast.Call(ast.Name('_toca', ast.Load()), [], []), [ast.Expr(ast.Yield(ast.Name('_CEDE', ast.Load())))], []),
             ast.Assign([n.target], ast.Call(ast.Name('_op', ast.Load()), [ast.Constant(type(n.op).__name__), ast.Name(v, ast.Load()), n.value], []))]
        return [ast.copy_location(x, n) for x in L]

    def visit_Import(self, n):
        o = []
        for a in n.names:
            if a.name.split('.')[0] in FALSOS: o.append(ast.copy_location(ast.Assign([ast.Name(a.asname or a.name.split('.')[0], ast.Store())], ast.Call(ast.Name('_imp', ast.Load()), [ast.Constant(a.name if a.asname else a.name.split('.')[0])], [])), n))
            else: o.append(ast.copy_location(ast.Import([a]), n))
        return o

    def visit_ImportFrom(self, n):
        if not n.module or n.module.split('.')[0] not in FALSOS: return n
        return [ast.copy_location(ast.Assign([ast.Name(a.asname or a.name, ast.Store())], ast.Call(ast.Name('_trae', ast.Load()), [ast.Constant(n.module), ast.Constant(a.name)], [])), n) for a in n.names]


_OPS = {k: getattr(__import__('operator'), 'i' + v) for k, v in dict(Add='add', Sub='sub', Mult='mul', Div='truediv', FloorDiv='floordiv', Mod='mod', Pow='pow', BitOr='or', BitAnd='and', BitXor='xor', LShift='lshift', RShift='rshift', MatMult='matmul').items()}


def _imp(nombre):
    m = FALSOS[nombre.split('.')[0]]
    for p in nombre.split('.')[1:]: m = getattr(m, p)
    return m


def _trae(mod, nombre):
    try: return getattr(_imp(mod), nombre)
    except AttributeError: raise ImportError(f"cannot import name '{nombre}' from '{mod}'") from None


def prepara(codigo, archivo='<exec>'):
    a = ast.parse(codigo, archivo); glob = set()
    # Los nombres del programa principal siguen siendo globales aunque se ejecute como un generador
    def nombres(L):
        for s in L:
            if isinstance(s, (ast.FunctionDef, ast.ClassDef)): glob.add(s.name); continue
            if isinstance(s, (ast.Import, ast.ImportFrom)):
                for q in s.names: glob.add(q.asname or q.name.split('.')[0])
                continue
            for q in ast.walk(s):
                if isinstance(q, ast.Name) and isinstance(q.ctx, (ast.Store, ast.Del)): glob.add(q.id)
                if isinstance(q, ast.ExceptHandler) and q.name: glob.add(q.name)
                if isinstance(q, (ast.FunctionDef, ast.ClassDef)): glob.add(q.name)
                if isinstance(q, (ast.Import, ast.ImportFrom)):
                    for z in q.names: glob.add(z.asname or z.name.split('.')[0])
    nombres(a.body); r = Reescribe(); r.en = True; cu = r.cuerpo(a.body) or [ast.Pass()]
    glob = sorted(g for g in glob if g != '*')
    f = ast.FunctionDef('_principal', ast.arguments([], [], None, [], [], None, []), ([ast.Global(glob)] if glob else []) + cu + [ast.Expr(ast.IfExp(ast.Constant(False), ast.Yield(None), ast.Constant(None)))], [], None, type_params=[])
    m = ast.Module([f], []); ast.fix_missing_locations(m); return compile(m, archivo, 'exec')


def _print(*a, sep=' ', end='\n', file=None, flush=False):
    if file is not None: return print(*a, sep=sep, end=end, file=file)
    t = sep.join(str(x) for x in a); print(t, end=end)
    if P.actual: P.anota('print', t)


def entorno():
    return {'__name__': '__main__', '__builtins__': __builtins__, '_w': bloquea, '_c': _c, '_ent': _ent, '_toca': _toca, '_CEDE': CEDE, '_op': lambda o, a, b: _OPS[o](a, b), '_imp': _imp, '_trae': _trae, 'print': _print}


def principal(d):
    """Módulo __main__ propio para el programa del estudiante. pickle busca ahí las clases."""
    m = types.ModuleType('__main__'); m.__dict__.update(d); sys.modules['__main__'] = m; return m.__dict__


def ejecuta(codigo, g=None, archivo='<exec>'):
    g = g if g is not None else entorno(); exec(prepara(codigo, archivo), g); gen = g['_principal']()
    P.corre(gen); return g


# ---------------------------------------------------------------- threading
_num = {'Lock': itertools.count(1)}


class _ConNombre:
    # Usa el nombre de la variable global que refiere al objeto, si existe
    @property
    def nombre(self):
        m = sys.modules.get('__main__'); v = next((k for k, x in list(vars(m).items()) if x is self and not k.startswith('_')), None) if m else None
        return f'{self._clase} {v or self._id}'


class Lock(_ConNombre):
    _clase = 'lock'
    def __init__(self): self._dueno, self._cola, self._id = None, [], next(P.cn)
    @bloquea
    def acquire(self, blocking=True, timeout=-1):
        yo = P.actual
        if self._dueno is None: self._dueno = yo; P.anota('toma', self.nombre); return True
        if not blocking: return False
        r = yield from P.espera(self._cola, f'{self.nombre}, que tiene {self._dueno.nombre}', None if timeout is None or timeout < 0 else timeout)
        if r: P.anota('toma', self.nombre)
        return bool(r)
    def release(self):
        if self._dueno is None: raise RuntimeError('release unlocked lock')
        P.anota('suelta', self.nombre); self._dueno = None
        if self._cola: h = self._cola[0]; self._dueno = h; P.despierta(h)
    def locked(self): return self._dueno is not None
    @bloquea
    def __enter__(self): return (yield from self.acquire._g(self))
    def __exit__(self, *e): self.release()


class RLock(Lock):
    def __init__(self): super().__init__(); self._veces = 0
    @bloquea
    def acquire(self, blocking=True, timeout=-1):
        if self._dueno is P.actual: self._veces += 1; return True
        r = yield from Lock.acquire._g(self, blocking, timeout)
        if r: self._veces = 1
        return r
    def release(self):
        if self._dueno is not P.actual: raise RuntimeError('cannot release un-acquired lock')
        self._veces -= 1
        if self._veces == 0: super().release(); self._veces = 0


class Event(_ConNombre):
    _clase = 'evento'
    def __init__(self): self._ok, self._cola, self._id = False, [], next(P.cn)
    def set(self):
        self._ok = True; P.anota('set', self.nombre)
        for h in list(self._cola): P.despierta(h)
    def clear(self): self._ok = False
    def is_set(self): return self._ok
    isSet = is_set
    @bloquea
    def wait(self, timeout=None):
        if self._ok: return True
        yield from P.espera(self._cola, self.nombre, timeout); return self._ok


class Semaphore:
    def __init__(self, value=1):
        if value < 0: raise ValueError('semaphore initial value must be >= 0')
        self._v, self._cola, self.nombre = value, [], f'semáforo {next(P.cn)}'
    @bloquea
    def acquire(self, blocking=True, timeout=None):
        if self._v > 0: self._v -= 1; return True
        if not blocking: return False
        return bool((yield from P.espera(self._cola, self.nombre, timeout)))
    def release(self, n=1):
        for _ in range(n):
            if self._cola: P.despierta(self._cola[0])
            else: self._v += 1
    @bloquea
    def __enter__(self): return (yield from self.acquire._g(self))
    def __exit__(self, *e): self.release()


class Condition:
    def __init__(self, lock=None): self._lock, self._cola, self.nombre = lock or RLock(), [], f'condición {next(P.cn)}'; self.acquire, self.release = self._lock.acquire, self._lock.release
    @bloquea
    def __enter__(self): return (yield from _c(self._lock.acquire))
    def __exit__(self, *e): self._lock.release()
    @bloquea
    def wait(self, timeout=None):
        self._lock.release(); r = yield from P.espera(self._cola, self.nombre, timeout); yield from _c(self._lock.acquire); return bool(r)
    @bloquea
    def wait_for(self, predicate, timeout=None):
        while not (yield from _c(predicate)): yield from self.wait._g(self, timeout)
        return True
    def notify(self, n=1):
        for h in list(self._cola)[:n]: P.despierta(h)
    def notify_all(self): self.notify(len(self._cola))


class Thread:
    def __init__(self, group=None, target=None, name=None, args=(), kwargs=None, *, daemon=None):
        k = getattr(P, 'cuenta', 0) + 1
        if name is None: P.cuenta = k; name = f'Thread-{k}' + (f' ({target.__name__})' if hasattr(target, '__name__') else '')
        self.name, self._target, self._args, self._kwargs, self._h = str(name), target, args, kwargs or {}, None
        self.daemon = bool(P.actual and P.actual.daemon) if daemon is None else daemon
    @bloquea
    def run(self):
        if self._target: yield from _c(self._target, *self._args, **self._kwargs)
    @bloquea
    def start(self):
        if not hasattr(self, '_h'): raise RuntimeError('thread.__init__() not called')
        if self._h: raise RuntimeError('threads can only be started once')
        self._h = P.crea(self.name, _c(self.run), self.daemon, self, True); P.anota('start', self.name); yield CEDE
    @bloquea
    def join(self, timeout=None):
        if not self._h: raise RuntimeError('cannot join thread before it is started')
        if self._h is P.actual: raise RuntimeError('cannot join current thread')
        if self._h.estado != 'fin': yield from P.espera(self._h.esperan, f'el término de {self.name}', timeout)
    def is_alive(self): return bool(self._h) and self._h.estado != 'fin'
    @property
    def ident(self): return id(self._h) % 100000 if self._h else None
    def __repr__(self): return f'<Thread({self.name}, {"started" if self.is_alive() else "stopped" if self._h else "initial"})>'


class Timer(Thread):
    def __init__(self, interval, function, args=None, kwargs=None):
        super().__init__(); self.interval, self.function, self.args, self.kwargs, self.finished = interval, function, args or [], kwargs or {}, Event()
    def cancel(self): self.finished.set()
    @bloquea
    def run(self):
        yield from self.finished.wait._g(self.finished, self.interval)
        if not self.finished.is_set(): yield from _c(self.function, *self.args, **self.kwargs)
        self.finished._ok = True


class _Principal(Thread):
    def __init__(self, h): self.name, self._h, self.daemon = h.nombre, h, h.daemon


def current_thread(): return P.actual.objeto or _Principal(P.actual)


def modulo(nombre, **d):
    m = types.ModuleType(nombre); m.__dict__.update(d); return m


threading = modulo('threading', Thread=Thread, Lock=Lock, RLock=RLock, Event=Event, Semaphore=Semaphore, BoundedSemaphore=Semaphore, Condition=Condition, Timer=Timer, current_thread=current_thread, currentThread=current_thread,
                   main_thread=lambda: _Principal(P.hilos[0]), enumerate=lambda: [h.objeto or _Principal(h) for h in P.hilos if h.estado != 'fin'], active_count=lambda: sum(h.estado != 'fin' for h in P.hilos), get_ident=lambda: id(P.actual) % 100000)

# ---------------------------------------------------------------- time
import time as _time
_hora0 = 1798700400.0


@bloquea
def sleep(secs): yield from P.duerme(secs)


def _reloj(): return P.t


def _local(s=None): return _time.gmtime(_hora0 + P.t if s is None else s)


time = modulo('time', sleep=sleep, time=lambda: _hora0 + P.t, perf_counter=_reloj, monotonic=_reloj, process_time=_reloj, localtime=_local, gmtime=_local, strftime=lambda f, t=None: _time.strftime(f, t or _local()), ctime=lambda s=None: _time.asctime(_local(s)))


# ---------------------------------------------------------------- queue
class Empty(Exception): pass
class Full(Exception): pass


class Queue(_ConNombre):
    _clase = 'cola'
    def __init__(self, maxsize=0): self.maxsize, self._d, self._sac, self._pon, self._fin, self._pend = maxsize, self._nueva(), [], [], [], 0; self._id = next(P.cn)
    def _nueva(self): return collections.deque()
    def _mete(self, x): self._d.append(x)
    def _toma(self): return self._d.popleft()
    def qsize(self): return len(self._d)
    def empty(self): return not self._d
    def full(self): return 0 < self.maxsize <= len(self._d)
    @bloquea
    def put(self, item, block=True, timeout=None):
        while self.full():
            if not block: raise Full
            if not (yield from P.espera(self._pon, f'espacio en la {self.nombre}', timeout)): raise Full
        self._mete(item); self._pend += 1; P.anota('put', self.nombre)
        if self._sac: P.despierta(self._sac[0])
    @bloquea
    def get(self, block=True, timeout=None):
        while not self._d:
            if not block: raise Empty
            if not (yield from P.espera(self._sac, f'un elemento de la {self.nombre}', timeout)): raise Empty
        x = self._toma(); P.anota('get', self.nombre)
        if self._pon: P.despierta(self._pon[0])
        return x
    def put_nowait(self, x): return self.put(x, False)
    def get_nowait(self): return self.get(False)
    def task_done(self):
        if self._pend <= 0: raise ValueError('task_done() called too many times')
        self._pend -= 1
        if self._pend == 0:
            for h in list(self._fin): P.despierta(h)
    @bloquea
    def join(self):
        if self._pend: yield from P.espera(self._fin, f'que se procese la {self.nombre}')


class LifoQueue(Queue):
    def _nueva(self): return []
    def _toma(self): return self._d.pop()


class PriorityQueue(Queue):
    def _nueva(self): return []
    def _mete(self, x): heapq.heappush(self._d, x)
    def _toma(self): return heapq.heappop(self._d)


queue = modulo('queue', Queue=Queue, LifoQueue=LifoQueue, PriorityQueue=PriorityQueue, SimpleQueue=Queue, Empty=Empty, Full=Full)


# ---------------------------------------------------------------- concurrent.futures
class Future:
    def __init__(self): self._ok, self._r, self._e = Event(), None, None
    @bloquea
    def result(self, timeout=None):
        if not (yield from self._ok.wait._g(self._ok, timeout)): raise TimeoutError()
        if self._e: raise self._e
        return self._r
    def done(self): return self._ok.is_set()


class ThreadPoolExecutor:
    def __init__(self, max_workers=5, **k): self._n, self._q, self._w, self._h = max_workers, Queue(), [], None
    @bloquea
    def _obrero(self):
        while True:
            x = yield from self._q.get._g(self._q)
            if x is None: return
            f, fn, a, k = x
            try: f._r = yield from _c(fn, *a, **k)
            except Exception as e: f._e = e
            f._ok.set()
    @bloquea
    def submit(self, fn, *a, **k):
        f = Future(); yield from self._q.put._g(self._q, (f, fn, a, k))
        if len(self._w) < self._n: t = Thread(target=self._obrero, name=f'ThreadPoolExecutor-0_{len(self._w)}'); self._w.append(t); yield from t.start._g(t)
        return f
    @bloquea
    def map(self, fn, *its):
        L = []
        for a in zip(*its): L.append((yield from self.submit._g(self, fn, *a)))
        return _resultados(L)
    @bloquea
    def shutdown(self, wait=True):
        for _ in self._w: yield from self._q.put._g(self._q, None)
        for t in self._w: yield from t.join._g(t)
    def __enter__(self): return self
    def __exit__(self, *e): self.shutdown()


def _resultados_f(L):
    L = list(L)
    while L:
        for f in [x for x in L if x.done()]: L.remove(f); yield f
        if L: L[0]._ok.wait()


def _resultados(L):
    for f in L: yield f.result()


concurrent = modulo('concurrent', futures=modulo('concurrent.futures', ThreadPoolExecutor=ThreadPoolExecutor, Future=Future, as_completed=lambda L: _resultados_f(L)))


# ---------------------------------------------------------------- socket
class _Tubo:
    def __init__(self): self.d, self.cerrado, self.cola, self.roto = collections.deque(), None, [], False


class socket:
    def __init__(self, family=2, type=1, proto=0, fileno=None): self._ent = self._sal = self._dir = self._par = self._plazo = None; self._pend, self._cola, self._escucha, self._cerr = collections.deque(), [], False, False
    def _vivo(self):
        if self._cerr: raise OSError(9, 'Bad file descriptor')
    def setsockopt(self, *a): pass
    def settimeout(self, v): self._plazo = v
    def gettimeout(self): return self._plazo
    def setblocking(self, v): self._plazo = None if v else 0
    def _norma(self, d):
        if not isinstance(d, tuple) or len(d) != 2: raise TypeError('AF_INET address must be tuple')
        return ({'': 'localhost', '0.0.0.0': 'localhost', '127.0.0.1': 'localhost'}.get(d[0], d[0]), d[1])
    def bind(self, d):
        self._vivo(); d = self._norma(d)
        if d in P.puertos: raise OSError(98, 'Address already in use')
        self._dir = d; P.puertos[d] = self
    def listen(self, n=5):
        self._vivo(); self._escucha = True
        if self._dir is None: self._dir = ('localhost', 40000 + next(P.cn)); P.puertos[self._dir] = self
    def getsockname(self): return self._dir or ('0.0.0.0', 0)
    def getpeername(self):
        if not self._par: raise OSError(107, 'Transport endpoint is not connected')
        return self._par
    @bloquea
    def accept(self):
        self._vivo()
        if not self._escucha: raise OSError(22, 'Invalid argument')
        while not self._pend:
            if not (yield from P.espera(self._cola, 'accept()', self._plazo)) and self._plazo is not None: raise TimeoutError('timed out')
            self._vivo()
        s = self._pend.popleft(); return s, s._par
    @bloquea
    def connect(self, d):
        self._vivo(); d = self._norma(d); yield from P.espera(None, 'connect()', P.latencia, 'duerme'); srv = P.puertos.get(d)
        if srv is None or not srv._escucha: raise ConnectionRefusedError(111, 'Connection refused')
        a, b, otro = _Tubo(), _Tubo(), socket(); yo = ('127.0.0.1', 50000 + next(P.cn)); self._dir, self._par, self._sal, self._ent = yo, d, a, b; otro._dir, otro._par, otro._sal, otro._ent = d, yo, b, a
        srv._pend.append(otro); P.anota('conecta', f'{d[1]}')
        if srv._cola: P.despierta(srv._cola[0])
    def _pon(self, b):
        t = self._sal
        for i in range(0, len(b), max(1, P.segmento)): t.d.append((P.t + P.latencia, bytes(b[i:i + max(1, P.segmento)]), P.actual.nombre, P.t))
        P.anota('envia', f'{len(b)} bytes')
        if t.cola: P.despierta(t.cola[0])
    def _antes(self, b):
        self._vivo()
        if isinstance(b, str) or not isinstance(b, (bytes, bytearray, memoryview)): raise TypeError(f"a bytes-like object is required, not '{type(b).__name__}'")
        if not self._sal: raise BrokenPipeError(32, 'Broken pipe')
        if self._sal.roto or self._ent.cerrado is not None: raise BrokenPipeError(32, 'Broken pipe')
    @bloquea
    def send(self, b, flags=0): self._antes(b); b = b[:65536]; self._pon(b); return len(b); yield
    @bloquea
    def sendall(self, b, flags=0): self._antes(b); self._pon(b); return None; yield
    @bloquea
    def recv(self, n, flags=0):
        self._vivo()
        if not self._ent: raise OSError(107, 'Transport endpoint is not connected')
        t, tope = self._ent, None if self._plazo is None else P.t + self._plazo
        while True:
            if t.d and t.d[0][0] <= P.t + 1e-12: break
            if not t.d and t.cerrado is not None and t.cerrado <= P.t + 1e-12:
                if t.roto: raise ConnectionResetError(104, 'Connection reset by peer')
                P.anota('recibe', '0 bytes'); return b''
            sig = t.d[0][0] if t.d else t.cerrado; plazo = None if sig is None else sig - P.t
            if tope is not None and (sig is None or tope < sig):
                plazo = tope - P.t
                if plazo <= 1e-12: raise TimeoutError('timed out')
            yield from P.espera(t.cola, 'recv()', plazo); self._vivo()
        o, desde, t0 = b'', t.d[0][2], t.d[0][3]
        while t.d and t.d[0][0] <= P.t + 1e-12 and len(o) < n:
            a, b, h, u = t.d.popleft(); q = n - len(o); o += b[:q]
            if len(b) > q: t.d.appendleft((a, b[q:], h, u))
        P.anota('recibe', f'{len(o)} bytes', de=desde, t0=round(t0, 6)); return o
    def close(self, _roto=False):
        if self._cerr: return
        self._cerr = True
        if self._dir and P.puertos.get(self._dir) is self: del P.puertos[self._dir]
        for h in list(self._cola): P.despierta(h)
        if self._sal:
            self._sal.cerrado, self._sal.roto = P.t + P.latencia, _roto
            for q in (self._sal, self._ent):
                for h in list(q.cola): P.despierta(h)
    def shutdown(self, how):
        if self._sal and how: self._sal.cerrado = P.t + P.latencia; [P.despierta(h) for h in list(self._sal.cola)]
    def fileno(self): return -1 if self._cerr else 3
    def __enter__(self): return self
    def __exit__(self, *e): self.close()


socket_ = modulo('socket', socket=socket, AF_INET=2, SOCK_STREAM=1, SOCK_DGRAM=2, SOL_SOCKET=1, SO_REUSEADDR=2, SHUT_RD=0, SHUT_WR=1, SHUT_RDWR=2, timeout=TimeoutError, error=OSError, gethostname=lambda: 'localhost', gethostbyname=lambda h: '127.0.0.1')

# ---------------------------------------------------------------- PyQt6, sin dibujar
class FalloDeQt(RuntimeError): pass


def _principal(): return P.hilos[0]


class _App:
    def __init__(self): self.ev, self.cola, self.corre, self.salir, self.ventanas = [], [], False, False, []
    def pon(self, f, a=(), t=None, nota=''): heapq.heappush(self.ev, (P.t if t is None else t, next(P.n), f, a, nota)); [P.despierta(h) for h in list(self.cola)]


def _qt():
    if P.qt is None: P.qt = _App()
    return P.qt


class _Senal:
    def __init__(self, due, nombre, tipos): self._d, self._nombre, self._tipos, self._l = due, nombre, tipos, []
    def connect(self, f, type=None):
        if isinstance(f, _Senal): f = f.emit
        if not callable(f): raise TypeError(f"argument 1 has unexpected type '{f.__class__.__name__}'")
        self._l.append(f)
    def disconnect(self, f=None):
        if f is None:
            if not self._l: raise TypeError('disconnect() failed between signal and all its connections')
            self._l.clear()
        else: self._l.remove(f)
    @bloquea
    def emit(self, *a):
        n = len(self._tipos)
        if len(a) != n and self._nombre != 'clicked': raise TypeError(f"{type(self._d).__name__}.{self._nombre}[{', '.join(t if isinstance(t, str) else t.__name__ for t in self._tipos)}] signal has {n} argument(s) but {len(a)} provided")
        for v, t in zip(a, self._tipos):
            if t in (int, str, list, dict, tuple, bytes) and not isinstance(v, t): raise TypeError(f"{type(self._d).__name__}.{self._nombre}[{t.__name__}].emit(): argument 1 has unexpected type '{type(v).__name__}'")
        P.anota('senal', self._nombre)
        for f in list(self._l):
            r = getattr(f, '__self__', None); hogar = getattr(r, '_hilo', None) or _principal()
            if hogar is P.actual: yield from _llama(f, a)
            else: _qt().pon(f, a, nota=self._nombre)


def _llama(f, a):
    try:
        ps = [p for p in inspect.signature(f).parameters.values() if p.kind in (0, 1, 2)]
        if not any(p.kind == 2 for p in ps): a = a[:len(ps)]
    except (TypeError, ValueError): pass
    return _c(f, *a)


class pyqtSignal:
    def __init__(self, *tipos, name=None): self.tipos = tipos
    def __set_name__(self, c, n): self.n = n
    def __get__(self, o, c=None):
        if o is None: return self
        if '_qobj' not in o.__dict__: raise RuntimeError(f"super-class __init__() of type {type(o).__name__} was never called")
        return o.__dict__.setdefault('_s_' + self.n, _Senal(o, self.n, self.tipos))


class QObject:
    def __init__(self, parent=None, **k): self._qobj, self._hilo, self._padre = True, P.actual, parent
    def parent(self): return self._padre
    def sender(self): return getattr(_qt(), 'emisor', None)
    def thread(self): return self._hilo
    def moveToThread(self, t): self._destino = t
    def deleteLater(self): pass
    def setObjectName(self, n): self._on = n
    def objectName(self): return getattr(self, '_on', '')


class QTimer(QObject):
    timeout = pyqtSignal()
    def __init__(self, parent=None): super().__init__(parent); self._ms, self._act, self._uno, self._gen = 0, False, False, 0
    def setInterval(self, ms):
        if not isinstance(ms, int): raise TypeError(f"setInterval(self, msec: int): argument 1 has unexpected type '{type(ms).__name__}'")
        self._ms = ms
    def interval(self): return self._ms
    def setSingleShot(self, v): self._uno = v
    def isActive(self): return self._act
    def start(self, ms=None):
        if ms is not None: self.setInterval(ms)
        self._act = True; self._gen += 1; _qt().pon(self._tic, (self._gen,), P.t + self._ms / 1000, 'timeout')
    def stop(self): self._act = False; self._gen += 1
    @bloquea
    def _tic(self, g):
        if g != self._gen or not self._act: return
        if self._uno: self._act = False
        else: _qt().pon(self._tic, (g,), P.t + max(self._ms, 1) / 1000, 'timeout')
        yield from self.timeout.emit._g(self.timeout)
    @staticmethod
    def singleShot(ms, f): _qt().pon(f, (), P.t + ms / 1000, 'singleShot')


class QThread(QObject):
    started, finished = pyqtSignal(), pyqtSignal()
    def __init__(self, parent=None): super().__init__(parent); self._t, self._int = None, False
    @bloquea
    def run(self): return; yield
    @bloquea
    def _todo(self):
        yield from self.started.emit._g(self.started); yield from _c(self.run); yield from self.finished.emit._g(self.finished)
    @bloquea
    def start(self):
        if self.isRunning(): return
        P.cuentaq = getattr(P, 'cuentaq', 0) + 1; self._t = P.crea(f'{type(self).__name__}-{P.cuentaq}', _c(self._todo), True, None, True); yield CEDE
    def isRunning(self): return bool(self._t) and self._t.estado != 'fin'
    def isFinished(self): return bool(self._t) and self._t.estado == 'fin'
    @bloquea
    def wait(self, ms=None):
        if self.isRunning(): yield from P.espera(self._t.esperan, f'el término de {self._t.nombre}', None if ms is None else ms / 1000)
        return not self.isRunning()
    def requestInterruption(self): self._int = True
    def isInterruptionRequested(self): return self._int
    def quit(self): pass
    @staticmethod
    @bloquea
    def msleep(ms): yield from P.duerme(ms / 1000)


class QMutex:
    def __init__(self): self._l = Lock()
    @bloquea
    def lock(self): yield from self._l.acquire._g(self._l)
    def unlock(self): self._l.release()


class QCoreApplication(QObject):
    def __init__(self, a=None): super().__init__(); _qt(); P.qt.obj = self
    @bloquea
    def exec(self):
        q = _qt(); q.corre = True; P.anota('loop', 'inicio')
        while not q.salir:
            if q.ev and q.ev[0][0] <= P.t + 1e-12:
                _, _, f, a, nota = heapq.heappop(q.ev); P.anota('evento', nota); yield from _llama(f, a); P.anota('evento_fin', nota)
            elif q.ev: yield from P.espera(q.cola, 'event loop', q.ev[0][0] - P.t, 'loop')
            elif any(h.estado != 'fin' for h in P.hilos[1:]): yield from P.espera(q.cola, 'event loop', 5.0 if not any(h.estado in ('listo',) or (h.estado == 'espera' and h.lista is None) for h in P.hilos[1:]) else None, 'loop'); q.ocio = getattr(q, 'ocio', 0) + 1
            else: break
            if getattr(q, 'ocio', 0) > 40: break
            if q.ev: q.ocio = 0
        P.anota('loop', 'fin'); return 0
    def quit(self=None): _qt().salir = True
    exit = quit
    @staticmethod
    def instance(): return getattr(_qt(), 'obj', None)
    @staticmethod
    @bloquea
    def processEvents():
        q = _qt()
        while q.ev and q.ev[0][0] <= P.t + 1e-12: _, _, f, a, nota = heapq.heappop(q.ev); yield from _llama(f, a)
    def setStyleSheet(self, s): pass


class QApplication(QCoreApplication): pass


def _toca_widget(w, que):
    if P.hilos and P.actual is not _principal():
        P.avisos.append(f'{P.actual.nombre} usó {type(w).__name__}.{que}()')
        raise FalloDeQt(f'Segmentation fault. {P.actual.nombre} llamó a {type(w).__name__}.{que}() y sólo el thread principal puede tocar la interfaz')


class QWidget(QObject):
    def __init__(self, parent=None, **k):
        if not isinstance(parent, (QObject, type(None))): raise TypeError(f"QWidget(parent: Optional[QWidget] = None): argument 1 has unexpected type '{type(parent).__name__}'")
        if QCoreApplication.instance() is None: raise FalloDeQt('QWidget: Must construct a QApplication before a QWidget')
        super().__init__(parent); self._g, self._tit, self._vis, self._hab, self._lay, self._est, self._hijos = [0, 0, 400, 300], '', False, True, None, '', []
        if parent is not None: parent._hijos.append(self)
        else: _qt().ventanas.append(self)
    def _pon(self, k, v, que): _toca_widget(self, que); setattr(self, k, v)
    def setWindowTitle(self, t): self._pon('_tit', t, 'setWindowTitle')
    def windowTitle(self): return self._tit
    def setGeometry(self, x, y, w, h): self._pon('_g', [x, y, w, h], 'setGeometry')
    def move(self, x, y): self._pon('_g', [x, y] + self._g[2:], 'move')
    def resize(self, w, h): self._pon('_g', self._g[:2] + [w, h], 'resize')
    setFixedSize = setMinimumSize = setMaximumSize = resize
    def x(self): return self._g[0]
    def y(self): return self._g[1]
    def width(self): return self._g[2]
    def height(self): return self._g[3]
    def show(self): self._pon('_vis', True, 'show')
    def hide(self): self._pon('_vis', False, 'hide')
    def close(self): self._pon('_vis', False, 'close'); self.closeEvent(None); return True
    def setVisible(self, v): self._pon('_vis', v, 'setVisible')
    def isVisible(self): return self._vis
    def setLayout(self, l): self._pon('_lay', l, 'setLayout'); l._due = self
    def layout(self): return self._lay
    def setStyleSheet(self, s): self._pon('_est', s, 'setStyleSheet')
    def setEnabled(self, v): self._pon('_hab', bool(v), 'setEnabled')
    def setDisabled(self, v): self.setEnabled(not v)
    def isEnabled(self): return self._hab
    def update(self): _toca_widget(self, 'update')
    repaint = adjustSize = setFocus = raise_ = update
    def setMouseTracking(self, v): pass
    def setFocusPolicy(self, v): pass
    def setToolTip(self, v): pass
    def keyPressEvent(self, e): pass
    keyReleaseEvent = mousePressEvent = mouseReleaseEvent = mouseMoveEvent = closeEvent = paintEvent = keyPressEvent


class _ConTexto(QWidget):
    def __init__(self, *a, **k):
        t = a[0] if a and isinstance(a[0], str) else ''; p = next((x for x in a if isinstance(x, QWidget)), k.get('parent')); super().__init__(p); self._txt = t; self._g = [0, 0, 100, 30]
    def text(self): return self._txt
    def setText(self, t):
        if not isinstance(t, str): raise TypeError(f"setText(self, a0: Optional[str]): argument 1 has unexpected type '{type(t).__name__}'")
        self._pon('_txt', t, 'setText')
    def clear(self): self.setText('')
    def setAlignment(self, a): pass
    def setFont(self, f): pass


class QLabel(_ConTexto):
    def setPixmap(self, p): _toca_widget(self, 'setPixmap'); self._pix = p
    def setNum(self, n): self.setText(str(n))
    def setScaledContents(self, v): pass
    def setWordWrap(self, v): pass


class QPushButton(_ConTexto):
    clicked = pyqtSignal(bool)
    @bloquea
    def click(self):
        if self._hab: _qt().emisor = self; yield from self.clicked.emit._g(self.clicked, False)


class QCheckBox(QPushButton):
    def isChecked(self): return getattr(self, '_ch', False)
    def setChecked(self, v): self._ch = v


class QLineEdit(_ConTexto):
    textChanged, returnPressed = pyqtSignal(str), pyqtSignal()
    def setText(self, t): super().setText(t); self.textChanged.emit(t)
    def setPlaceholderText(self, t): self._ph = t
    def setEchoMode(self, m): pass
    def setMaxLength(self, n): self._mx = n
    def setReadOnly(self, v): pass


class QTextEdit(QLineEdit):
    def toPlainText(self): return self._txt
    def append(self, t): self.setText(self._txt + ('\n' if self._txt else '') + t)
    setPlainText = QLineEdit.setText


class _Layout(QObject):
    def __init__(self, parent=None): super().__init__(); self._it = []; parent and parent.setLayout(self)
    def addWidget(self, w, *a, **k): _toca_widget(w, 'addWidget'); self._it.append(('w', w, a))
    def addLayout(self, l, *a): self._it.append(('l', l, a))
    def addStretch(self, n=1): self._it.append(('s', n, ()))
    def addSpacing(self, n): self._it.append(('e', n, ()))
    def setContentsMargins(self, *a): pass
    def setSpacing(self, n): pass
    def setAlignment(self, *a): pass
    def count(self): return len(self._it)


class QVBoxLayout(_Layout): pass
class QHBoxLayout(_Layout): pass
class QGridLayout(_Layout): pass


class QMainWindow(QWidget):
    def setCentralWidget(self, w): self._cen = w


class QPixmap:
    def __init__(self, *a): self.a = a
    def fill(self, c): pass
    def scaled(self, *a, **k): return self


class _Evento:
    def __init__(self, **k): self.__dict__.update(k)
    def text(self): return self._t
    def key(self): return self._k
    def isAutoRepeat(self): return getattr(self, '_r', False)
    def position(self): return self
    pos = position
    def x(self): return self._x
    def y(self): return self._y
    def accept(self): pass
    ignore = accept


class _Enum:
    def __init__(self, n): self._n = n
    def __getattr__(self, k):
        if k.startswith('__'): raise AttributeError(k)
        if self._n.endswith('.Key') and k.startswith('Key_'): return 'Key_' + k[4:]
        return _Enum(self._n + '.' + k)
    def __or__(self, o): return self
    def __eq__(self, o): return isinstance(o, _Enum) and o._n == self._n
    def __hash__(self): return hash(self._n)


class Usuario:
    """Acciones de quien usa la ventana, para las pruebas y las ilustraciones."""
    def click(self, w, t=None): _qt().pon(self._cl, (w,), t, 'click')
    @bloquea
    def _cl(self, w): yield from w.click._g(w)
    def escribe(self, w, texto, t=None): _qt().pon(w.setText, (texto,), t, 'texto')
    def tecla(self, w, k, t=None): e = _Evento(_t=k.lower() if len(k) == 1 else '', _k='Key_' + (k.upper() if len(k) == 1 else k)); _qt().pon(w.keyPressEvent, (e,), t, 'tecla')
    def suelta(self, w, k, t=None): e = _Evento(_t=k.lower() if len(k) == 1 else '', _k='Key_' + (k.upper() if len(k) == 1 else k)); _qt().pon(w.keyReleaseEvent, (e,), t, 'tecla')
    def raton(self, w, x, y, t=None): _qt().pon(w.mousePressEvent, (_Evento(_x=x, _y=y),), t, 'mouse')
    def espera(self, t): _qt().pon(lambda: None, (), t, 'espera')
    def cierra(self, t): _qt().pon(QCoreApplication.quit, (), t, 'cierre')


def ventana(w):
    """Describe una ventana y sus widgets para que la página la dibuje."""
    if isinstance(w, _Layout):
        return {'k': {'QVBoxLayout': 'v', 'QHBoxLayout': 'h', 'QGridLayout': 'g'}.get(next((c.__name__ for c in type(w).__mro__ if c.__name__ in ('QVBoxLayout', 'QHBoxLayout', 'QGridLayout')), ''), 'v'), 'l': [dict(ventana(x), p=list(a)) if t in 'wl' else {'k': t, 'n': x} for t, x, a in w._it]}
    k = next((c.__name__ for c in type(w).__mro__ if c.__name__ in ('QCheckBox', 'QPushButton', 'QTextEdit', 'QLineEdit', 'QLabel', 'QMainWindow')), 'QWidget'); d = {'k': k, 'g': w._g, 'on': w._hab}
    if hasattr(w, '_txt'): d['t'] = w._txt; d['ph'] = getattr(w, '_ph', '')
    if k == 'QMainWindow' and hasattr(w, '_cen'): d['l'] = [ventana(w._cen)]
    elif w._lay: d['l'] = [ventana(w._lay)]
    elif w._hijos: d['libre'] = [ventana(h) for h in w._hijos]
    if w._padre is None: d['tit'] = w._tit
    return d


_Qt = _Enum('Qt')
PyQt6 = modulo('PyQt6', QtCore=modulo('QtCore', QObject=QObject, pyqtSignal=pyqtSignal, QTimer=QTimer, QThread=QThread, QMutex=QMutex, QCoreApplication=QCoreApplication, Qt=_Qt, pyqtSlot=lambda *a, **k: (lambda f: f)),
               QtWidgets=modulo('QtWidgets', **{c.__name__: c for c in (QApplication, QWidget, QLabel, QPushButton, QLineEdit, QTextEdit, QCheckBox, QVBoxLayout, QHBoxLayout, QGridLayout, QMainWindow)}),
               QtGui=modulo('QtGui', QPixmap=QPixmap, QColor=QPixmap, QKeyEvent=_Evento, QMouseEvent=_Evento, QCloseEvent=_Evento, QFont=QPixmap))


# ---------------------------------------------------------------- flask y requests, versión reducida
class HTTPException(Exception):
    def __init__(self, c, d=''): super().__init__(d); self.code, self.description = c, d


_RAZON = {200: 'OK', 201: 'CREATED', 204: 'NO CONTENT', 400: 'BAD REQUEST', 401: 'UNAUTHORIZED', 403: 'FORBIDDEN', 404: 'NOT FOUND', 405: 'METHOD NOT ALLOWED', 409: 'CONFLICT', 415: 'UNSUPPORTED MEDIA TYPE', 429: 'TOO MANY REQUESTS', 500: 'INTERNAL SERVER ERROR'}


class _Args(dict):
    def get(self, k, default=None, type=None):
        v = super().get(k, default)
        if type is not None and k in self:
            try: return type(v)
            except ValueError: return default
        return v


class _Pedido:
    def __getattr__(self, k):
        d = getattr(P.actual, 'pedido', None)
        if d is None: raise RuntimeError('Working outside of request context.')
        if k == 'json': return self.get_json()
        if k in d: return d[k]
        raise AttributeError(k)
    def get_json(self, force=False, silent=False):
        d = P.actual.pedido
        if d['json_'] is None:
            if silent: return None
            raise HTTPException(415, 'el cuerpo no es JSON')
        return d['json_']


request = _Pedido()


class Response:
    def __init__(self, cuerpo, code=200, headers=None): self.status_code, self._b, self.headers, self.reason = code, cuerpo, headers or {}, _RAZON.get(code, '')
    @property
    def text(self): return self._b if isinstance(self._b, str) else _json.dumps(self._b, ensure_ascii=False)
    @property
    def content(self): return self.text.encode()
    @property
    def data(self): return self.text.encode()
    @property
    def ok(self): return self.status_code < 400
    def json(self):
        if isinstance(self._b, str): return _json.loads(self._b)
        return _json.loads(_json.dumps(self._b))
    def get_json(self): return self.json()
    def raise_for_status(self):
        if self.status_code >= 400: raise HTTPError(f'{self.status_code} Error: {self.reason}')
    def __repr__(self): return f'<Response [{self.status_code}]>'


class Flask:
    def __init__(self, n, **k): self.name, self._r, self._e = n, [], {}
    def route(self, ruta, methods=('GET',), **k):
        x = _re.sub(r'<(?:(\w+):)?(\w+)>', lambda m: f'(?P<{m[2]}>' + {'int': r'\d+', 'float': r'\d+\.\d+', 'path': '.+'}.get(m[1], '[^/]+') + ')', ruta); tip = {m[2]: {'int': int, 'float': float}.get(m[1], str) for m in _re.finditer(r'<(?:(\w+):)?(\w+)>', ruta)}
        def d(f): self._r.append((_re.compile(x + '$'), tip, [m.upper() for m in methods], f)); return f
        return d
    def get(self, r): return self.route(r, methods=['GET'])
    def post(self, r): return self.route(r, methods=['POST'])
    def put(self, r): return self.route(r, methods=['PUT'])
    def patch(self, r): return self.route(r, methods=['PATCH'])
    def delete(self, r): return self.route(r, methods=['DELETE'])
    def errorhandler(self, c):
        def d(f): self._e[c] = f; return f
        return d
    def test_client(self): return _Cliente(self)
    def test_request_context(self, *a, **k): raise NotImplementedError
    @bloquea
    def _atiende(self, met, url, params=None, json=None, headers=None):
        u = _url.urlsplit(url); args = _Args(_url.parse_qsl(u.query)); args.update({k: str(v) for k, v in (params or {}).items()}); ruta, halla = u.path or '/', False
        h = P.actual; antes, h.pedido = getattr(h, 'pedido', None), {'method': met, 'path': ruta, 'args': args, 'json_': _json.loads(_json.dumps(json)) if json is not None else None, 'headers': _Args(headers or {}), 'url': url}
        try:
            r = None
            for x, tip, ms, f in self._r:
                m = x.match(ruta)
                if not m: continue
                halla = True
                if met in ms: r = yield from _c(f, **{k: tip[k](v) for k, v in m.groupdict().items()}); break
            else: raise HTTPException(405 if halla else 404, 'método no permitido' if halla else 'la ruta no existe')
            return self._resp(r)
        except HTTPException as e:
            if e.code in self._e: r = self._resp((yield from _c(self._e[e.code], e))); r.status_code = r.status_code if r.status_code != 200 else e.code; return r
            return Response(f'{e.code} {_RAZON.get(e.code, "")}. {e.description}', e.code)
        except (KeyError, ValueError, TypeError, AttributeError, ZeroDivisionError, IndexError, RuntimeError, NameError) as e:
            if isinstance(e, ErrorDeSimulacion): raise
            print(f'[servidor] {type(e).__name__}: {e}'); return Response('500 INTERNAL SERVER ERROR', 500)
        finally: h.pedido = antes
    def _resp(self, r):
        c = 200
        if isinstance(r, tuple): r, c = r[0], r[1]
        if isinstance(r, Response): r.status_code = c if c != 200 else r.status_code; r.reason = _RAZON.get(r.status_code, ''); return r
        if r is None: raise TypeError('la función no retornó una respuesta válida')
        return Response(r, c)
    @bloquea
    def run(self, host='127.0.0.1', port=5000, debug=False, threaded=True, use_reloader=True):
        P.apps[int(port)] = self; print(f' * Running on http://{host}:{port}'); yield from P.espera([], 'peticiones HTTP')


class _RespuestaPrueba(Response):
    @property
    def json(self): return Response.json(self)
    def get_json(self): return Response.json(self)


class _Cliente:
    def __init__(self, a): self.a = a
    @bloquea
    def open(self, u, method='GET', query_string=None, json=None, headers=None):
        r = yield from self.a._atiende._g(self.a, method, u, query_string, json, headers); return _RespuestaPrueba(r._b, r.status_code, r.headers)
    def __getattr__(self, k):
        if k not in ('get', 'post', 'put', 'patch', 'delete'): raise AttributeError(k)
        def f(u, **kw): return self.open(u, method=k.upper(), **kw)
        return f


def jsonify(*a, **k): return Response(a[0] if len(a) == 1 else list(a) if a else k)


def abort(c, description=''): raise HTTPException(c, description)


class RequestException(OSError): pass
class HTTPError(RequestException): pass
class ReqConnectionError(RequestException): pass
class ReqTimeout(RequestException): pass


@bloquea
def _pide(met, url, params=None, json=None, headers=None, timeout=None, data=None):
    u = _url.urlsplit(url)
    if u.scheme not in ('http', 'https'): raise RequestException(f"Invalid URL '{url}': No scheme supplied")
    app = P.apps.get(u.port or 80)
    P.anota('http', f'{met} {u.path}'); yield from P.duerme(P.latencia)
    if app is None: raise ReqConnectionError(f'no hay un servidor escuchando en {u.netloc}')
    f = Future()
    @bloquea
    def atiende(): f._r = yield from app._atiende._g(app, met, url, params, json, headers); f._ok.set()
    t = Thread(target=atiende, name=f'flask-{next(P.cn)}', daemon=True); yield from t.start._g(t)
    try: r = yield from f.result._g(f, timeout)
    except TimeoutError: raise ReqTimeout(f'el servidor no respondió en {timeout} s') from None
    yield from P.duerme(P.latencia); r.url = url; return r


def _met(m):
    @bloquea
    def f(url, params=None, **k): return (yield from _pide._g(m, url, params, **k))
    return f


requests = modulo('requests', request=_pide, **{m: _met(m.upper()) for m in ('get', 'post', 'put', 'patch', 'delete')}, RequestException=RequestException, ConnectionError=ReqConnectionError, Timeout=ReqTimeout, HTTPError=HTTPError,
                  exceptions=modulo('requests.exceptions', RequestException=RequestException, ConnectionError=ReqConnectionError, Timeout=ReqTimeout, HTTPError=HTTPError), codes=types.SimpleNamespace(ok=200, created=201, not_found=404))
flask = modulo('flask', Flask=Flask, request=request, jsonify=jsonify, abort=abort, Response=Response)

FALSOS = {'threading': threading, 'time': time, 'queue': queue, 'socket': socket_, 'PyQt6': PyQt6, 'concurrent': concurrent, 'flask': flask, 'requests': requests}


def necesita(codigo):
    return bool(_re.search(r'^\s*(?:import|from)\s+(?:' + '|'.join(FALSOS) + r')\b', codigo, _re.M))
