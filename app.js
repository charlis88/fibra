import {MUSCULOS, EJERCICIOS, EQUIPO, NIVEL, mejores, estado, frecuencia, POR, ESTUDIOS, semana} from './datos.js';
import {M_EN, E_EN, REG_EN, EQ_EN, NIVEL_EN} from './datos_en.js';
import {POSES} from './poses.js';
import {GUIA, decir, callar, voz} from './guia.js';
import {REV} from './camara.js';
import {crearNutricion, limpiarN} from './vistas.js';
import {crearCuerpo} from './cuerpo.js';
const $ = s => document.querySelector(s), hoja = $('#hoja'), hc = $('#hojaC'), pie = $('#pie');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const CLAVE = 'fibra.v1';
// ---------- idioma ----------
let en = !(navigator.language || 'es').toLowerCase().startsWith('es'); const t = (es, ing) => en ? ing : es, loc = () => en ? 'en-US' : 'es';
const mN = g => en ? M_EN[g][0] : MUSCULOS[g][0], mQ = g => en ? M_EN[g][1] : MUSCULOS[g][4], mL = g => en ? MUSCULOS[g][1].replace(/, porción .*| y | /g, s => s === ' y ' ? ' and ' : s.startsWith(',') ? '' : s) : MUSCULOS[g][1], eN = id => en ? E_EN[id][0] : EJERCICIOS[id].n, eP = id => en ? E_EN[id][1] : EJERCICIOS[id].pasos, eE = id => en ? E_EN[id][2] : EJERCICIOS[id].error, eqN = k => en ? EQ_EN[k] : EQUIPO[k], rN = r => en ? REG_EN[r] : r;
// ---------- datos guardados en este teléfono ----------
function limpiar(d) {
  const n = (x, m) => Math.min(m, Math.max(0, +x || 0)), ejs = l => (Array.isArray(l) ? l : []).filter(e => e && EJERCICIOS[e.id]).map(e => ({id: e.id, series: (Array.isArray(e.series) ? e.series : []).slice(0, 30).map(s => ({p: n(s?.p, 2000), r: n(s?.r, 1000)}))}));
  return {sesiones: (Array.isArray(d?.sesiones) ? d.sesiones : []).filter(s => s && +s.t > 0).map(s => ({t: +s.t, u: s.u === 'kg' ? 'kg' : 'lb', fallo: !!s.fallo, ej: ejs(s.ej)})).filter(s => s.ej.length).sort((a, b) => b.t - a.t), borrador: ejs(d?.borrador), nivel: NIVEL[d?.nivel] ? d.nivel : 'medio', u: d?.u === 'kg' ? 'kg' : 'lb', en: typeof d?.en === 'boolean' ? d.en : undefined, ...limpiarN(d)};
}
let D; try { D = limpiar(JSON.parse(localStorage.getItem(CLAVE))); } catch { D = limpiar({}); }
if (D.en !== undefined) en = D.en; let fallo = false; const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch { if (!fallo) aviso('Este navegador no deja guardar. Copia tu respaldo en Ajustes.'); fallo = true; } $('#cuenta').hidden = !D.borrador.length; $('#cuenta').textContent = D.borrador.length; };
let ta; function aviso(x) { const a = $('#aviso'); a.textContent = x; a.classList.add('ve'); clearTimeout(ta); ta = setTimeout(() => a.classList.remove('ve'), 3200); }

let N = null, C = null, vista = 'cuerpo', ejemplo = false, est = {}, previo = null, region = 'Todos', texto = '', dondeVuelve = null, cuando = 0, fallo_ = false, verNombres = false, sel = null, verEj = null;
const EJEMPLO = () => [{t: Date.now() - 3 * 36e5, ej: [['banca', 4], ['banca_inc', 3], ['laterales', 4], ['ext_polea', 3]].map(([id, n]) => ({id, series: Array(n).fill({})}))}, {t: Date.now() - 34 * 36e5, ej: [['sentadilla', 4], ['rumano', 3], ['talones', 3]].map(([id, n]) => ({id, series: Array(n).fill({})}))}];
const sesiones = () => ejemplo ? EJEMPLO() : D.sesiones;
function dur(h) { if (h < 1) return t('menos de 1 hora', 'less than 1 hour'); if (h < 24) { const n = Math.round(h); return en ? `${n} ${n === 1 ? 'hour' : 'hours'}` : `${n} ${n === 1 ? 'hora' : 'horas'}`; } const m = Math.round(h / 12), d = m >> 1, med = m % 2; if (en) return med ? `${d}½ days` : `${d} ${d === 1 ? 'day' : 'days'}`; return med ? (d === 1 ? 'día y medio' : `${d} días y medio`) : `${d} ${d === 1 ? 'día' : 'días'}`; }
const pct = x => en ? `${x}%` : `${x} %`;
function pintarEstado() {
  est = estado(sesiones(), D.nivel); const f = {}; for (const g in est) f[g] = est[g].f; if (!previo) C?.colores(f);
  const q = Object.values(est).filter(o => o.queda > 0 && o.f > .3).length;
  $('#resumen').textContent = ejemplo ? t('Ejemplo: pecho hoy, piernas ayer', 'Sample: chest today, legs yesterday') : q ? (en ? `${q} ${q === 1 ? 'muscle' : 'muscles'} recovering` : `${q} ${q === 1 ? 'músculo recuperándose' : 'músculos recuperándose'}`) : D.sesiones.length ? t('Todo recuperado. Listo para entrenar.', 'Fully recovered. Ready to train.') : t('Toca un músculo para conocerlo', 'Tap a muscle to learn about it');
  $('#bEjemplo').hidden = verNombres || document.body.classList.contains('abierta') || (!ejemplo && D.sesiones.length > 0); $('#bEjemplo').textContent = ejemplo ? t('Quitar ejemplo', 'Clear sample') : t('Ver ejemplo', 'See a sample');
}
function idioma() {
  document.documentElement.lang = en ? 'en' : 'es'; $('#bIdioma').textContent = en ? 'ES' : 'EN'; $('#bIdioma').setAttribute('aria-label', en ? 'Cambiar a español' : 'Change to English');
  const n = $('#nav').querySelectorAll('span'); $('#raMover').textContent = t('Mover', 'Move'); $('#raVoz').textContent = t('Repetir voz', 'Repeat voice'); $('#raFin').textContent = t('Salir', 'Exit'); $('#camX').setAttribute('aria-label', t('Cerrar', 'Close')); [t('Cuerpo', 'Body'), t('Entrenar', 'Train'), t('Comida', 'Food'), t('Figura', 'Figure'), t('Historial', 'History')].forEach((x, i) => n[i].textContent = x);
  [t('Superficial', 'Surface'), t('Profunda', 'Deep'), t('Huesos', 'Bones'), t('Separar', 'Explode')].forEach((x, i) => $('#capas').children[i].textContent = x);
  $('#bBuscar').setAttribute('aria-label', t('Buscar un músculo', 'Find a muscle')); $('#bAjustes').setAttribute('aria-label', t('Ajustes', 'Settings')); $('#cerrar').setAttribute('aria-label', t('Cerrar', 'Close')); $('#bLento').setAttribute('aria-label', t('Cámara lenta', 'Slow motion')); $('#lienzo').setAttribute('aria-label', t('Cuerpo muscular en 3D. Arrastra para girar y toca un músculo.', '3D muscle body. Drag to turn it and tap a muscle.'));
  $('#cargaH').textContent = t('Armando el cuerpo', 'Building the body'); $('#cargaT').textContent = t('Son unos 4 MB, solo la primera vez.', 'About 4 MB, only the first time.'); botonNombres(); girarUI(); nomCache.clear(); $('#nombres').innerHTML = '';
}
function botonNombres() { const b = $('#bNombres'); b.textContent = t('Nombres', 'Names'); b.setAttribute('aria-pressed', verNombres); }

// ---------- hoja ----------
const ancho = () => innerWidth >= 860, margenBase = () => ancho() ? 74 : 134;
function abrir(html, {llena = false, media = false, boton = null} = {}) {
  hc.innerHTML = html; hc.scrollTop = 0; hoja.classList.toggle('llena', llena); hoja.classList.toggle('media', media); hoja.classList.add('ve'); document.body.classList.add('abierta');
  pie.hidden = !boton; pie.innerHTML = boton || ''; $('#bEjemplo').hidden = true;
  C?.margen(ancho() ? (media ? 90 : 74) : llena ? 134 : media ? Math.min(innerHeight * .47, 410) + 116 : Math.min(innerHeight * .54, 470) + 66);
}
function soltarEj() { callar(); if (!verEj) return; verEj = null; document.body.classList.remove('ejer'); C?.ejercicio(null); $('#tren').hidden = true; }
function limpiarVista() { sel = null; previo = null; soltarEj(); C?.elegir(null); $('#etiqueta').classList.remove('ve'); }
function cerrar(ir) { const habia = verEj; limpiarVista(); hoja.classList.remove('ve'); document.body.classList.remove('abierta'); C?.margen(margenBase()); pintarEstado(); marcar('cuerpo'); if (habia || ir) C?.frente(1000); }
function marcar(v) { vista = v; callar(); N?.escena(v === 'figura'); for (const b of $('#nav').children) b.setAttribute('aria-current', b.dataset.v === v); }
const nivelBarras = k => `<span class="carga" role="img" aria-label="${k >= .85 ? t('Carga alta', 'High load') : k >= .55 ? t('Carga media', 'Medium load') : t('Apoyo', 'Support')}">${[.01, .55, .85].map(x => `<i class="${k >= x ? 's' : ''}"></i>`).join('')}</span>`;
const IDS = Object.keys(EJERCICIOS), prin = e => Object.entries(e.m).sort((a, b) => b[1] - a[1])[0][0];
const fig = id => { const i = IDS.indexOf(id); return `<span class="fig" style="background-position-y:-${i * 74}px" aria-hidden="true"></span>`; };
const filaEj = (e, k) => `<button class="fila" data-ej="${e.id}">${fig(e.id)}<div><strong>${eN(e.id)}</strong><small>${eqN(e.eq)}${k ? '' : ' · ' + mN(prin(e))}</small></div>${k ? nivelBarras(k) : ''}</button>`;
function verMusculo(g, toque) {
  previo = null; soltarEj(); sel = g; marcar('cuerpo'); const m = MUSCULOS[g], o = est[g], ej = mejores(g), fr = frecuencia(g), hay = ej.length > 0; let r;
  if (o?.queda > 0) { const k = 1 - o.queda / o.h, fin = new Date(Date.now() + o.queda * 36e5), dia = fin.toLocaleDateString(loc(), {weekday: 'long'}), h = fin.getHours(); r = `<div class="rec"><b>${t('Espera', 'Wait')} ${dur(o.queda)}</b><div class="barra"><i style="width:${Math.max(4, k * 100)}%;--an:${100 / Math.max(.04, k)}%"></i></div><p class="suave">${en ? `${pct(Math.round(k * 100))} recovered. Ready ${dia} ${h < 12 ? 'morning' : h < 19 ? 'afternoon' : 'night'}.` : `${pct(Math.round(k * 100))} recuperado. Listo el ${dia} por la ${h < 12 ? 'mañana' : h < 19 ? 'tarde' : 'noche'}.`}</p></div>`; }
  else if (hay) r = `<div class="rec"><b>${t('Listo para entrenar', 'Ready to train')}</b><p class="suave" style="margin-top:4px">${o ? t(`Lo trabajaste ${hace(o.ult)} y ya se recuperó.`, `You trained it ${hace(o.ult)} and it has recovered.`) : t(`Después de entrenarlo suele necesitar entre ${Math.round(m[3] * .6)} y ${Math.round(m[3] * 1.3)} horas.`, `After training it usually needs ${Math.round(m[3] * .6)} to ${Math.round(m[3] * 1.3)} hours.`)}</p></div>`;
  else r = `<div class="rec"><p>${t('No necesita entrenamiento específico.', 'It needs no specific training.')}</p></div>`;
  const s = Math.round(semana(sesiones(), g)), p = POR[fr.por], rango = a => a[0] === a[1] ? a[0] : `${a[0]}–${a[1]}`;
  const F = hay ? `<h3>${t('Cada cuánto entrenarlo', 'How often to train it')}</h3><div class="frec"><div><b>${rango(fr.v)}</b><span>${t('días por semana', 'days per week')}</span></div><div><b>${rango(fr.s)}</b><span>${t('series por semana', 'sets per week')}</span></div></div>${s ? `<p class="suave" style="margin-top:8px">${t(`En los últimos 7 días llevas unas ${s} series.`, `You have done about ${s} sets in the last 7 days.`)}</p>` : ''}<details><summary>${t('Por qué, según los estudios', 'Why, according to studies')}</summary><p style="margin-bottom:12px">${p[en ? 1 : 0]}</p>${p[2].length ? `<ul>${p[2].map(i => { const e = ESTUDIOS[i]; return `<li>${e[en ? 1 : 0]} <a href="${e[3]}">${t('Ver estudio', 'See study')} (${e[2]})</a></li>`; }).join('')}</ul>` : ''}</details>` : '';
  abrir(`<h2>${mN(g)}</h2><p class="lat">${mL(g)}</p><p class="que">${mQ(g)}</p>${r}${hay ? `<h3>${t('Mejores ejercicios', 'Best exercises')}</h3><div class="lista">${ej.map(e => filaEj(e, e.m[g])).join('')}</div>` : ''}${F}`);
  pintarEstado(); $('#etiqueta span').textContent = mN(g);
  C.elegir(g, toque, q => { const e = $('#etiqueta'); if (!q || !sel) { e.classList.remove('ve'); return; } e.classList.add('ve'); const x0 = $('#escena').getBoundingClientRect().left, w = $('#escena').clientWidth; e.classList.toggle('izq', q.x > w * .5); e.style.transform = `translate(${q.x + x0}px,${Math.max(70, q.y)}px)`; });
  capasUI();
}
function hace(x) { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(x).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? t('hoy', 'today') : d === 1 ? t('ayer', 'yesterday') : t(`hace ${d} días`, `${d} days ago`); }
function verEjercicio(id, vuelve) {
  const e = EJERCICIOS[id]; sel = null; C?.elegir(null); $('#etiqueta').classList.remove('ve'); dondeVuelve = vuelve ?? dondeVuelve; const ms = Object.entries(e.m).sort((a, b) => b[1] - a[1]), ya = D.borrador.some(x => x.id === id), er = eE(id);
  abrir(`<h2>${eN(id)}</h2><p class="suave" style="margin-top:4px">${eqN(e.eq)}. ${t('En rojo, lo que trabaja.', 'In red, what it works.')}</p>${acciones(id)}<ol class="pasos" style="margin-top:16px">${eP(id).map(p => `<li><span>${p}</span></li>`).join('')}</ol><p class="error"><strong>${t('Evita:', 'Avoid:')}</strong> ${er[0].toLowerCase() + er.slice(1)}</p><p class="que">${GUIA[id][en ? 1 : 0]}</p><h3>${t('Músculos que trabaja', 'Muscles worked')}</h3>${ms.map(([g, k]) => `<button class="mus" data-mus="${g}"><span>${mN(g)}</span><i style="--w:${k * 100}%"></i></button>`).join('')}`,
    {media: true, boton: `<button class="boton" data-ac="${ya ? 'ir' : 'sumar'}" data-id="${id}">${ya ? t('Ya está en tu entrenamiento', 'Already in your workout') : t('Agregar a mi entrenamiento', 'Add to my workout')}</button>`});
  previo = Object.fromEntries(ms.map(([g, k]) => [g, Math.max(.2, k)])); verEj = id; document.body.classList.add('ejer'); if (!C) return;
  C.colores(previo); if (C.separado) C.separar(false); const pr = C.info[C.grupos.indexOf(ms[0][0])].capa < 2; C.capa(pr ? 1 : 2); capasUI(); pausa(false); lento = false; $('#bLento').setAttribute('aria-pressed', false); $('#tren').hidden = false;
  const fr = POSES[id].fr; C.ejercicio(id, (f, k, n) => { const b = $('#faseT b'), x = fr[f][en ? 1 : 0]; if (b.textContent !== x) b.textContent = x; const s = $('#faseT span'), y = `${t('Rep.', 'Rep')} ${n + 1}`; if (s.textContent !== y) s.textContent = y; });
}
const IC = {v: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>', s: '<svg viewBox="0 0 24 24"><path d="M12 3 4 7.500v9L12 21l8-4.500v-9zM4 7.500l8 4.5 8-4.500M12 12v9"/></svg>', c: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="m15.5 10.5 5.5-3v9l-5.5-3"/></svg>'};
const acciones = id => `<div class="acc"><button data-ac="oir" data-id="${id}">${IC.v}${t('Escuchar', 'Listen')}</button><button data-ac="sala" data-id="${id}">${IC.s}${t('Verlo en mi sala', 'See it in my room')}</button>${REV[id] ? `<button data-ac="revisar" data-id="${id}">${IC.c}${t('Revisar mi técnica', 'Check my form')}</button>` : ''}</div><p class="sub" id="sub" hidden></p>`;
const guion = id => { const e = eE(id), x = [`${eN(id)}.`, ...eP(id), ...GUIA[id][en ? 1 : 0].split(/(?<=[.!?])\s+/), `${t('Evita', 'Avoid')} ${e[0].toLowerCase() + e.slice(1)}`]; return x; };
function narrar(id, el) { C?.velocidad(.7); return decir(guion(id), en, (i, f) => { if (!el) return; el.hidden = i < 0 && el.id === 'sub'; if (i >= 0) el.textContent = f; }).then(() => C?.velocidad(lento ? .5 : 1)); }
const EN_CLAUDE = /claude/i.test(location.hostname) || (() => { try { return [...(location.ancestorOrigins || [])].some(o => /claude/.test(o)); } catch { return false; } })();
async function abrirSala(id) { if (EN_CLAUDE) return aviso(t('Esto funciona cuando la app esté en tu propio sitio, abierta en Chrome o Safari. Dentro de Claude la cámara está bloqueada.', 'This works once the app is on your own site, opened in Chrome or Safari. Inside Claude the camera is blocked.')); const T = $('#raT'); callar(); try { document.body.classList.add('ra'); $('#ra').classList.add('ve'); T.textContent = t('Abriendo la cámara…', 'Opening the camera…'); await C.abrirRA($('#ra'), e => { if (e === 'buscando') { callar(); T.textContent = t('Apunta al piso y mueve el teléfono despacio. Cuando salga el círculo, toca la pantalla.', 'Point at the floor and move the phone slowly. When the circle shows, tap the screen.'); } else if (e === 'puesto') narrar(id, T).then(() => { T.textContent = eN(id); }); else if (e === 'fin') { callar(); $('#sub') && ($('#sub').hidden = true); document.body.classList.remove('ra'); $('#ra').classList.remove('ve'); } }); } catch (e) { document.body.classList.remove('ra'); $('#ra').classList.remove('ve'); aviso(t('No se pudo abrir la cámara. Revisa el permiso del navegador.', 'The camera could not open. Check your browser permission.')); } }
let parado = false, lento = false; function pausa(v) { parado = v; C?.pausa(v); $('#bPausa').innerHTML = v ? '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>'; $('#bPausa').setAttribute('aria-label', v ? t('Seguir', 'Play') : t('Pausar', 'Pause')); }
// ---------- nombres con flechas ----------
const nomCache = new Map();
function pintarNombres(L, W, H, arr, mar) {
  const x0 = $('#escena').getBoundingClientRect().left, cont = $('#nombres'), alto = 38, y0 = arr + 30, y1 = H - mar - 6, cap = Math.max(3, Math.floor((y1 - y0) / alto)), I = [], R = []; for (const o of L) (o.x < W / 2 ? I : R).push(o);
  const usados = new Set(); let svg = '';
  for (const [l, lado] of [[I.slice(0, cap), 'l'], [R.slice(0, cap), 'r']]) {
    l.sort((a, b) => a.y - b.y); let ys = l.map(o => Math.min(y1 - alto, Math.max(y0, o.y - 15))); for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + alto); const ex = ys.length ? ys[ys.length - 1] - (y1 - alto) : 0; if (ex > 0) { ys[ys.length - 1] -= ex; for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - alto); }
    l.forEach((o, i) => { usados.add(o.g); let b = nomCache.get(o.g); if (!b) { b = document.createElement('button'); b.dataset.g = o.g; b.textContent = mN(o.g); cont.append(b); nomCache.set(o.g, b); b._w = 0; } if (b._l !== lado) { b.className = lado; b._l = lado; } b.classList.toggle('rojo', (est[o.g]?.f || 0) > .3); b.style.opacity = 1; b.style.pointerEvents = 'auto'; b.style.transform = `translate(${lado === 'l' ? x0 : 0}px,${ys[i]}px)`; if (!b._w) { b._w = b.offsetWidth; b._h = b.offsetHeight; } const bx = lado === 'l' ? x0 + 8 + b._w : x0 + W - 8 - b._w, by = ys[i] + b._h / 2, px = o.x + x0, cx = bx + (px - bx) * .35; svg += `<path d="M${bx} ${by}L${cx.toFixed(1)} ${by}L${px.toFixed(1)} ${o.y.toFixed(1)}"/><circle cx="${px.toFixed(1)}" cy="${o.y.toFixed(1)}" r="2.8"/>`; });
  }
  for (const [g, b] of nomCache) if (!usados.has(g)) { b.style.opacity = 0; b.style.pointerEvents = 'none'; }
  $('#flechas').innerHTML = svg;
}
function ponerNombres(v) { verNombres = v; botonNombres(); pintarEstado(); C?.nombres(v ? pintarNombres : null); if (!v) { $('#flechas').innerHTML = ''; for (const b of nomCache.values()) { b.style.opacity = 0; b.style.pointerEvents = 'none'; } } }
// ---------- entrenar ----------
const ultima = id => { for (const s of D.sesiones) { const e = s.ej.find(x => x.id === id); if (e?.series.length) { const m = e.series.reduce((a, b) => b.p >= a.p ? b : a); return {n: e.series.length, ...m, u: s.u, t: s.t}; } } };
const segm = (ops, ac, act) => `<div class="seg" style="background:var(--alto)">${ops.map(([k, x]) => `<button style="flex:1;padding:0 6px" data-ac="${ac}" data-k="${k}" aria-pressed="${String(act) === String(k)}">${x}</button>`).join('')}</div>`;
function verEntrenar() {
  marcar('entrenar'); limpiarVista(); pintarEstado(); if (!D.borrador.length) return verCatalogo();
  abrir(`<h2>${t('Tu entrenamiento', 'Your workout')}</h2><div style="height:16px"></div>${D.borrador.map((x, i) => { const u = ultima(x.id), n = eN(x.id); return `<div class="ej"><div class="ejc">${fig(x.id)}<button style="flex:1;font-weight:700;font-size:18px;min-height:44px" data-ej="${x.id}">${n}<small>${u ? `${t('Última vez', 'Last time')}: ${u.n} ${t('series', 'sets')}, ${u.p ? u.p + ' ' + u.u + ' × ' : ''}${u.r} ${t('rep.', 'reps')}` : t('Toca para ver cómo se hace', 'Tap to see how to do it')}</small></button><button class="quitar" data-ac="sacar" data-i="${i}" aria-label="${t('Quitar', 'Remove')} ${n}">×</button></div>
${x.series.map((s, j) => `<div class="serie"><b>${j + 1}</b><label><input inputmode="decimal" id="p-${i}-${j}" value="${s.p || ''}" placeholder="0" aria-label="${t('Peso, serie', 'Weight, set')} ${j + 1}">${D.u}</label><label><input inputmode="numeric" id="r-${i}-${j}" value="${s.r || ''}" placeholder="0" aria-label="${t('Repeticiones, serie', 'Reps, set')} ${j + 1}">${t('rep.', 'reps')}</label><button class="quitar" data-ac="menos" data-i="${i}" data-j="${j}" aria-label="${t('Quitar serie', 'Remove set')} ${j + 1}">−</button></div>`).join('')}<button class="boton dos" style="margin-top:12px" data-ac="mas" data-i="${i}">${t('Agregar serie', 'Add set')}</button></div>`; }).join('')}
<button class="boton dos" data-ac="catalogo">${t('Agregar otro ejercicio', 'Add another exercise')}</button><h3>${t('¿Llegaste al fallo?', 'Did you train to failure?')}</h3>${segm([[0, 'No'], [1, t('Sí, en varias series', 'Yes, on several sets')]], 'fallo', +fallo_)}<p class="suave" style="margin-top:8px">${t('Es cuando ya no puedes hacer ni una repetición más. Alarga la recuperación.', 'That is when you cannot do one more rep. It makes recovery longer.')}</p><h3>${t('¿Cuándo lo hiciste?', 'When did you do it?')}</h3>${segm([[0, t('Ahora', 'Now')], [1, t('Ayer', 'Yesterday')], [2, t('Anteayer', '2 days ago')]], 'cuando', cuando)}`,
    {llena: true, boton: `<button class="boton" style="background:var(--rojo)" data-ac="terminar">${t('Terminar y ver mi cuerpo', 'Finish and see my body')}</button>`});
}
const REG = ['Todos', ...new Set(Object.values(EJERCICIOS).flatMap(e => Object.entries(e.m).filter(x => x[1] >= .8).map(x => MUSCULOS[x[0]][2])))];
const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const catFiltro = () => Object.values(EJERCICIOS).filter(e => (region === 'Todos' || Object.entries(e.m).some(([g, k]) => k >= .8 && MUSCULOS[g][2] === region)) && (!texto || norm(eN(e.id) + ' ' + eqN(e.eq) + ' ' + Object.keys(e.m).map(mN).join(' ')).includes(norm(texto))));
function verCatalogo() {
  marcar('entrenar'); limpiarVista(); pintarEstado();
  abrir(`<h2>${t('Elige tus ejercicios', 'Choose your exercises')}</h2><input class="campo" id="busca" style="margin-top:14px" placeholder="${t('Buscar ejercicio o músculo', 'Search exercise or muscle')}" value="${esc(texto)}" autocomplete="off"><div class="filtros">${REG.map(r => `<button data-reg="${r}" aria-pressed="${r === region}">${rN(r)}</button>`).join('')}</div><div class="lista" id="cat"></div>`, {llena: true, boton: D.borrador.length ? `<button class="boton" data-ac="ir">${t('Volver a mi entrenamiento', 'Back to my workout')} (${D.borrador.length})</button>` : null}); llenarCat();
}
function llenarCat() { const l = catFiltro(); $('#cat').innerHTML = l.length ? l.map(e => filaEj(e)).join('') : `<p class="suave">${t('No hay ejercicios con ese nombre. Prueba con el músculo.', 'No exercises with that name. Try the muscle instead.')}</p>`; }
function terminar() {
  leer(); const ej = D.borrador.map(x => ({id: x.id, series: x.series.filter(s => s.r > 0)})).filter(x => x.series.length);
  if (!ej.length) return aviso(t('Escribe las repeticiones de al menos una serie.', 'Enter the reps for at least one set.'));
  const nueva = {t: Date.now() - cuando * 864e5, u: D.u, fallo: fallo_, ej}; D.sesiones.push(nueva); D.sesiones.sort((a, b) => b.t - a.t); D.borrador = []; cuando = 0; fallo_ = false; ejemplo = false; guardar(); cerrar(); C?.colores({}); C?.separar(false); C?.capa(2); capasUI();
  const e = estado([nueva], D.nivel), top = Object.entries(e).sort((a, b) => b[1].f * MUSCULOS[b[0]][3] - a[1].f * MUSCULOS[a[0]][3])[0]?.[0], det = top && C && C.info[C.grupos.indexOf(top)].n.z < -.15;
  (det ? C?.espalda : C?.frente)?.(1200); setTimeout(() => { pintarEstado(); girarUI(); }, 900); aviso(t('Guardado. En rojo, lo que trabajaste.', 'Saved. In red, what you worked.'));
}
function leer() { D.borrador.forEach((x, i) => x.series.forEach((s, j) => { const p = $(`#p-${i}-${j}`), r = $(`#r-${i}-${j}`); if (p) s.p = Math.max(0, parseFloat(p.value.replace(',', '.')) || 0); if (r) s.r = Math.max(0, parseInt(r.value) || 0); })); guardar(); }
// ---------- historial y ajustes ----------
function verHistorial() {
  marcar('historial'); limpiarVista(); pintarEstado();
  const hoy = new Date(); hoy.setHours(12, 0, 0, 0); const dias = [...Array(7)].map((_, i) => { const d = new Date(hoy); d.setDate(d.getDate() - 6 + i); return d; }), hay = d => D.sesiones.some(s => new Date(s.t).toDateString() === d.toDateString());
  abrir(`<h2>${t('Tu semana', 'Your week')}</h2><div class="sem">${dias.map(d => `<div>${d.toLocaleDateString(loc(), {weekday: 'short'}).slice(0, 2)}<i class="${hay(d) ? 's' : ''}">${d.getDate()}</i></div>`).join('')}</div>${D.sesiones.length ? D.sesiones.slice(0, 120).map(s => `<div class="dia"><div class="ejc" style="margin:0"><div style="flex:1"><strong style="font-size:18px">${esc(new Date(s.t).toLocaleDateString(loc(), {weekday: 'long', day: 'numeric', month: 'long'}))}</strong><p class="suave">${s.ej.reduce((a, e) => a + e.series.length, 0)} ${t('series', 'sets')}${s.fallo ? t(', al fallo', ', to failure') : ''}</p></div><button class="quitar" data-ac="borrar" data-t="${s.t}" aria-label="${t('Borrar este entrenamiento', 'Delete this workout')}">×</button></div><ul>${s.ej.map(e => `<li><span>${eN(e.id)}</span><span>${e.series.map(x => (x.p ? x.p + '×' : '') + x.r).join(', ')} ${e.series.some(x => x.p) ? s.u : t('rep.', 'reps')}</span></li>`).join('')}</ul></div>`).join('') : `<p>${t('Aquí queda cada entrenamiento que termines.', 'Every workout you finish shows up here.')}</p><button class="boton" style="margin-top:16px" data-ac="catalogo">${t('Empezar el primero', 'Start the first one')}</button>`}`, {llena: true});
}
function verAjustes() {
  marcar('cuerpo'); limpiarVista();
  abrir(`<h2>${t('Ajustes', 'Settings')}</h2><h3>${t('Idioma', 'Language')}</h3>${segm([['es', 'Español'], ['en', 'English']], 'lengua', en ? 'en' : 'es')}<h3>${t('¿Cuánto llevas entrenando?', 'How long have you been training?')}</h3>${segm(Object.keys(NIVEL).map(k => [k, en ? NIVEL_EN[k] : NIVEL[k][0]]), 'nivel', D.nivel)}<p class="suave" style="margin-top:8px">${t('Con más experiencia, el cuerpo suele recuperarse antes.', 'With more experience, the body usually recovers sooner.')}</p>
<h3>${t('Peso en', 'Weight in')}</h3>${segm([['lb', t('Libras', 'Pounds')], ['kg', t('Kilos', 'Kilograms')]], 'unidad', D.u)}
<h3>${t('Respaldo', 'Backup')}</h3><p class="suave">${t('Tus datos se guardan solo en este teléfono. Copia el respaldo y pégalo en otro para pasarlos.', 'Your data is saved only on this phone. Copy the backup and paste it on another to move it.')}</p><button class="boton dos" style="margin:10px 0" data-ac="copiar">${t('Copiar mi respaldo', 'Copy my backup')}</button><textarea class="campo" id="resp" rows="2" style="padding:12px 16px" placeholder="${t('Pega aquí un respaldo', 'Paste a backup here')}"></textarea><button class="boton dos" style="margin-top:8px" data-ac="pegar">${t('Recuperar respaldo', 'Restore backup')}</button>
<h3>${t('Sobre la recuperación', 'About recovery')}</h3><p class="suave">${t('Los tiempos son una estimación según el músculo, las series, si llegaste al fallo y tu experiencia. También cuentan el sueño, la comida y la edad. Si hay dolor fuerte o en una articulación, descansa y consulta a un profesional.', 'Times are an estimate based on the muscle, the sets, whether you reached failure and your experience. Sleep, food and age matter too. If you have strong pain or joint pain, rest and see a professional.')}</p>
<details><summary>${t('Estudios que usa la app', 'Studies this app uses')}</summary><ul>${ESTUDIOS.slice(1).map(e => `<li>${e[en ? 1 : 0]} <a href="${e[3]}">${t('Ver estudio', 'See study')} (${e[2]})</a></li>`).join('')}</ul></details>
<h3>${t('Créditos', 'Credits')}</h3><p class="suave">${t('Alimentos: USDA FoodData Central, SR Legacy (dominio público), recopilado por TempoLife (tempolife.app), CC BY 4.0. Figura: MakeHuman (CC0). Detector de postura: MediaPipe, de Google (Apache 2.0).', 'Foods: USDA FoodData Central, SR Legacy (public domain), compiled by TempoLife (tempolife.app), CC BY 4.0. Figure: MakeHuman (CC0). Pose detector: Google MediaPipe (Apache 2.0).')} ${t('Modelo anatómico: «Z-Anatomy», CC BY-SA 4.0, basado en «BodyParts3D», © The Database Center for Life Science, CC BY-SA 2.1 Japón. Adaptado: mallas simplificadas, fibras, colores, partes recortadas y movimiento. El modelo adaptado se comparte con la misma licencia,', 'Anatomical model: “Z-Anatomy”, CC BY-SA 4.0, based on “BodyParts3D”, © The Database Center for Life Science, CC BY-SA 2.1 Japan. Adapted: simplified meshes, fibers, colors, trimmed parts and movement. The adapted model is shared under the same license,')} <a style="color:inherit" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>`, {llena: true});
}
function verLista() {
  marcar('cuerpo'); limpiarVista(); pintarEstado(); const R = {}; for (const g in MUSCULOS) if (g !== 'lig') (R[MUSCULOS[g][2]] ||= []).push(g);
  abrir(`<h2>${t('Todos los músculos', 'All muscles')}</h2><input class="campo" id="buscaM" style="margin:14px 0 4px" placeholder="${t('Buscar músculo', 'Search muscle')}" autocomplete="off">${Object.entries(R).map(([r, l]) => `<div class="reg"><h3>${rN(r)}</h3><div class="lista">${l.map(g => `<button class="fila" style="min-height:52px;padding-block:8px" data-mus="${g}" data-n="${norm(mN(g) + ' ' + MUSCULOS[g][1])}"><div><strong>${mN(g)}</strong></div>${est[g]?.queda > 0 ? `<small>${dur(est[g].queda)}</small>` : ''}</button>`).join('')}</div></div>`).join('')}`, {llena: true});
}
function capasUI() { if (C) for (const b of $('#capas').children) b.setAttribute('aria-pressed', C.separado ? b.dataset.c === 's' : +b.dataset.c === C.capaActual); }
let atras = false; function girarUI() { if (C) atras = Math.abs(C.angulo) > Math.PI / 2; const x = atras ? t('Ver frente', 'See front') : t('Ver espalda', 'See back'); if ($('#bGirar').textContent !== x) $('#bGirar').textContent = x; } setInterval(girarUI, 400);
// ---------- acciones ----------
const quedarse = f => { const y = hc.scrollTop; f(); hc.scrollTop = y; }, repintar = () => quedarse(verEntrenar);
const AC = {
  oir(b) { narrar(b.dataset.id, $('#sub')); }, sala(b) { abrirSala(b.dataset.id); }, revisar(b) { N.revisar(b.dataset.id); },
  sumar(b) { const u = ultima(b.dataset.id), s = {p: u && u.u === D.u ? u.p : 0, r: u?.r || 10}; D.borrador.push({id: b.dataset.id, series: [{...s}, {...s}, {...s}]}); guardar(); verEntrenar(); aviso(t('Agregado. Ajusta el peso y las repeticiones.', 'Added. Adjust the weight and reps.')); },
  ir: verEntrenar, catalogo: () => { leer(); verCatalogo(); }, terminar,
  mas(b) { leer(); const l = D.borrador[b.dataset.i].series, s = l[l.length - 1] || {p: 0, r: 10}; l.push({...s}); guardar(); repintar(); },
  menos(b) { leer(); const x = D.borrador[b.dataset.i]; x.series.splice(b.dataset.j, 1); if (!x.series.length) D.borrador.splice(b.dataset.i, 1); guardar(); repintar(); },
  sacar(b) { leer(); D.borrador.splice(b.dataset.i, 1); guardar(); repintar(); },
  cuando(b) { leer(); cuando = +b.dataset.k; repintar(); }, fallo(b) { leer(); fallo_ = b.dataset.k === '1'; repintar(); },
  borrar(b) { if (b.dataset.ok) { D.sesiones = D.sesiones.filter(s => s.t !== +b.dataset.t); guardar(); pintarEstado(); verHistorial(); } else { b.dataset.ok = 1; b.textContent = t('¿Borrar?', 'Delete?'); b.style.cssText = 'width:auto;padding:0 12px;font-size:15px;font-weight:700;background:var(--rojo);color:#1b1a1a'; setTimeout(() => { if (b.isConnected) { delete b.dataset.ok; b.textContent = '×'; b.style.cssText = ''; } }, 3500); } },
  nivel(b) { D.nivel = b.dataset.k; guardar(); pintarEstado(); quedarse(verAjustes); },
  lengua(b) { cambiarIdioma(b.dataset.k === 'en'); quedarse(verAjustes); },
  unidad(b) { if (D.u !== b.dataset.k) { const k = b.dataset.k === 'kg' ? .45359 : 2.20462; for (const x of D.borrador) for (const s of x.series) s.p = Math.round(s.p * k * 2) / 2; } D.u = b.dataset.k; guardar(); quedarse(verAjustes); },
  async copiar() { const x = JSON.stringify(D); try { await navigator.clipboard.writeText(x); aviso(t('Respaldo copiado.', 'Backup copied.')); } catch { const r = $('#resp'); r.value = x; r.select(); aviso(t('Copia el texto seleccionado.', 'Copy the selected text.')); } },
  pegar() { let d; try { d = JSON.parse($('#resp').value); } catch { return aviso(t('Ese texto no es un respaldo de Fibra.', 'That text is not a Fibra backup.')); } const n = limpiar(d); if (!n.sesiones.length && !n.perfil && !n.med.length) return aviso(t('Ese respaldo está vacío.', 'That backup is empty.')); if (n.perfil && !D.perfil) D.perfil = n.perfil; { const y = new Set(D.med.map(x => x.t)); D.med = [...D.med, ...n.med.filter(x => !y.has(x.t))].sort((p, q) => p.t - q.t); for (const f in n.diario) D.diario[f] ||= n.diario[f]; const z = new Set(D.propios.map(x => x.es)); D.propios.push(...n.propios.filter(x => !z.has(x.es))); } const ya = new Set(D.sesiones.map(s => s.t)); D.sesiones = [...D.sesiones, ...n.sesiones.filter(s => !ya.has(s.t))].sort((a, b) => b.t - a.t); guardar(); pintarEstado(); aviso(t('Listo. Tus datos están aquí.', 'Done. Your data is here.')); $('#resp').value = ''; }
};
function cambiarIdioma(v) { en = v; D.en = v; guardar(); idioma(); pintarEstado(); }
hoja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.ej) { if (vista === 'entrenar') leer(); verEjercicio(d.ej, vista === 'entrenar' ? 'entrenar' : sel || 'cuerpo'); } else if (d.mus) { if (!C) return; if (!C.separado && C.capaActual !== 2 && C.info[C.grupos.indexOf(d.mus)].capa === 2) C.capa(2); verMusculo(d.mus); } else if (d.reg) { region = d.reg; for (const x of b.parentElement.children) x.setAttribute('aria-pressed', x === b); llenarCat(); } else if (d.ac) (AC[d.ac] || N.AC[d.ac])(b, e); });
hoja.addEventListener('input', e => { const i = e.target.id; if (i === 'busca') { texto = e.target.value; llenarCat(); } else if (i === 'buscaM') { const q = norm(e.target.value); hc.querySelectorAll('.reg').forEach(r => { let n = 0; r.querySelectorAll('.fila').forEach(f => { f.hidden = !f.dataset.n.includes(q); n += !f.hidden; }); r.hidden = !n; }); } else if (/^[pr]-\d/.test(i)) leer(); });
hoja.addEventListener('focusin', e => { if (/^[pr]-\d/.test(e.target.id)) e.target.select(); });
$('#cerrar').onclick = () => { if (verEj && dondeVuelve === 'entrenar') { dondeVuelve = null; D.borrador.length ? verEntrenar() : verCatalogo(); } else if (verEj && MUSCULOS[dondeVuelve]) { const g = dondeVuelve; dondeVuelve = null; verMusculo(g); } else cerrar(); };
$('#raMover').onclick = () => C?.moverRA(); $('#raFin').onclick = () => C?.cerrarRA(); $('#raVoz').onclick = () => verEj && narrar(verEj, $('#raT')); $('#ra').addEventListener('beforexrselect', e => e.preventDefault());
$('#nav').onclick = e => { const v = e.target.closest('button')?.dataset.v; if (v === 'cuerpo') cerrar(true); if (v === 'entrenar') verEntrenar(); if (v === 'historial') verHistorial(); if (v === 'comida') N.verComida(); if (v === 'figura') N.verFigura(); };
$('#bBuscar').onclick = verLista; $('#bAjustes').onclick = verAjustes; $('#bNombres').onclick = () => ponerNombres(!verNombres);
$('#bIdioma').onclick = () => { const e = verEj, s = sel, v = vista, ll = hoja.classList.contains('llena'), ab = hoja.classList.contains('ve'); if (v === 'entrenar' && ab) leer(); cambiarIdioma(!en); if (!ab) return; if (e) verEjercicio(e); else if (s) verMusculo(s); else if (v === 'entrenar') verEntrenar(); else if (v === 'historial') verHistorial(); else if (v === 'comida' || v === 'figura') N.repintar(); else if (ll) cerrar(); };
$('#nombres').onclick = e => { const g = e.target.closest('button')?.dataset.g; if (g) verMusculo(g); };
$('#bPausa').onclick = () => pausa(!parado); $('#bLento').onclick = () => { lento = !lento; C?.velocidad(lento ? .5 : 1); $('#bLento').setAttribute('aria-pressed', lento); };
$('#bGirar').onclick = () => { atras ? C?.frente(1100) : C?.espalda(1100); };
$('#bEjemplo').onclick = () => { ejemplo = !ejemplo; pintarEstado(); };
$('#capas').onclick = e => { const b = e.target.closest('button'); if (!b || !C) return; const c = b.dataset.c; if (c === 's') { if (!C.separado) { C.separar(true); ponerNombres(true); atras ? C.espalda(1500) : C.frente(1500); } else { C.separar(false); atras ? C.espalda(1500) : C.frente(1500); } } else { if (C.separado) { C.separar(false); atras ? C.espalda(1500) : C.frente(1500); } C.capa(+c); } capasUI(); };
addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
setInterval(() => { if (!document.hidden && !verEj) pintarEstado(); }, 60000);
window.claude?.hot?.snapshot(() => ({v: vista}));

N = crearNutricion({$, D: () => D, guardar, t, es: () => !en, loc, abrir, aviso, marcar, limpiarVista, cerrar, segm, esc, quedarse, ancho, cuerpo: () => C, EN_CLAUDE, hc, eN, decir, callar});
guardar(); idioma(); pintarEstado(); pausa(false);
try {
  C = await crearCuerpo($('#lienzo'), {progreso: k => { $('#carga b').style.width = k * 100 + '%'; }, alTocar(g, h) { if (g) verMusculo(g, h); else if (sel) cerrar(); }});
  C.margen(margenBase()); C.frente(1); C.girar(!matchMedia('(prefers-reduced-motion: reduce)').matches); $('#carga').hidden = true; $('#lienzo').classList.add('listo'); pintarEstado(); window.C = C; window.ok = 1; { const h = decodeURIComponent(location.hash.slice(1)); if (EJERCICIOS[h]) verEjercicio(h, 'cuerpo'); }
} catch (e) { console.error(e); $('#cargaT').textContent = t('No se pudo cargar el cuerpo 3D. Revisa tu conexión y vuelve a abrir la app.', 'The 3D body could not load. Check your connection and open the app again.'); }
