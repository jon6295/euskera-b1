'use strict';
/* Euskera B1: vocabulario con seis juegos y repetición espaciada. Sin dependencias. */

const { temas: TEMAS, palabras: W } = window.VOCAB;
const BY = Object.fromEntries(W.map(w => [w.eu, w]));
const KEY = 'euskeraB1.v1';
const DIAS = [0, 1, 3, 7, 15, 30]; // días hasta el siguiente repaso, por caja
const DOMINADA = 4;                // caja a partir de la cual se da por aprendida
const TOPE_FACIL = 3;              // reconocer una palabra no basta para dominarla: hay que escribirla

const JUEGOS = {
  significa: ['¿Qué significa?', 'Ves la palabra en euskera y eliges el significado'],
  dice: ['¿Cómo se dice?', 'Ves el castellano y eliges la palabra en euskera'],
  escribe: ['Escríbela', 'Ves el castellano y la escribes en euskera'],
  parejas: ['Parejas', 'Une cada palabra con su traducción, sin prisa'],
  tarjetas: ['Tarjetas', 'Piensa la respuesta, gira la tarjeta y di si la sabías'],
};

// Palabras de significado tan próximo que no deben salir juntas como opciones
const PROXIMAS = [
  ['baina', 'hala ere', 'ordea', 'arren'], ['aspertu', 'gogaitu'], ['lanbide', 'lanpostu'],
  ['ikasgai', 'ikastaro', 'ikasturte'], ['bidaia', 'ibilaldi'], ['irten', 'abiatu'], ['errepide', 'autobide'],
  ['denda', 'azoka'], ['gelditu', 'utzi'], ['atsegin', 'jator', 'alai'], ['ausart', 'harro'], ['zor', 'mailegu'],
  ['ardura', 'betebehar'], ['faktura', 'ordainagiri'], ['bikote', 'senar', 'emazte'], ['poz', 'alai'],
  ['ekaitz', 'euri'], ['kutsatu', 'kutsadura'], ['aldatu', 'trukatu'], ['ezagutu', 'ulertu'], ['lotsa', 'lotsati'],
  ['nahiz', 'arren', 'baina', 'aldiz', 'ordea'], ['aitzitik', 'ordea', 'aldiz', 'bestela'], ['beraz', 'horregatik', 'ondorioz', 'orduan'],
  ['agian', 'beharbada', 'ziur aski'], ['noski', 'jakina', 'zalantzarik gabe'], ['alde batetik', 'batetik', 'bestalde'],
  ['laburpen', 'laburbildu'], ['sute', 'su'], ['gatazka', 'borroka', 'eraso'], ['delitu', 'lapurreta', 'hilketa', 'iruzur'],
  ['epai', 'epaiketa'], ['jaialdi', 'jai', 'ospakizun', 'jaiegun'], ['hondamendi', 'ezbehar'], ['agiri', 'ziurtagiri', 'inprimaki', 'eskabide'],
  ['zigor', 'isun'], ['sendagile', 'mediku'], ['aste', 'astebete'], ['egiaz', 'benetan', 'egia esan'], ['poliki', 'azkar'], ['eder', 'polit', 'zoragarri'],
  ['tresna', 'gailu', 'makina'], ['pintatu', 'marraztu', 'margotu'], ['museo', 'erakusketa'], ['hiri', 'herri'], ['kopuru', 'zenbaki'],
  ['deskargatu', 'jaso'], ['igorri', 'jakinarazi'], ['lagun', 'lankide'], ['bezero', 'erabiltzaile'], ['elkartu', 'bildu', 'bilera'],
];

/* ---------- Estado guardado ---------- */
const nuevoEstado = () => ({ w: {}, temas: [], ronda: 10, nuevas: 10, dia: '', nuevasHoy: 0, dias: [] });
function sanear(x) {
  const s = Object.assign(nuevoEstado(), x);
  const num = v => Number.isFinite(v) && v >= 0;
  const w = {};
  for (const [k, p] of Object.entries(s.w || {})) {
    if (BY[k] && p && num(p.b) && num(p.d) && num(p.ok) && num(p.ko)) w[k] = { b: Math.min(5, Math.floor(p.b)), d: p.d, ok: p.ok, ko: p.ko };
  }
  s.w = w;
  s.temas = Array.isArray(s.temas) ? s.temas.filter(t => TEMAS[t]) : [];
  s.dias = Array.isArray(s.dias) ? s.dias.filter(d => /^\d{4}-\d\d-\d\d$/.test(d)) : [];
  if (![10, 20, 30].includes(s.ronda)) s.ronda = 10;
  if (![5, 10, 20].includes(s.nuevas)) s.nuevas = 10;
  if (!num(s.nuevasHoy)) s.nuevasHoy = 0;
  return s;
}
let S;
try { S = sanear(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = nuevoEstado(); }
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('No se ha podido guardar el progreso'); } }

const fecha = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function dentroDe(dias) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + dias); return d.getTime(); }
function nuevasHoy() { return S.dia === fecha() ? S.nuevasHoy : 0; }

/* Anota una respuesta. facil = reconocer (o usar pista), no escribir de memoria. */
function anotar(eu, bien, facil) {
  const hoy = fecha();
  if (S.dia !== hoy) { S.dia = hoy; S.nuevasHoy = 0; }
  if (!S.dias.includes(hoy)) S.dias.push(hoy);
  let p = S.w[eu];
  if (!p) { p = S.w[eu] = { b: 0, d: 0, ok: 0, ko: 0 }; S.nuevasHoy++; }
  if (!bien) { p.ko++; p.b = 0; p.d = 0; }
  else {
    p.ok++;
    // Solo sube de caja si tocaba repasarla: repetirla diez veces hoy no la "domina"
    if (p.d <= Date.now() && !(facil && p.b >= TOPE_FACIL)) { p.b = Math.min(5, p.b + 1); p.d = dentroDe(DIAS[p.b]); }
  }
  guardar();
}

/* ---------- Utilidades ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const es = w => w.es.join(' / ');
const plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
function mezcla(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const limpia = s => s.toLowerCase().normalize('NFD').replace(/(?!\u0303)[\u0300-\u036f]/g, '').normalize('NFC').replace(/[.,;:!¡?¿]/g, '').replace(/\s+/g, ' ').trim();
const base = s => s.replace(/ \([^)]*\)/g, '');
const comparten = (a, b) => a.es.some(x => b.es.some(y => base(x) === base(y)));
const proximas = (a, b) => comparten(a, b) || PROXIMAS.some(g => g.includes(a.eu) && g.includes(b.eu));
// Excepciones a la regla: parecen verbos por la traducción, o lo son sin parecerlo por la forma
const NO_VERBOS = ['azukre', 'lantegi', 'herenegun', 'egunsenti', 'ikusgarri'];
const SI_VERBOS = ['jaio', 'hil', 'gorde', 'bota', 'bete', 'igo', 'jaso', 'ito', 'atzera bota'];
const esVerbo = w => SI_VERBOS.includes(w.eu) || (!NO_VERBOS.includes(w.eu) && /^\S+(ar|er|ir|ír)(se)?( |$)/.test(w.es[0]) && /(tu|du|i|n|si|zi|re)$/.test(w.eu));

function distancia(a, b) {
  let f = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const g = [i];
    for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] !== b[j - 1]));
    f = g;
  }
  return f[b.length];
}

const SIN_ARTICULO = ['Verbos y conectores útiles', 'Verbos compuestos', 'Opinar y argumentar', 'Adverbios, cantidad y lugar'];
/* Corrige lo escrito: 'ok' | 'sinonimo' | 'articulo' | 'casi' | 'mal' */
function corregir(w, texto) {
  const t = limpia(texto);
  if (t === limpia(w.eu)) return 'ok';
  const otra = W.find(x => limpia(x.eu) === t);
  if (otra) return otra.es.some(x => w.es.includes(x)) ? 'sinonimo' : 'mal';
  if (!esVerbo(w) && !SIN_ARTICULO.includes(TEMAS[w.t]) && [w.eu + 'a', w.eu + 'ra'].includes(t)) return 'articulo';
  const r = limpia(w.eu);
  const cruzadas = t.length === r.length && [...r].some((_, i) => i && r.slice(0, i - 1) + r[i] + r[i - 1] + r.slice(i + 1) === t);
  return r.length >= 5 && (cruzadas || distancia(t, r) === 1) ? 'casi' : 'mal';
}

function toast(m) {
  const t = document.getElementById('toast');
  t.textContent = m; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- Selección de palabras ---------- */
const ambito = () => S.temas.length ? W.filter(w => S.temas.includes(w.t)) : W;
const nombreAmbito = () => !S.temas.length ? 'Todo el vocabulario' : S.temas.length === 1 ? TEMAS[S.temas[0]] : `${S.temas.length} temas`;
function repasoDeHoy() {
  const a = ambito(), ahora = Date.now();
  const pend = a.filter(w => S.w[w.eu] && S.w[w.eu].d <= ahora);
  const nuevas = a.filter(w => !S.w[w.eu]);
  return { pend, nuevas: mezcla(nuevas).slice(0, Math.max(0, S.nuevas - nuevasHoy())) };
}
/* Para un juego suelto: primero lo pendiente, luego lo nuevo y al final lo ya repasado */
function elegir(n) {
  const ahora = Date.now();
  const orden = w => { const p = S.w[w.eu]; return !p ? 1 : p.d <= ahora ? 0 : 2; };
  return mezcla(mezcla(ambito()).sort((a, b) => orden(a) - orden(b)).slice(0, n));
}
function opciones(w) {
  const v = esVerbo(w), sirve = x => x !== w && !proximas(w, x);
  const orden = x => (x.t === w.t ? 0 : 2) + (esVerbo(x) === v ? 0 : 1);
  const out = [];
  for (const x of mezcla(W.filter(sirve)).sort((a, b) => orden(a) - orden(b))) {
    if (out.every(y => !proximas(x, y))) out.push(x);
    if (out.length === 3) break;
  }
  return mezcla([w, ...out]);
}

/* ---------- Partida ---------- */
let G = null, vista = 'inicio', avance = 0;
function empezar(juego) {
  let lista;
  if (juego === 'repaso') {
    const r = repasoDeHoy();
    lista = mezcla([...mezcla(r.pend).slice(0, 40), ...r.nuevas]);
    if (!lista.length) return toast('No queda nada para hoy. Prueba otro juego.');
  } else lista = elegir(S.ronda);
  G = { juego, cola: lista.map(w => ({ w })), i: 0, total: lista.length, fallos: new Set(), hechas: new Set() };
  if (juego === 'parejas') tablero();
  else siguienteItem();
  vista = 'juego'; pintar(); scrollTo(0, 0);
}
function siguienteItem() {
  const it = G.cola[G.i];
  if (!it) return;
  if (G.juego === 'repaso') { const b = (S.w[it.w.eu] || { b: 0 }).b; it.tipo = b === 0 ? 'significa' : b === 1 ? 'dice' : 'escribe'; }
  else it.tipo = G.juego;
  if (it.tipo === 'significa' || it.tipo === 'dice') it.ops = opciones(it.w);
}
function responder(bien, facil) {
  const it = G.cola[G.i];
  it.hecho = true; it.bien = bien;
  anotar(it.w.eu, bien, facil);
  if (bien) G.hechas.add(it.w.eu);
  else { G.fallos.add(it.w.eu); G.cola.push({ w: it.w }); } // vuelve a salir al final
}
function siguiente() {
  clearTimeout(avance);
  G.i++;
  if (G.i >= G.cola.length) vista = 'fin';
  else siguienteItem();
  pintar(); scrollTo(0, 0);
}
function autoSiguiente() { const g = G, i = G.i; avance = setTimeout(() => { if (G === g && G.i === i && vista === 'juego') siguiente(); }, 900); }

/* Parejas: tableros de hasta 6, sin dos palabras de significado parecido a la vez */
function tablero() {
  const g = [], resto = [];
  for (const it of G.cola) {
    if (g.length < 6 && g.every(w => !proximas(w, it.w))) g.push(it.w);
    else resto.push(it);
  }
  G.cola = resto;
  G.tab = { izq: mezcla(g), der: mezcla(g), sel: null, ok: new Set(), mal: null, fallo: new Set() };
}
function tocarPareja(lado, eu) {
  const t = G.tab;
  if (t.mal) { clearTimeout(avance); t.mal = null; }
  if (!t.sel || t.sel.lado === lado) t.sel = t.sel && t.sel.eu === eu && t.sel.lado === lado ? null : { lado, eu };
  else {
    if (t.sel.eu === eu) {
      t.ok.add(eu);
      // Si hubo error en esta palabra ya quedó anotado como fallo
      if (!t.fallo.has(eu)) anotar(eu, true, true);
      G.hechas.add(eu); t.sel = null;
    } else {
      const par = { [t.sel.lado]: t.sel.eu, [lado]: eu };
      // El fallo se anota a la palabra en euskera que se ha intentado unir
      if (!t.fallo.has(par.izq)) { t.fallo.add(par.izq); G.fallos.add(par.izq); anotar(par.izq, false, true); }
      t.mal = par; t.sel = null;
      avance = setTimeout(() => { if (G && G.tab === t) { t.mal = null; if (vista === 'juego') pintar(); } }, 800);
    }
  }
  pintar();
}

/* ---------- Pantallas ---------- */
const V = {};
V.inicio = () => {
  const a = ambito(), r = repasoDeHoy(), n = r.pend.length + r.nuevas.length;
  const dom = a.filter(w => S.w[w.eu] && S.w[w.eu].b >= DOMINADA).length;
  const cur = a.filter(w => S.w[w.eu]).length - dom;
  const detalle = n ? [r.pend.length && plural(r.pend.length, 'para repasar', 'para repasar'), r.nuevas.length && plural(r.nuevas.length, 'nueva')].filter(Boolean).join(' y ') : 'Hecho por hoy. Puedes seguir con cualquier juego.';
  return `<div class="top"><h1>Euskera B1</h1><button class="link" data-a="ir" data-v="ajustes">Ajustes</button></div>
  <button class="card scope" data-a="ir" data-v="temas"><span><span class="soft">Practicar</span><b>${esc(nombreAmbito())}</b><span class="soft">${plural(a.length, 'palabra')}</span></span><i>Cambiar</i></button>
  <button class="daily" data-a="jugar" data-j="repaso"><b>Repaso del día</b>${detalle}</button>
  <h2>Juegos</h2>
  <ul class="card games">${Object.entries(JUEGOS).map(([k, [t, d]]) => `<li><button data-a="jugar" data-j="${k}"><b>${t}</b><span class="soft">${d}</span></button></li>`).join('')}</ul>
  <h2>Tu progreso</h2>
  <div class="card stat"><p>${plural(dom, 'dominada')} y ${cur} en curso, de ${a.length}</p>
  <div class="meter"><i style="width:${dom / a.length * 100}%"></i><i style="width:${cur / a.length * 100}%"></i></div>
  <p class="soft">${S.dias.length ? `Has practicado ${plural(S.dias.length, 'día')}` : 'Aún no has practicado ningún día'}</p>
  <button class="link" data-a="ir" data-v="lista">Ver las palabras</button></div>`;
};

V.temas = () => `<div class="top"><h1>¿Qué practicas?</h1></div>
  <ul class="card list picks"><li><button class="pick ${S.temas.length ? '' : 'on'}" aria-pressed="${!S.temas.length}" data-a="todo"><span class="box">✓</span><span><b>Todo el vocabulario</b></span><span class="soft">${W.length}</span></button></li></ul>
  <h2>O elige uno o varios temas</h2>
  <ul class="card list picks">${TEMAS.map((t, i) => {
    const on = S.temas.includes(i), ps = W.filter(w => w.t === i), d = ps.filter(w => S.w[w.eu] && S.w[w.eu].b >= DOMINADA).length;
    return `<li><button class="pick ${on ? 'on' : ''}" aria-pressed="${on}" data-a="tema" data-t="${i}"><span class="box">✓</span><span>${esc(t)}</span><span class="soft">${d}/${ps.length}</span></button></li>`;
  }).join('')}</ul>
  <div class="sticky"><button class="btn" data-a="ir" data-v="inicio">Practicar: ${esc(nombreAmbito())}</button></div>`;

function cabecera(hechas, total) {
  return `<div class="top"><button class="link" data-a="salir">Salir</button><div class="bar"><i style="width:${hechas / total * 100}%"></i></div><span class="count">${hechas}/${total}</span></div>`;
}
const boton = '<button class="btn" id="sig" data-a="siguiente">Siguiente</button>';

V.juego = () => {
  if (G.juego === 'parejas') return vistaParejas();
  const it = G.cola[G.i], w = it.w;
  let h = cabecera(G.hechas.size, G.total);
  if (it.tipo === 'tarjetas') {
    return h + `<button class="card flash" data-a="girar"><span class="soft">${it.giro ? '' : 'Toca para ver el significado'}</span><span class="word" lang="eu">${esc(w.eu)}</span>${it.giro ? `<hr><span class="word">${esc(es(w))}</span>` : ''}</button>`
      + (it.giro ? `<div class="row"><button class="btn no" data-a="sabia" data-r="0">No la sabía</button><button class="btn" data-a="sabia" data-r="1">La sabía</button></div>` : '');
  }
  if (it.tipo === 'escribe') {
    h += `<div class="ask"><p class="soft">Escríbela en euskera</p><p class="word">${esc(es(w))}</p></div>
    <form data-f="escribir"><input class="field ${it.hecho ? (it.bien ? 'ok' : 'bad') : ''}" id="campo" lang="eu" aria-label="Palabra en euskera" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" value="${esc(it.texto || '')}" ${it.hecho ? 'readonly' : ''}>`;
    if (!it.hecho) h += `${it.aviso ? `<p class="fb bad" role="status">${esc(it.aviso)}</p>` : ''}<div class="row"><button type="button" class="btn alt" data-a="pista">${it.pista ? `Empieza por «${esc(w.eu[0])}»` : 'Pista'}</button><button class="btn">Comprobar</button></div><div class="row"><button type="button" class="link" style="text-align:center" data-a="nose">No la sé</button></div>`;
    h += '</form>';
    if (it.hecho) {
      const m = { ok: '¡Bien!', sinonimo: `También vale. Aquí buscábamos <b lang="eu">${esc(w.eu)}</b>.`, articulo: `¡Bien! Sin artículo es <b lang="eu">${esc(w.eu)}</b>.` }[it.res] || `La respuesta es <b lang="eu">${esc(w.eu)}</b>. Volverá a salir al final.`;
      h += `<div class="fb ${it.bien ? 'ok' : 'bad'}" role="status">${m}${boton}</div>`;
    }
    return h;
  }
  const eu = it.tipo === 'significa';
  h += `<div class="ask"><p class="soft">${eu ? '¿Qué significa?' : '¿Cómo se dice en euskera?'}</p><p class="word" ${eu ? 'lang="eu"' : ''}>${esc(eu ? w.eu : es(w))}</p></div>
  <div class="opts">${it.ops.map((o, k) => {
    const c = !it.hecho ? '' : o === w ? 'ok' : k === it.sel ? 'bad' : 'gone';
    return `<button class="opt ${c}" ${eu ? '' : 'lang="eu"'} data-a="opcion" data-k="${k}" ${it.hecho ? 'disabled' : ''}>${esc(eu ? es(o) : o.eu)}</button>`;
  }).join('')}</div>`;
  if (it.hecho) {
    const o = it.ops[it.sel];
    h += it.bien ? `<div class="fb ok" role="status">¡Bien!</div>` : `<div class="fb bad" role="status"><b lang="eu">${esc(o.eu)}</b> es «${esc(es(o))}». <b lang="eu">${esc(w.eu)}</b> volverá a salir al final.${boton}</div>`;
  }
  return h;
};

function vistaParejas() {
  const t = G.tab, fin = t.ok.size === t.izq.length;
  const celda = (lado, w) => {
    const ok = t.ok.has(w.eu), mal = t.mal && t.mal[lado] === w.eu, sel = t.sel && t.sel.lado === lado && t.sel.eu === w.eu;
    return `<button class="opt ${ok ? 'ok gone' : mal ? 'bad' : sel ? 'sel' : ''}" ${lado === 'izq' ? 'lang="eu"' : ''} aria-pressed="${!!sel}" data-a="pareja" data-l="${lado}" data-eu="${esc(w.eu)}" ${ok ? 'disabled' : ''}>${esc(lado === 'izq' ? w.eu : es(w))}</button>`;
  };
  return cabecera(G.hechas.size, G.total) + `<p class="soft" style="margin-bottom:12px">Toca una palabra y después su traducción</p>
  <div class="pairs">${t.izq.map((w, i) => celda('izq', w) + celda('der', t.der[i])).join('')}</div>
  ${fin ? `<div class="fb ok" role="status">¡Todas unidas!<button class="btn" data-a="masparejas">${G.cola.length ? 'Más parejas' : 'Terminar'}</button></div>` : ''}`;
}

V.fin = () => {
  const f = [...G.fallos], bien = G.total - f.length;
  return `<div class="top"><h1>${f.length ? 'Ronda terminada' : '¡Todas bien!'}</h1></div>
  <p>${bien} de ${G.total} ${G.juego === 'parejas' ? 'sin fallos' : 'a la primera'}.</p>
  ${f.length ? `<h2>Para repasar</h2><ul class="card list">${f.map(k => `<li><b lang="eu">${esc(k)}</b><span>${esc(es(BY[k]))}</span></li>`).join('')}</ul>` : ''}
  <div class="stack" style="margin-top:20px"><button class="btn" data-a="jugar" data-j="${G.juego === 'repaso' ? 'escribe' : G.juego}">${G.juego === 'repaso' ? 'Seguir con Escríbela' : 'Otra ronda'}</button><button class="btn alt" data-a="ir" data-v="inicio">Volver al inicio</button></div>`;
};

let busca = '';
const estadoDe = w => { const p = S.w[w.eu]; return !p ? 'Sin ver' : p.b >= DOMINADA ? 'Dominada' : 'En curso'; };
function filas() {
  const q = limpia(busca), r = ambito().filter(w => !q || limpia(w.eu + ' ' + es(w)).includes(q));
  return r.map(w => `<li><span><b lang="eu">${esc(w.eu)}</b><br><span class="soft">${estadoDe(w)}</span></span><span>${esc(es(w))}</span></li>`).join('') || '<li>No hay ninguna palabra que coincida</li>';
}
V.lista = () => `<div class="top"><h1>Palabras</h1><button class="link" data-a="ir" data-v="inicio">Volver</button></div>
  <p class="soft" style="margin-bottom:12px">${esc(nombreAmbito())}</p>
  <input class="search" id="busca" type="search" placeholder="Buscar en euskera o castellano" aria-label="Buscar" value="${esc(busca)}">
  <ul class="card list" id="filas">${filas()}</ul>`;

const seg = (campo, vals) => `<div class="seg">${vals.map(v => `<button class="${S[campo] === v ? 'on' : ''}" aria-pressed="${S[campo] === v}" data-a="ajuste" data-c="${campo}" data-n="${v}">${v}</button>`).join('')}</div>`;
V.ajustes = () => `<div class="top"><h1>Ajustes</h1><button class="link" data-a="ir" data-v="inicio">Volver</button></div>
  <p>Palabras por ronda</p>${seg('ronda', [10, 20, 30])}
  <p style="margin-top:20px">Palabras nuevas al día en el repaso</p>${seg('nuevas', [5, 10, 20])}
  <h2>Tu progreso</h2>
  <p class="soft" style="margin-bottom:12px">Se guarda solo en este dispositivo. Para pasarlo a otro, expórtalo aquí e impórtalo allí.</p>
  <div class="stack"><button class="btn alt" data-a="exportar">Exportar progreso</button><button class="btn alt" data-a="importar">Importar progreso</button><button class="btn no" data-a="borrar">Borrar progreso</button></div>
  <input type="file" id="archivo" accept=".json,application/json" hidden>
  <p class="soft" style="margin-top:24px">Traducciones contrastadas con el Diccionario Elhuyar.</p>`;

function pintar() {
  document.getElementById('app').innerHTML = V[vista]();
  if (vista !== 'juego' || G.juego === 'parejas') return;
  const it = G.cola[G.i];
  if (it.hecho) document.getElementById('sig')?.focus({ preventScroll: true });
  else document.getElementById('campo')?.focus({ preventScroll: true });
}

/* ---------- Acciones ---------- */
const A = {
  ir: d => { vista = d.v; G = null; if (d.v === 'lista') busca = ''; pintar(); scrollTo(0, 0); },
  salir: () => { clearTimeout(avance); A.ir({ v: 'inicio' }); },
  jugar: d => empezar(d.j),
  todo: () => { S.temas = []; guardar(); pintar(); },
  tema: d => { const t = +d.t; S.temas = S.temas.includes(t) ? S.temas.filter(x => x !== t) : [...S.temas, t]; guardar(); pintar(); },
  opcion: d => {
    const it = G.cola[G.i]; if (it.hecho) return;
    it.sel = +d.k; responder(it.ops[it.sel] === it.w, true); pintar();
    if (it.bien) autoSiguiente();
  },
  siguiente: () => { if (G.cola[G.i].hecho) siguiente(); },
  pista: () => { const it = G.cola[G.i]; it.pista = true; it.texto = document.getElementById('campo').value; pintar(); },
  nose: () => { const it = G.cola[G.i]; if (it.hecho) return; it.texto = document.getElementById('campo').value; responder(false); pintar(); },
  girar: () => { const it = G.cola[G.i]; it.giro = !it.giro; pintar(); },
  sabia: d => { responder(d.r === '1', true); siguiente(); },
  pareja: d => tocarPareja(d.l, d.eu),
  masparejas: () => { if (G.cola.length) tablero(); else vista = 'fin'; pintar(); scrollTo(0, 0); },
  ajuste: d => { S[d.c] = +d.n; guardar(); pintar(); },
  exportar: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: KEY, estado: S })], { type: 'application/json' }));
    a.download = `euskera-b1-${fecha()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  importar: () => document.getElementById('archivo').click(),
  borrar: () => { if (confirm('¿Borrar todo tu progreso? No se puede deshacer.')) { S = nuevoEstado(); guardar(); pintar(); toast('Progreso borrado'); } },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset); });
document.addEventListener('submit', e => {
  e.preventDefault();
  const it = G.cola[G.i];
  if (it.hecho) return siguiente();
  it.texto = document.getElementById('campo').value;
  if (!it.texto.trim()) return;
  const r = corregir(it.w, it.texto);
  if (r === 'casi' && !it.aviso) it.aviso = 'Casi: hay alguna letra mal, de más, de menos o cambiada de sitio. Prueba otra vez.';
  else { it.res = r; responder(['ok', 'sinonimo', 'articulo'].includes(r), !!it.pista); }
  pintar();
});
document.addEventListener('input', e => { if (e.target.id === 'busca') { busca = e.target.value; document.getElementById('filas').innerHTML = filas(); } });
document.addEventListener('change', async e => {
  if (e.target.id !== 'archivo' || !e.target.files[0]) return;
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (d.app !== KEY || !d.estado) throw 0;
    if (confirm('Se sustituirá el progreso de este dispositivo por el del archivo. ¿Seguir?')) { S = sanear(d.estado); guardar(); pintar(); toast('Progreso importado'); }
  } catch { toast('Ese archivo no es una copia de esta app'); }
  e.target.value = '';
});
pintar();
