// Python 3.13 completo (Pyodide) en segundo plano, para que un ciclo infinito no congele la página.
// La biblioteca estándar viaja como texto en stdlib.json y aquí se arma el .zip que Pyodide espera.
importScripts('pyodide.js');
const base = new URL('./', self.location.href).href;

function zip(archivos) {
  const enc = new TextEncoder(), T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const partes = [], dir = []; let pos = 0;
  for (const [n, t] of Object.entries(archivos)) {
    const nom = enc.encode(n), b = enc.encode(t), c = crc(b), h = new DataView(new ArrayBuffer(30)), d = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 0x5a21, true); h.setUint32(14, c, true); h.setUint32(18, b.length, true); h.setUint32(22, b.length, true); h.setUint16(26, nom.length, true);
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(14, 0x5a21, true); d.setUint32(16, c, true); d.setUint32(20, b.length, true); d.setUint32(24, b.length, true); d.setUint16(28, nom.length, true); d.setUint32(42, pos, true);
    partes.push(h.buffer, nom, b); dir.push(d.buffer, nom); pos += 30 + nom.length + b.length;
  }
  const tam = dir.reduce((s, x) => s + x.byteLength, 0), n = dir.length / 2, f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, n, true); f.setUint16(10, n, true); f.setUint32(12, tam, true); f.setUint32(16, pos, true);
  return new Blob([...partes, ...dir, f.buffer], { type: 'application/zip' });
}

const listo = (async () => {
  const lib = await (await fetch(base + 'stdlib.json')).json(), [sim, arn] = await Promise.all(['simulador.py', 'arnes.py'].map(async f => (await fetch(base + f)).text()));
  const py = await loadPyodide({ indexURL: base, stdLibURL: URL.createObjectURL(zip(lib)) });
  py.FS.writeFile('/lib/python3.13/simulador.py', sim); py.FS.writeFile('/lib/python3.13/arnes.py', arn);
  py.runPython('import os\nos.makedirs("/trabajo", exist_ok=True)\nos.chdir("/trabajo")\nimport arnes'); return py;
})();
listo.then(() => postMessage({ cargado: true }), e => postMessage({ fallo: String(e.message || e) }));

onmessage = async ({ data }) => {
  try {
    const py = await listo; postMessage({ listo: true });
    py.globals.set('_d', JSON.stringify(data)); const r = py.runPython('import json as _j\n_d = _j.loads(_d)\narnes.correr(_d["codigo"], _d.get("prueba") or "", _d.get("archivos") or {}, **(_d.get("op") or {}))');
    postMessage(JSON.parse(r));
  } catch (e) { postMessage({ fallo: String(e.message || e).slice(-400) }); }
};
