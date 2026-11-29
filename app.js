// CHAOS — un solo cel que se pasan entre los 3 poderes. Todo corre aquí, sin internet.
const ROL = {
  pres: { n: "Presidente", corto: "Presidente", ic: "🧑‍💼", color: "#2f80c8", moneda: "Presupuesto", mic: "💵",
          d: "Presenta iniciativas, sanciona o veta y publica en el DOF." },
  dip:  { n: "Cámara de Diputados", corto: "Diputados", ic: "🙋", color: "#2e9e4f", moneda: "Diputados", mic: "👥",
          d: "Vota leyes. Los impuestos siempre empiezan aquí (Art. 72-H)." },
  sen:  { n: "Cámara de Senadores", corto: "Senadores", ic: "🏛️", color: "#f2a71b", moneda: "Senadores", mic: "🎩",
          d: "Vota leyes y tiene acciones exclusivas del Art. 76." },
};
const ORDEN_ROLES = ["pres", "dip", "sen"];
const DIAS = [5, 7, 10];
const FINALES = {
  ejemplar: { ic: "🏆", t: "Ciudad ejemplar", d: "La felicidad llegó al máximo. ¡Su Congreso es un ejemplo para el país!" },
  feliz:    { ic: "😄", t: "Ciudad feliz", d: "La gente está contenta, aunque no llegaron al máximo." },
  enpie:    { ic: "😐", t: "Ciudad en pie", d: "Aguantaron todos los días, pero la ciudad quedó con felicidad baja." },
  crisis:   { ic: "🔥", t: "CHAOS", d: "La felicidad se cayó demasiado y la ciudad entró en caos." },
};
const SECT = DATOS.sectores;
const CLAVE = "chaos_partida";

let est = cargar();          // estado de la partida (con est.ui para cosas de pantalla)
let diasElegidos = 7, borrador = {}, verMeta = false;

const $ = s => document.querySelector(s);
const h = (tag, props = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "style") e.style.cssText = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (k in e) e[k] = v; else e.setAttribute(k, v);
  }
  for (const x of hijos.flat()) if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(x));
  return e;
};

function cargar() { try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch { return null; } }
function guardar() { try { est ? localStorage.setItem(CLAVE, JSON.stringify(est)) : localStorage.removeItem(CLAVE); } catch {} }

function aviso(t) {
  const a = $("#aviso"); a.textContent = t; a.hidden = false;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => a.hidden = true, 2800);
}

function accion(rol, tipo, extra = {}) {
  const error = Motor.accion(est, rol, { tipo, ...extra });
  if (error) return aviso(error);
  borrador = {}; verMeta = false;
  guardar(); pintar(); window.scrollTo(0, 0);
}

const nombreDe = r => est.nombres[r] ? `${ROL[r].corto} (${est.nombres[r]})` : ROL[r].n;

// ---------- portada ----------
function portada() {
  const guardada = est && est.fase !== "fin" ? est : null;
  const campos = Object.fromEntries(ORDEN_ROLES.map(r => [r, h("input", { class: "campo", maxLength: 14,
    placeholder: `${ROL[r].ic} ${ROL[r].corto}: nombre (opcional)` })]));
  const chips = h("div", { class: "chips" }, DIAS.map(d => h("button", { class: "chip" + (d === diasElegidos ? " si" : ""),
    onclick: () => { diasElegidos = d; pintar(); } }, `${d} días`)));
  return [
    h("div", { class: "portada" },
      h("img", { class: "logo", src: "icono.svg", alt: "" }),
      h("h1", {}, "CHAOS"),
      h("p", {}, "El juego de crear leyes. Mantengan feliz a la ciudad antes de que llegue el caos."),
      h("div", { class: "fases-mini" },
        h("span", { style: "background:var(--f1)" }, "1 Iniciativa"),
        h("span", { style: "background:var(--f2);color:#1d2a33" }, "2 Discusión"),
        h("span", { style: "background:var(--f3)" }, "3 Eficacia"))),
    tarjetaInstalar(),
    guardada ? h("div", { class: "card" },
      h("h3", {}, "Partida guardada"), h("div", { class: "chico", style: "margin-bottom:8px" }, `Día ${guardada.dia} de ${guardada.dias}`),
      h("button", { class: "btn naranja", onclick: () => { est.ui.enMano = null; est.ui.enJuego = true; guardar(); pintar(); } }, "▶ Continuar partida")) : null,
    h("div", { class: "card" },
      h("h3", {}, "Nueva partida"),
      h("div", { class: "chico", style: "margin-bottom:8px" }, "3 jugadores, 1 cel: se lo pasan en cada turno. También se puede jugar solo."),
      ORDEN_ROLES.map(r => campos[r]),
      h("div", { class: "chico" }, "¿Cuántos días dura?"), chips,
      h("button", { class: "btn", onclick: () => {
        if (guardada && !confirm("Se borrará la partida guardada. ¿Empezar una nueva?")) return;
        const nombres = Object.fromEntries(ORDEN_ROLES.map(r => [r, campos[r].value.trim()]));
        est = Motor.nueva(diasElegidos, nombres);
        est.ui = { metasVistas: 0, enMano: null, enJuego: true };
        guardar(); pintar();
      } }, "🏛️ Empezar")),
    h("div", { class: "card" }, h("h3", {}, "¿Cómo se juega?"),
      h("p", { class: "chico" }, "Cada día llega un problema a la ciudad. Presenten una ley, voten en las dos cámaras y que el Presidente la publique. Cada poder gasta su propia moneda: entre más gasten, mejor sale la ley, pero se recarga poco cada día. ¡Cuiden cuánto gastan!")),
  ];
}

// ---------- pásale el cel ----------
function pasaCel(rol, texto, alSeguir) {
  const d = ROL[rol];
  return h("div", { class: "pasa" },
    h("div", { class: "pasa-cel" }, "📱"),
    h("div", { class: "chico" }, texto || "Pásale el cel a:"),
    h("div", { class: "ava grande", style: `background:${d.color}` }, d.ic),
    h("h1", {}, d.n),
    est.nombres[rol] ? h("h2", { style: "color:var(--suave)" }, est.nombres[rol]) : null,
    h("div", { class: "chico", style: "margin:6px 0 18px" }, d.d),
    h("button", { class: "btn", style: `background:${d.color};${rol === "sen" ? "color:#1d2a33" : ""}`, onclick: alSeguir },
      `Soy ${d.corto}, continuar`));
}

function verMetaInicial() {
  const r = ORDEN_ROLES[est.ui.metasVistas];
  if (!est.ui.mostrandoMeta) return pasaCel(r, "Antes de empezar, cada poder ve su meta secreta. Pásale el cel a:",
    () => { est.ui.mostrandoMeta = true; guardar(); pintar(); });
  return h("div", { class: "pasa" },
    h("div", { class: "pasa-cel" }, "🤫"),
    h("h1", {}, "Tu meta secreta"),
    h("div", { class: "card", style: "margin:14px 0;font-size:20px;font-weight:800" }, est.metas[r].texto),
    h("div", { class: "chico", style: "margin-bottom:16px" }, "Ayuda a que la ciudad esté feliz y, si puedes, cumple tu meta. No se la digas a los demás."),
    h("button", { class: "btn", onclick: () => {
      est.ui.mostrandoMeta = false; est.ui.metasVistas += 1; guardar(); pintar(); window.scrollTo(0, 0);
    } }, "Ya la vi"));
}

// ---------- piezas del juego ----------
function colorFeliz(v) { return v >= 70 ? "#2e9e4f" : v >= 40 ? "#f2a71b" : "#e2483d"; }
function caraFeliz(v) { return v >= 85 ? "🤩" : v >= 70 ? "😄" : v >= 50 ? "🙂" : v >= 35 ? "😟" : "😡"; }

function barraTop(e) {
  const g = Motor.general(e);
  return h("div", { class: "top" }, h("div", { class: "barra" },
    h("span", { class: "cara" }, caraFeliz(g)),
    h("div", { class: "feliz" },
      h("div", { class: "txt" }, h("span", {}, "Felicidad"), h("span", {}, `${g} / 100`)),
      h("div", { class: "medidor" }, h("i", { style: `width:${g}%;background:${colorFeliz(g)}` }),
        h("span", { class: "marca", style: "left:30%" }), h("span", { class: "marca", style: "left:70%" }), h("span", { class: "marca", style: "left:85%" }))),
    h("span", { class: "dia" }, `Día ${e.dia}/${e.dias}`)));
}

function ciudadSVG(g) {
  const cielo = g >= 70 ? "#9fd8ff" : g >= 40 ? "#cfe3ee" : "#9aa5ad";
  const sol = g >= 40 ? `<circle cx="300" cy="34" r="18" fill="#ffd23f" stroke="#1d2a33" stroke-width="3"/>` :
    `<g fill="#e9eef1" stroke="#1d2a33" stroke-width="3"><ellipse cx="290" cy="34" rx="34" ry="14"/><ellipse cx="270" cy="28" rx="18" ry="12"/></g>`;
  const edificios = [[14, 50, 52, "#f2a71b"], [70, 34, 68, "#2f80c8"], [108, 46, 40, "#e2483d"],
    [222, 34, 46, "#2e9e4f"], [260, 40, 60, "#9f2241"], [304, 40, 38, "#f2a71b"]];
  const ventanas = (x, w, y) => { let s = ""; for (let yy = y + 8; yy < 94; yy += 14) for (let xx = x + 7; xx < x + w - 8; xx += 13)
    s += `<rect x="${xx}" y="${yy}" width="7" height="7" rx="1" fill="${g >= 40 ? "#fff3b0" : "#5d6870"}" stroke="#1d2a33" stroke-width="1.5"/>`; return s; };
  let svg = `<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="120" fill="${cielo}"/>${sol}`;
  svg += `<g stroke="#1d2a33" stroke-width="3"><path d="M150 52 L180 36 L210 52 Z" fill="#fff"/><rect x="146" y="52" width="68" height="48" fill="#fff"/>
    <rect x="156" y="60" width="8" height="34" fill="#e9e3d3"/><rect x="176" y="60" width="8" height="34" fill="#e9e3d3"/><rect x="196" y="60" width="8" height="34" fill="#e9e3d3"/></g>
    <rect x="178" y="22" width="3" height="16" fill="#1d2a33"/><rect x="181" y="22" width="14" height="9" fill="#006847" stroke="#1d2a33" stroke-width="1.5"/>`;
  for (const [x, w, alto, c] of edificios) {
    const y = 100 - alto;
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${alto}" rx="3" fill="${c}" stroke="#1d2a33" stroke-width="3"/>${ventanas(x, w, y)}`;
  }
  if (g < CRISIS + 10) svg += `<text x="40" y="30" font-size="22">🔥</text><text x="120" y="22" font-size="18">📢</text>`;
  svg += `<rect y="100" width="360" height="20" fill="#7cc36b" stroke="#1d2a33" stroke-width="3"/></svg>`;
  return svg;
}

function ciudad(e) {
  const golpe = e.problema && e.problema.sector;
  return h("div", { class: "card ciudad" },
    h("div", { html: ciudadSVG(Motor.general(e)) }),
    h("div", { class: "sectores" }, Object.entries(SECT).map(([k, s]) => {
      const v = e.sectores[k];
      const cambio = e.resultado && e.resultado.cambios && e.resultado.cambios[k];
      return h("div", { class: "sector" + (k === golpe && !["resultado", "fin"].includes(e.fase) ? " golpe" : "") },
        h("div", { class: "ic" }, s.icono), h("div", { class: "n" }, s.nombre),
        h("div", { class: "medidor" }, h("i", { style: `width:${v}%;background:${colorFeliz(v)}` })),
        h("div", { class: "v" }, v, cambio ? h("span", { style: `color:${cambio > 0 ? "#1f7a45" : "#e2483d"}` }, ` ${cambio > 0 ? "+" : ""}${cambio}`) : null));
    })));
}

function monedas(e, activo) {
  return h("div", { class: "monedas", style: "margin-bottom:14px" }, ORDEN_ROLES.map(r => { const d = ROL[r];
    return h("div", { class: "moneda" + (r === activo ? " mia" : "") },
      h("div", { class: "ic" }, d.mic), h("div", { class: "cant" }, e.monedas[r]),
      h("div", { class: "n" }, `${d.moneda} / ${MAXIMO[r]}`)); }));
}

function fases(e) {
  const f = e.fase, t = e.tramite || {};
  const actual = f === "iniciativa" ? 1 : ["origen", "revisora", "ratificar", "exclusiva"].includes(f) ? 2 : 3;
  let pasos;
  if (e.ley && e.ley.origen === "senado76") pasos = [["iniciativa", "Iniciativa"], ["exclusiva", "Senado (Art. 76)"], ["resultado", "Aprobada"]];
  else pasos = [["iniciativa", "Iniciativa"], ["origen", t.origen ? `Origen: ${ROL[t.origen].corto}` : "Cámara de origen"],
    ["revisora", t.revisora ? `Revisora: ${ROL[t.revisora].corto}` : "Cámara revisora"], ["sancion", "Sanción"], ["resultado", "DOF"]];
  const orden = ["iniciativa", "origen", "revisora", "ratificar", "exclusiva", "sancion", "veto", "resultado"];
  const pos = x => orden.indexOf(x === "ratificar" ? "revisora" : x === "veto" ? "sancion" : x);
  return [
    h("div", { class: "fases" },
      h("div", { class: "fase f1" + (actual === 1 ? " on" : "") }, h("b", {}, "Fase 1"), "Iniciativa"),
      h("div", { class: "fase f2" + (actual === 2 ? " on" : "") }, h("b", {}, "Fase 2"), "Discusión"),
      h("div", { class: "fase f3" + (actual === 3 ? " on" : "") }, h("b", {}, "Fase 3"), "Eficacia")),
    h("div", { class: "pasos" }, pasos.map(([k, n]) =>
      h("span", { class: "paso" + (pos(k) < pos(f) ? " hecho" : pos(k) === pos(f) ? " ahora" : "") }, n))),
  ];
}

function efectos(ef) {
  return h("div", { class: "efectos" }, Object.entries(ef).map(([k, v]) =>
    h("span", { class: "efecto " + (v > 0 ? "mas" : "menos") }, `${SECT[k].icono} ${v > 0 ? "+" : ""}${v}`)));
}

function problema(e) {
  const p = e.problema;
  return h("div", { class: "card" }, h("div", { class: "problema" },
    h("div", { class: "ic" }, p.icono),
    h("div", {}, h("span", { class: "etiqueta", style: "background:#ffe1dc;color:#1d2a33" }, `Problemática · ${SECT[p.sector].nombre} −${p.golpe}`),
      h("h2", { style: "margin-top:4px" }, p.titulo), h("div", { class: "chico" }, p.texto))));
}

function nivel(n, min) { const r = min ? n / min : 1; return r >= 1.5 ? 3 : r >= 1.25 ? 2 : 1; }
function selectorVotos(clave, min, max) {
  if (borrador[clave] == null) borrador[clave] = Math.min(max, min);
  const num = h("div", { class: "num" }, borrador[clave]);
  const cal = h("div", { class: "calidad" });
  const pintarCal = () => {
    const nv = nivel(borrador[clave], min);
    cal.replaceChildren(...[["Básica", 1], ["Buena", 2], ["Excelente", 3]].map(([t, i]) =>
      h("span", { class: (i === nv ? "on " : "") + "b" + i }, t)));
  };
  pintarCal();
  const rango = h("input", { type: "range", min, max, value: borrador[clave], oninput: () => {
    borrador[clave] = Number(rango.value); num.textContent = rango.value; pintarCal();
  } });
  return [h("div", { class: "votos" }, h("span", { class: "chico" }, `mín ${min}`), rango, num), cal,
    h("div", { class: "chico", style: "margin:-6px 0 10px" }, `Básica = el mínimo · Buena = ${Math.ceil(min * 1.25)}+ · Excelente = ${Math.ceil(min * 1.5)}+. Entre más pongas, más felicidad da la ley, pero te queda menos para mañana.`)];
}

function leyActual(e) {
  const l = e.ley;
  return h("div", { class: "ley" + (l.origen === "senado76" ? " exclusiva" : "") },
    h("h3", {}, "📜 " + l.nombre), h("p", {}, l.descripcion), efectos(l.efecto),
    e.tramite && e.tramite.modificada ? h("div", { class: "chico" }, "✏️ Modificada por la revisora: +25 % de efecto.") : null);
}

function quien(rol, texto) {
  return h("div", { class: "quien-juega", style: `background:${ROL[rol].color};${rol === "sen" ? "color:#1d2a33" : ""}` },
    `${ROL[rol].ic} ${texto || "Juega"}: ${nombreDe(rol)}`);
}

function panelIniciativa(e) {
  return h("div", { class: "card turno mio" },
    h("div", { class: "quien-juega", style: "background:var(--f1)" }, "👥 Todos juntos"),
    h("h2", {}, "Fase 1 · ¿Qué ley presentan?"),
    h("div", { class: "chico" }, "Platíquenlo en equipo. Solo ciertos poderes pueden presentar cada ley (Art. 71), y presentarla cuesta un poco de su moneda."),
    e.problema.leyes.map((l, i) => {
      const excl = l.origen === "senado76";
      return h("div", { class: "ley" + (excl ? " exclusiva" : "") },
        h("h3", {}, l.nombre),
        excl ? h("span", { class: "etiqueta", style: "background:var(--f3);color:#fff" }, "Solo Senado · Art. 76") :
          l.origen === "diputados" ? h("span", { class: "etiqueta", style: "background:var(--f1);color:#fff" }, "Empieza en Diputados · Art. 72-H") : null,
        h("p", {}, l.descripcion), efectos(l.efecto),
        h("div", { class: "costos" }, "Mínimo para aprobar: " + Object.entries(l.costo).filter(([, v]) => v > 0)
          .map(([r, v]) => `${ROL[r].mic} ${v}`).join(" · ")),
        h("div", { class: "presentar" }, l.presentan.map(r => {
          const alcanza = e.monedas[r] >= CUOTA_INICIATIVA[r];
          return h("button", { class: "btn mini", style: `background:${ROL[r].color};${r === "sen" ? "color:#1d2a33" : ""}`, disabled: !alcanza,
            onclick: () => accion(r, "presentar", { ley: i }) }, `${ROL[r].ic} La presenta ${ROL[r].corto} (${ROL[r].mic}${CUOTA_INICIATIVA[r]})`);
        })));
    }),
    h("button", { class: "btn blanco", style: "margin-top:12px", onclick: () => {
      if (confirm("¿Dejar pasar el día sin ley? El sector bajará más.")) accion(null, "dejar");
    } }, "Dejar pasar el día"));
}

function panelVotacion(e, cam) {
  const f = e.fase;
  const titulo = { origen: "Votación en la cámara de origen", revisora: "Votación en la cámara revisora",
    ratificar: "La revisora la modificó", exclusiva: "Facultad exclusiva del Senado (Art. 76)" }[f];
  const min = f === "ratificar" ? Math.ceil(Motor.minimo(e, cam) / 2) : Motor.minimo(e, cam);
  const tengo = e.monedas[cam];
  const cuerpo = [quien(cam), h("h2", {}, `Fase 2 · ${titulo}`), leyActual(e)];
  if (tengo < min) cuerpo.push(h("p", {}, `Necesitas ${min} ${ROL[cam].moneda.toLowerCase()} y solo tienes ${tengo}.`),
    h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "Rechazar la ley"));
  else {
    const clave = f + cam;
    cuerpo.push(h("div", { class: "chico" }, f === "ratificar" ? "¿Aceptas los cambios? Solo se discute lo modificado (mínimo la mitad)." :
      `¿Cuántos ${ROL[cam].moneda.toLowerCase()} votan a favor? Se gastan.`),
      ...selectorVotos(clave, min, tengo),
      h("div", { class: "botones" },
        h("button", { class: "btn", onclick: () => accion(cam, "votar", { cantidad: borrador[clave] }) }, "✅ Aprobar"),
        f === "revisora" ? h("button", { class: "btn naranja", onclick: () => accion(cam, "modificar") },
          `✏️ Modificarla (cuesta ${min}; regresa a origen, +25 % efecto)`) : null,
        h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "❌ Rechazar")));
  }
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelSancion(e) {
  const min = Motor.minimo(e, "pres"), tengo = e.monedas.pres;
  const cuerpo = [quien("pres"), h("h2", {}, "Fase 3 · Sanción del Presidente"), leyActual(e),
    h("div", { class: "chico" }, "Si la sancionas, se promulga y se publica en el DOF. Si la vetas, regresa con observaciones y las dos cámaras necesitan 2/3 para superar el veto.")];
  if (tengo >= min) cuerpo.push(...selectorVotos("sancion", min, tengo),
    h("button", { class: "btn azul", onclick: () => accion("pres", "sancionar", { cantidad: borrador.sancion }) }, "🖋️ Sancionar y publicar en el DOF"));
  else cuerpo.push(h("p", {}, `Necesitas ${min} de presupuesto y tienes ${tengo}. Solo puedes vetar.`));
  cuerpo.push(h("button", { class: "btn rojo", style: "margin-top:8px", onclick: () => accion("pres", "vetar") }, "✋ Vetar"));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelVeto(e, r) {
  const min = Motor.minimo(e, r, true), tengo = e.monedas[r];
  const cuerpo = [quien(r), h("h2", {}, "Fase 3 · El Presidente vetó la ley"), leyActual(e),
    h("div", { class: "chico" }, "Para superar el veto, las DOS cámaras deben votar con 2/3 (más caro). Si una lo acepta, la ley muere.")];
  if (tengo >= min) cuerpo.push(...selectorVotos("veto" + r, min, tengo),
    h("button", { class: "btn naranja", onclick: () => accion(r, "superar", { cantidad: borrador["veto" + r] }) }, "💪 Superar el veto"));
  else cuerpo.push(h("p", {}, `Necesitas ${min} y tienes ${tengo}.`));
  cuerpo.push(h("button", { class: "btn blanco", style: "margin-top:8px", onclick: () => accion(r, "aceptar_veto") }, "Aceptar el veto"));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelResultado(e) {
  const r = e.resultado, ultimo = e.dia >= e.dias;
  return h("div", { class: "card centro" },
    h("div", { class: "quien-juega", style: "background:var(--f1)" }, "👥 Todos juntos"),
    h("div", { class: "sello " + (r.ok ? "ok" : "no") }, r.ok ? (e.ley.origen === "senado76" ? "APROBADA" : "PUBLICADA · DOF") : "NO APROBADA"),
    h("h2", {}, r.ley || "Sin ley"),
    r.ok ? h("p", {}, "Calidad: ", h("b", {}, r.calidad), ` · gastaron ${Math.round(r.razon * 100)} % del mínimo`) : h("p", {}, "Motivo: " + r.motivo),
    efectos(r.cambios),
    h("button", { class: "btn", style: "margin-top:10px", onclick: () => accion(null, "siguiente") },
      ultimo ? "🏁 Ver el final" : "☀️ Siguiente día (se recargan monedas)"));
}

function metaSecreta(rol) {
  if (!rol) return null;
  return h("div", { class: "card secreto", onclick: () => { verMeta = !verMeta; pintar(); } },
    h("div", { class: "fila", style: "align-items:center" },
      h("div", { style: "flex:none;font-size:26px" }, "🤫"),
      h("div", {}, h("div", { class: "tapa" }, `Meta secreta de ${ROL[rol].corto}`),
        h("div", { class: "chico" }, verMeta ? est.metas[rol].texto : "Toca para recordarla."))));
}

function bitacora(e) {
  return h("details", { class: "card bitacora" }, h("summary", {}, "📰 Bitácora"),
    e.bitacora.slice().reverse().map(b => h("p", {}, b.texto)),
    h("button", { class: "btn blanco", style: "margin-top:8px", onclick: () => { est.ui.enJuego = false; guardar(); pintar(); } }, "🏠 Ir al menú (se guarda)"));
}

function juego(e) {
  const t = Motor.turno(e);
  if (t && e.ui.enMano !== t) return pasaCel(t, null, () => { e.ui.enMano = t; guardar(); pintar(); window.scrollTo(0, 0); });
  if (!t) e.ui.enMano = null;
  let panel;
  if (e.fase === "iniciativa") panel = panelIniciativa(e);
  else if (["origen", "revisora", "ratificar", "exclusiva"].includes(e.fase)) panel = panelVotacion(e, t);
  else if (e.fase === "sancion") panel = panelSancion(e);
  else if (e.fase === "veto") panel = panelVeto(e, t);
  else if (e.fase === "resultado") panel = panelResultado(e);
  return [barraTop(e), t ? null : ciudad(e), monedas(e, t), fases(e), e.fase !== "resultado" ? problema(e) : null,
    panel, metaSecreta(t), t ? ciudad(e) : null, bitacora(e)];
}

function finalPartida(e) {
  const f = e.final, d = FINALES[f.tipo];
  return [
    h("div", { class: "card final" + (f.tipo === "crisis" ? " caos" : "") },
      h("div", { class: "grande" }, d.ic), h("h1", {}, d.t), h("p", {}, d.d),
      h("p", {}, h("b", {}, `Felicidad final: ${f.felicidad} / 100`))),
    ciudad(e),
    h("div", { class: "card" }, h("h2", {}, "Metas secretas"),
      ORDEN_ROLES.map(r => { const m = f.metas[r]; return h("div", { class: "meta" },
        h("span", { style: "font-size:24px" }, m.ok ? "✅" : "❌"),
        h("div", {}, h("b", {}, nombreDe(r)), h("div", { class: "chico" }, m.texto))); })),
    h("div", { class: "card" }, h("h2", {}, "Leyes de la partida"),
      e.historial.map(x => h("p", { style: "margin:6px 0" }, `Día ${x.dia}: ${x.ok ? "✅" : "❌"} ${x.ley || "Sin ley"}`,
        x.calidad ? h("span", { class: "chico" }, ` · ${x.calidad}`) : null, h("div", { class: "chico" }, x.problema)))),
    h("button", { class: "btn", onclick: () => { est = null; guardar(); pintar(); window.scrollTo(0, 0); } }, "🏠 Nueva partida"),
  ];
}

function pintar() {
  let vista;
  if (!est || !est.ui || !est.ui.enJuego) vista = portada();
  else if (est.fase === "fin") vista = finalPartida(est);
  else if (est.ui.metasVistas < ORDEN_ROLES.length) vista = verMetaInicial();
  else vista = juego(est);
  $("#app").replaceChildren(...[vista].flat(3).filter(Boolean));
}

// ---------- instalar como app ----------
let avisoInstalar = null;   // el evento que Chrome da cuando se puede instalar
const yaInstalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const esIPhone = /iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener("beforeinstallprompt", ev => { ev.preventDefault(); avisoInstalar = ev; if (!est || !est.ui || !est.ui.enJuego) pintar(); });
addEventListener("appinstalled", () => { avisoInstalar = null; aviso("¡Listo! CHAOS ya está en tus apps."); pintar(); });

let verPasos = false;
function tarjetaInstalar() {
  if (yaInstalada() || location.protocol === "file:") return null;
  const pasos = esIPhone
    ? ["Toca Compartir (el cuadrito con flecha, abajo).", "Toca \"Agregar a pantalla de inicio\".", "Abre CHAOS desde su ícono."]
    : ["Toca los tres puntos ⋮ (arriba a la derecha).", "Toca \"Instalar y crear acceso directo\" (o \"Instalar app\").", "Elige \"Instalar\" y abre CHAOS desde su ícono."];
  return [
    h("button", { class: "btn azul", style: "margin-bottom:14px", onclick: async () => {
      if (avisoInstalar) {                       // Chrome dio permiso: abre su ventana de instalar
        avisoInstalar.prompt();
        const r = await avisoInstalar.userChoice;
        if (r.outcome === "accepted") avisoInstalar = null;
      } else verPasos = !verPasos;              // si no, muestra los pasos
      pintar();
    } }, "📲 Instalar app"),
    verPasos ? h("div", { class: "card instalar" }, h("h3", {}, "Así se instala:"),
      h("ol", { style: "margin:6px 0 0;padding-left:22px" }, pasos.map(p => h("li", {}, p))),
      h("div", { class: "chico", style: "margin-top:6px" }, "Queda con su ícono, se abre en pantalla completa y funciona sin internet.")) : null,
  ];
}

pintar();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
