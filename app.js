// CHAOS — un solo cel que se pasan entre los 3 roles. Todo corre aquí, sin internet.
const ROL = {
  pres: { n: "Presidente", ic: "🧑‍💼", color: "#2f80c8", tinta: "#fff", moneda: "Dinero", mic: "💵",
          trabajo: ["Propone leyes.", "Firma las leyes para que se publiquen… o pone veto y las regresa."] },
  dip:  { n: "Diputados", ic: "🙋", color: "#2e9e4f", tinta: "#fff", moneda: "Diputados", mic: "👥",
          trabajo: ["Propone leyes.", "Vota las leyes. Las de impuestos siempre empiezan aquí."] },
  sen:  { n: "Senadores", ic: "🏛️", color: "#f2a71b", tinta: "#1d2a33", moneda: "Senadores", mic: "🎩",
          trabajo: ["Propone leyes.", "Vota las leyes. Algunas solo las puede aprobar el Senado (tratos con otros países y emergencias)."] },
};
const ORDEN_ROLES = ["pres", "dip", "sen"];
const DIAS = [5, 10, 15, 20, 25, 30];
const FINALES = {
  ejemplar: { ic: "🏆", t: "Ciudad ejemplar", d: "¡La ciudad está feliz al máximo! Hicieron un gran equipo." },
  feliz:    { ic: "😄", t: "Ciudad feliz", d: "La gente está contenta, aunque no llegaron al máximo." },
  enpie:    { ic: "😐", t: "Ciudad en pie", d: "Aguantaron todos los días, pero la gente no está muy feliz." },
  crisis:   { ic: "🔥", t: "CHAOS", d: "La felicidad bajó demasiado y la ciudad se volvió un caos." },
};
const QUE_HACE = { proponer: "proponer una ley", camara1: "votar la ley", camara2: "votar la ley", cambios: "aceptar o no los cambios",
  senado: "votar la ley (solo el Senado)", firma: "firmar la ley o poner veto", veto: "decidir si le ganan al veto" };
const SECT = DATOS.sectores;
const CLAVE = "chaos_partida";

let est = cargar();          // la partida guardada (est.ui guarda cosas de pantalla)
let diasElegidos = 10, borrador = {};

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

function cargar() {
  try { const e = JSON.parse(localStorage.getItem(CLAVE)); return e && e.proponente !== undefined ? e : null; } catch { return null; }
}
function guardar() { try { est ? localStorage.setItem(CLAVE, JSON.stringify(est)) : localStorage.removeItem(CLAVE); } catch {} }

function aviso(t) {
  const a = $("#aviso"); a.textContent = t; a.hidden = false;
  clearTimeout(aviso.t); aviso.t = setTimeout(() => a.hidden = true, 2800);
}

function accion(rol, tipo, extra = {}) {
  const error = Motor.accion(est, rol, { tipo, ...extra });
  if (error) return aviso(error);
  borrador = {};
  guardar(); pintar(); window.scrollTo(0, 0);
}

const nombreDe = r => est.nombres[r] ? `${ROL[r].n} (${est.nombres[r]})` : ROL[r].n;
const estiloRol = r => `background:${ROL[r].color};color:${ROL[r].tinta}`;

// ---------- portada ----------
function portada() {
  const guardada = est && est.fase !== "fin" && !est.tutorial ? est : null;
  const campos = Object.fromEntries(ORDEN_ROLES.map(r => [r, h("input", { class: "campo", maxLength: 14,
    placeholder: `${ROL[r].ic} ${ROL[r].n}: nombre (opcional)` })]));
  const chips = h("div", { class: "chips" }, DIAS.map(d => h("button", { class: "chip" + (d === diasElegidos ? " si" : ""),
    onclick: () => { diasElegidos = d; pintar(); } }, `${d} días`)));
  return [
    h("div", { class: "portada" },
      h("img", { class: "logo", src: "icono.svg", alt: "" }),
      h("h1", {}, "CHAOS"),
      h("p", {}, "Hagan leyes para que la ciudad sea feliz… antes de que llegue el caos.")),
    tarjetaInstalar(),
    h("div", { class: "card tutorial-card" },
      h("h3", {}, "🎓 ¿Primera vez?"),
      h("div", { class: "chico", style: "margin-bottom:8px" }, "Juega un día de prueba. El juego te dice qué hacer paso por paso (3 minutos)."),
      h("button", { class: "btn naranja", onclick: () => {
        if (guardada && !confirm("Se va a borrar la partida guardada. ¿Hacer el tutorial?")) return;
        Tutorial.empezar();
      } }, "🎓 Tutorial")),
    guardada ? h("div", { class: "card" },
      h("h3", {}, "Partida guardada"), h("div", { class: "chico", style: "margin-bottom:8px" }, `Día ${guardada.dia} de ${guardada.dias}`),
      h("button", { class: "btn naranja", onclick: () => { est.ui.enMano = null; est.ui.enJuego = true; guardar(); pintar(); } }, "▶ Seguir jugando")) : null,
    h("div", { class: "card" },
      h("h3", {}, "Nueva partida"),
      h("div", { class: "chico", style: "margin-bottom:8px" }, "3 jugadores y 1 cel: se lo pasan en cada turno."),
      ORDEN_ROLES.map(r => campos[r]),
      h("div", { class: "chico" }, "¿Cuántos días dura?"), chips,
      h("button", { class: "btn", onclick: () => {
        if (guardada && !confirm("Se va a borrar la partida guardada. ¿Empezar otra?")) return;
        const nombres = Object.fromEntries(ORDEN_ROLES.map(r => [r, campos[r].value.trim()]));
        est = Motor.nueva(diasElegidos, nombres);
        est.ui = { vioRoles: false, enMano: null, enJuego: true };
        guardar(); pintar(); window.scrollTo(0, 0);
      } }, "🏛️ Empezar")),
  ];
}

// ---------- ¿quién es quién? ----------
function quienEsQuien() {
  return [
    h("h1", { class: "titulo-seccion" }, "¿Quién es quién?"),
    ORDEN_ROLES.map(r => { const d = ROL[r]; return h("div", { class: "rol-card", style: `border-color:${d.color}` },
      h("div", { class: "rol-cab", style: estiloRol(r) },
        h("span", { class: "rol-ic" }, d.ic), h("div", {}, h("h2", {}, d.n), est.nombres[r] ? h("div", { class: "chico-b" }, est.nombres[r]) : null)),
      h("ul", { class: "trabajo" }, d.trabajo.map(t => h("li", {}, t))),
      h("div", { class: "gasta" }, `Gasta: ${d.mic} ${d.moneda}`)); }),
    h("div", { class: "card" }, h("h2", { style: "margin-bottom:8px" }, "Así va cada día"),
      h("div", { class: "pasos-dia" },
        [["🚨", "Llega un problema a la ciudad."],
         ["💡", "Alguien propone una ley. Cada día le toca a otro: Presidente → Diputados → Senadores."],
         ["🗳️", "Las cámaras votan la ley."],
         ["✍️", "El Presidente la firma y se publica. ¡La ciudad se pone más feliz!"]]
          .map(([i, t], n) => h("div", { class: "paso-dia" }, h("span", { class: "num-paso" }, n + 1), h("span", { class: "ic-paso" }, i), h("span", {}, t))))),
    h("div", { class: "card consejo" }, "💡 Entre más gasten en una ley, mejor sale. Pero solo se recarga un poco cada día. ¡Cuídenlo!"),
    h("button", { class: "btn", onclick: () => { est.ui.vioRoles = true; guardar(); pintar(); window.scrollTo(0, 0); } },
      est.dia > 1 || est.fase !== "proponer" ? "Volver al juego" : "¡A jugar!"),
  ];
}

// ---------- pásale el cel ----------
function pasaCel(rol) {
  const d = ROL[rol];
  return h("div", { class: "pasa" },
    h("div", { class: "pasa-cel" }, "📱"),
    h("div", { class: "chico" }, "Pásale el cel a:"),
    h("div", { class: "ava grande", style: `background:${d.color}` }, d.ic),
    h("h1", {}, d.n),
    est.nombres[rol] ? h("h2", { style: "color:var(--suave)" }, est.nombres[rol]) : null,
    h("div", { class: "te-toca" }, `Te toca: ${QUE_HACE[est.fase]}`),
    h("button", { class: "btn", style: estiloRol(rol), onclick: () => { est.ui.enMano = rol; guardar(); pintar(); window.scrollTo(0, 0); } },
      `Soy ${d.n}, ¡vamos!`));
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
  const golpe = e.problema ? Object.keys(e.problema.danos || { [e.problema.sector]: 1 }) : [];
  return h("div", { class: "card ciudad" },
    h("div", { html: ciudadSVG(Motor.general(e)) }),
    h("div", { class: "sectores" }, Object.entries(SECT).map(([k, s]) => {
      const v = e.sectores[k];
      const cambio = e.resultado && e.resultado.cambios && e.resultado.cambios[k];
      return h("div", { class: "sector" + (golpe.includes(k) && !["resultado", "fin"].includes(e.fase) ? " golpe" : "") },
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
  const actual = f === "proponer" ? 1 : ["camara1", "camara2", "cambios", "senado"].includes(f) ? 2 : 3;
  let pasos;
  if (e.ley && e.ley.tipo === "senado") pasos = [["proponer", "Propuesta"], ["senado", "Vota el Senado"], ["resultado", "Aprobada"]];
  else pasos = [["proponer", "Propuesta"], ["camara1", t.primera ? `Vota ${ROL[t.primera].n}` : "1ª cámara"],
    ["camara2", t.segunda ? `Vota ${ROL[t.segunda].n}` : "2ª cámara"], ["firma", "Firma"], ["resultado", "Publicada"]];
  const orden = ["proponer", "camara1", "camara2", "cambios", "senado", "firma", "veto", "resultado"];
  const pos = x => orden.indexOf(x === "cambios" ? "camara2" : x === "veto" ? "firma" : x);
  return [
    h("div", { class: "fases" },
      h("div", { class: "fase f1" + (actual === 1 ? " on" : "") }, h("b", {}, "1"), "Proponer"),
      h("div", { class: "fase f2" + (actual === 2 ? " on" : "") }, h("b", {}, "2"), "Votar"),
      h("div", { class: "fase f3" + (actual === 3 ? " on" : "") }, h("b", {}, "3"), "Firmar")),
    h("div", { class: "pasos" }, pasos.map(([k, n]) =>
      h("span", { class: "paso" + (pos(k) < pos(f) ? " hecho" : pos(k) === pos(f) ? " ahora" : "") }, n))),
  ];
}

function efectos(ef) {
  return h("div", { class: "efectos" }, Object.entries(ef).map(([k, v]) =>
    h("span", { class: "efecto " + (v > 0 ? "mas" : "menos") }, `${SECT[k].icono} ${v > 0 ? "+" : ""}${v}`)));
}

function etiquetaNivel(nivel, desastre) {
  if (desastre) {
    const d = DATOS.destruccion[nivel];
    return h("span", { class: "nivel", style: `background:${d.color}` }, `${"💥".repeat(nivel)} Destrucción ${nivel} · ${d.nombre}`);
  }
  const n = DATOS.niveles[nivel];
  return h("span", { class: "nivel", style: `background:${n.color};${nivel == 2 ? "color:#1d2a33" : ""}` },
    `${"⚠️".repeat(nivel)} Nivel ${nivel} · ${n.nombre}`);
}
const nombreNivel = (nivel, desastre) => desastre ? DATOS.destruccion[nivel].nombre : DATOS.niveles[nivel].nombre;

function problema(e) {
  const p = e.problema;
  const danos = p.danos || { [p.sector]: p.golpe };
  return h("div", { class: "card problema-card" + (p.nivel == 3 ? " grave" : "") + (p.desastre ? " desastre" : "") }, h("div", { class: "problema" },
    h("div", { class: "ic" }, p.icono),
    h("div", {}, p.desastre ? h("div", { class: "aviso-desastre" }, "🌪️ ¡Desastre natural!") : null,
      etiquetaNivel(p.nivel, p.desastre),
      h("h2", { style: "margin-top:4px" }, p.titulo), h("div", { class: "chico" }, p.texto),
      h("div", { class: "golpe-txt" }, Object.entries(danos).map(([k, v]) => h("span", { class: "dano" }, `${SECT[k].icono} ${SECT[k].nombre} −${v}`))))));
}

function nivelCalidad(n, min) { const r = min ? n / min : 1; return r >= 1.5 ? 3 : r >= 1.25 ? 2 : 1; }
function selectorVotos(clave, min, max) {
  if (borrador[clave] == null) borrador[clave] = Math.min(max, min);
  const num = h("div", { class: "num" }, borrador[clave]);
  const cal = h("div", { class: "calidad" });
  const pintarCal = () => {
    const nv = nivelCalidad(borrador[clave], min);
    cal.replaceChildren(...[["Básica", 1, min], ["Buena", 2, Math.ceil(min * 1.25)], ["Excelente", 3, Math.ceil(min * 1.5)]].map(([t, i, desde]) =>
      h("span", { class: (i === nv ? "on " : "") + "b" + i }, t, h("small", {}, desde <= max ? ` ${desde}+` : " ✖"))));
  };
  pintarCal();
  const rango = h("input", { type: "range", min, max, value: borrador[clave], oninput: () => {
    borrador[clave] = Number(rango.value); num.textContent = rango.value; pintarCal();
  } });
  return [h("div", { class: "votos" }, h("span", { class: "chico" }, `mín ${min}`), rango, num), cal,
    h("div", { class: "chico", style: "margin:-6px 0 10px" }, "Más votos = mejor ley. Pero te quedan menos para mañana.")];
}

function leyActual(e) {
  const l = e.ley;
  return h("div", { class: "ley" + (l.tipo === "senado" ? " exclusiva" : "") },
    h("h3", {}, "📜 " + l.nombre), h("p", {}, l.texto), efectos(l.efecto),
    e.tramite && e.tramite.modificada ? h("div", { class: "chico" }, "✏️ Tiene cambios: funciona 25 % mejor.") : null);
}

function cabeza(rol, titulo) {
  return [h("div", { class: "quien-juega", style: estiloRol(rol) }, `${ROL[rol].ic} ${nombreDe(rol)}`), h("h2", {}, titulo)];
}

function etiquetaTipo(l) {
  if (l.tipo === "senado") return h("span", { class: "etiqueta", style: "background:var(--f3);color:#fff" }, "Solo el Senado · Art. 76");
  if (l.tipo === "diputados") return h("span", { class: "etiqueta", style: "background:var(--f1);color:#fff" }, "Impuesto: empieza en Diputados · Art. 72");
  return null;
}

function panelProponer(e) {
  const r = e.proponente;
  return h("div", { class: "card turno mio" },
    cabeza(r, "Te toca proponer una ley"),
    h("div", { class: "chico" }, `Escójanla entre todos. Proponerla cuesta ${ROL[r].mic} ${CUOTA_PROPONER[r]}.`),
    e.problema.leyes.map((l, i) => {
      const puede = l.propone.includes(r);
      return h("div", { class: "ley" + (l.tipo === "senado" ? " exclusiva" : "") + (puede ? "" : " bloqueada") },
        h("h3", {}, l.nombre), etiquetaTipo(l), h("p", {}, l.texto), efectos(l.efecto),
        h("div", { class: "costos" }, "Para que pase: " + Object.entries(l.costo).filter(([, v]) => v > 0).map(([k, v]) => `${ROL[k].mic} ${v}`).join("  ")),
        puede
          ? h("button", { class: "btn mini", style: estiloRol(r), disabled: e.monedas[r] < CUOTA_PROPONER[r],
              onclick: () => accion(r, "proponer", { ley: i }) }, "💡 Proponer esta")
          : h("div", {}, h("div", { class: "chico" }, `Solo la puede proponer: ${l.propone.map(k => ROL[k].n).join(" o ")}`),
              h("button", { class: "btn mini blanco", style: "margin-top:4px", onclick: () => accion(r, "ceder", { a: l.propone[0] }) },
                `📱 Pasarle el cel a ${ROL[l.propone[0]].n} para que la proponga`)));
    }),
    h("button", { class: "btn blanco", style: "margin-top:12px", onclick: () => {
      if (confirm("¿No proponer nada hoy? El problema va a empeorar.")) accion(r, "dejar");
    } }, "No proponer nada hoy"));
}

function panelVotacion(e, cam) {
  const f = e.fase;
  const titulo = { camara1: "Te toca votar (1ª cámara)", camara2: "Te toca votar (2ª cámara)",
    cambios: "La otra cámara le hizo cambios", senado: "Te toca votar: solo el Senado decide" }[f];
  const min = f === "cambios" ? Math.ceil(Motor.minimo(e, cam) / 2) : Motor.minimo(e, cam);
  const tengo = e.monedas[cam];
  const cuerpo = [...cabeza(cam, titulo), leyActual(e)];
  if (tengo < min) cuerpo.push(h("p", {}, `Necesitas ${min} ${ROL[cam].moneda.toLowerCase()} y solo tienes ${tengo}. No te alcanza.`),
    h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "❌ Rechazar la ley"));
  else {
    const clave = f + cam;
    cuerpo.push(h("div", { class: "chico" }, f === "cambios" ? "¿Aceptan los cambios? Solo votan lo que cambió (cuesta la mitad)." : `¿Cuántos ${ROL[cam].moneda.toLowerCase()} votan a favor?`),
      ...selectorVotos(clave, min, tengo),
      h("div", { class: "botones" },
        h("button", { class: "btn", onclick: () => accion(cam, "votar", { cantidad: borrador[clave] }) }, "✅ Aprobar"),
        f === "camara2" ? h("button", { class: "btn naranja", onclick: () => accion(cam, "cambiar") },
          `✏️ Hacerle cambios (cuesta ${min}, regresa a la otra cámara)`) : null,
        h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "❌ Rechazar")));
  }
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelFirma(e) {
  const min = Motor.minimo(e, "pres"), tengo = e.monedas.pres;
  const cuerpo = [...cabeza("pres", "Te toca: ¿firmas la ley?"), leyActual(e),
    h("div", { class: "chico" }, "Si la firmas, se publica. Si pones veto, la regresas y las cámaras pueden ganarte votando con muchos más.")];
  if (tengo >= min) cuerpo.push(...selectorVotos("firma", min, tengo),
    h("button", { class: "btn azul", onclick: () => accion("pres", "firmar", { cantidad: borrador.firma }) }, "✍️ Firmar y publicar"));
  else cuerpo.push(h("p", {}, `Necesitas ${min} de dinero y tienes ${tengo}. Solo puedes poner veto.`));
  cuerpo.push(h("button", { class: "btn rojo", style: "margin-top:8px", onclick: () => accion("pres", "vetar") }, "✋ Poner veto"));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelVeto(e, r) {
  const min = Motor.minimo(e, r, true), tengo = e.monedas[r];
  const cuerpo = [...cabeza(r, "El Presidente puso veto"), leyActual(e),
    h("div", { class: "chico" }, "Para ganarle al veto, las DOS cámaras tienen que votar con más (2/3). Si una lo acepta, la ley no pasa.")];
  if (tengo >= min) cuerpo.push(...selectorVotos("veto" + r, min, tengo),
    h("button", { class: "btn naranja", onclick: () => accion(r, "superar", { cantidad: borrador["veto" + r] }) }, "💪 Votar contra el veto"));
  else cuerpo.push(h("p", {}, `Necesitas ${min} y tienes ${tengo}.`));
  cuerpo.push(h("button", { class: "btn blanco", style: "margin-top:8px", onclick: () => accion(r, "aceptar_veto") }, "Aceptar el veto"));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelResultado(e) {
  const r = e.resultado, ultimo = e.dia >= e.dias;
  const sigue = ROL[["pres", "dip", "sen"][e.dia % 3]];
  return h("div", { class: "card centro" },
    h("div", { class: "quien-juega", style: "background:var(--f1);color:#fff" }, "👥 Todos juntos"),
    h("div", { class: "sello " + (r.ok ? "ok" : "no") }, r.ok ? (e.ley.tipo === "senado" ? "APROBADA" : "PUBLICADA") : "NO PASÓ"),
    h("h2", {}, r.ley || "Sin ley"),
    r.ok ? h("p", {}, "Calidad: ", h("b", {}, r.calidad)) : h("p", {}, r.motivo),
    efectos(r.cambios),
    !ultimo ? h("div", { class: "chico", style: "margin-top:6px" }, `Mañana propone: ${sigue.ic} ${sigue.n}`) : null,
    h("button", { class: "btn", style: "margin-top:10px", onclick: () => accion(null, "siguiente") },
      ultimo ? "🏁 Ver el final" : "☀️ Siguiente día"));
}

function bitacora(e) {
  return h("details", { class: "card bitacora" }, h("summary", {}, "📰 Qué ha pasado"),
    e.bitacora.slice().reverse().map(b => h("p", {}, b.texto)),
    h("div", { class: "botones", style: "margin-top:8px" },
      h("button", { class: "btn blanco", onclick: () => { est.ui.vioRoles = false; guardar(); pintar(); window.scrollTo(0, 0); } }, "❓ ¿Quién es quién?"),
      h("button", { class: "btn blanco", onclick: () => { est.ui.enJuego = false; guardar(); pintar(); } }, "🏠 Ir al menú (se guarda)")));
}

function juego(e) {
  const t = Motor.turno(e);
  if (t && e.ui.enMano !== t) return pasaCel(t);
  if (!t) e.ui.enMano = null;
  let panel;
  if (e.fase === "proponer") panel = panelProponer(e);
  else if (["camara1", "camara2", "cambios", "senado"].includes(e.fase)) panel = panelVotacion(e, t);
  else if (e.fase === "firma") panel = panelFirma(e);
  else if (e.fase === "veto") panel = panelVeto(e, t);
  else if (e.fase === "resultado") panel = panelResultado(e);
  return [barraTop(e), e.fase === "resultado" ? ciudad(e) : null, fases(e), e.fase !== "resultado" ? problema(e) : null,
    monedas(e, t), panel, e.fase !== "resultado" ? ciudad(e) : null, bitacora(e)];
}

function finalPartida(e) {
  const f = e.final, d = FINALES[f.tipo];
  return [
    h("div", { class: "card final" + (f.tipo === "crisis" ? " caos" : "") },
      h("div", { class: "grande" }, d.ic), h("h1", {}, d.t), h("p", {}, d.d),
      h("p", {}, h("b", {}, `Felicidad final: ${f.felicidad} / 100`))),
    ciudad(e),
    h("div", { class: "card" }, h("h2", {}, "Leyes de la partida"),
      e.historial.map(x => h("p", { style: "margin:6px 0" }, `Día ${x.dia}: ${x.ok ? "✅" : "❌"} ${x.ley || "Sin ley"}`,
        x.calidad ? h("span", { class: "chico" }, ` · ${x.calidad}`) : null,
        h("div", { class: "chico" }, `${x.desastre ? "🌪️ " : ""}${x.problema} · ${nombreNivel(x.nivel, x.desastre)}`)))),
    h("button", { class: "btn", onclick: () => { est = null; guardar(); pintar(); window.scrollTo(0, 0); } }, "🏠 Nueva partida"),
  ];
}

function pintar() {
  let vista;
  if (!est || !est.ui || !est.ui.enJuego) vista = portada();
  else if (est.fase === "fin") vista = est.tutorial ? Tutorial.final() : finalPartida(est);
  else if (!est.ui.vioRoles) vista = quienEsQuien();
  else vista = juego(est);
  $("#app").replaceChildren(...[vista].flat(3).filter(Boolean));
  Tutorial.despues();   // en el tutorial: pone el globo de ayuda y apaga los botones que no tocan
}

// ---------- instalar como app ----------
let verPasos = false;
const UA = navigator.userAgent;
const yaInstalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const esIPhone = /iphone|ipad|ipod/i.test(UA);
const esAndroid = /android/i.test(UA);
// Navegadores de Android que no dejan instalar páginas como app (Xiaomi, Opera, UC, Huawei, Vivo, Oppo, Firefox, Facebook, Instagram…)
const navegadorSinInstalar = esAndroid && /MiuiBrowser|XiaoMi|OPR|Opera|UCBrowser|HuaweiBrowser|VivoBrowser|HeyTapBrowser|OppoBrowser|Firefox|FBAN|FBAV|Instagram|; wv\)/i.test(UA);
addEventListener("chaos-instalable", () => { if (!est || !est.ui || !est.ui.enJuego) pintar(); });
addEventListener("appinstalled", () => { window.__instalar = null; aviso("¡Listo! CHAOS ya está en tus apps."); pintar(); });

// Abre esta misma página en Chrome (Android). Si no tiene Chrome, lo manda a descargarlo.
function abrirEnChrome() {
  const url = location.href.replace(/#.*$/, "");
  const sinProtocolo = url.replace(/^https?:\/\//, "");
  const respaldo = encodeURIComponent("https://play.google.com/store/apps/details?id=com.android.chrome");
  location.href = `intent://${sinProtocolo}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${respaldo};end`;
}

function tarjetaInstalar() {
  if (yaInstalada() || location.protocol === "file:") return null;
  const pasos = esIPhone
    ? ["Toca Compartir (el cuadrito con flecha, abajo).", "Toca \"Agregar a pantalla de inicio\".", "Abre CHAOS desde su ícono."]
    : ["Toca los tres puntos ⋮ (arriba a la derecha).", "Toca \"Instalar y crear acceso directo\" (o \"Instalar app\").", "Elige \"Instalar\" y abre CHAOS desde su ícono."];
  return [
    h("button", { class: "btn azul", style: "margin-bottom:14px", onclick: async () => {
      if (window.__instalar) {                   // Chrome dio permiso: abre su ventana de instalar
        window.__instalar.prompt();
        const r = await window.__instalar.userChoice;
        if (r.outcome === "accepted") window.__instalar = null;
      } else if (navegadorSinInstalar) {         // este navegador no deja: se abre en Chrome
        aviso("Abriendo en Chrome… ahí vuelve a tocar \"Instalar app\".");
        abrirEnChrome();
      } else verPasos = !verPasos;              // Chrome todavía no da permiso: muestra los pasos
      pintar();
    } }, navegadorSinInstalar && !window.__instalar ? "📲 Instalar app (se abre en Chrome)" : "📲 Instalar app"),
    verPasos ? h("div", { class: "card instalar" }, h("h3", {}, "Así se instala:"),
      h("ol", { style: "margin:6px 0 0;padding-left:22px" }, pasos.map(p => h("li", {}, p))),
      h("div", { class: "chico", style: "margin-top:6px" }, "Queda con su ícono, se abre en pantalla completa y funciona sin internet.")) : null,
  ];
}

pintar();
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
