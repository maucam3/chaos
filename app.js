// CHAOS — un solo cel que se pasan entre los 3 roles. Todo corre aquí, sin internet.
// Cada paso del día tiene su propia pantalla: diario → evento → elegir ley → quién la presenta → votos → firma → resultado.
const ROL = {
  pres: { n: "Presidente", ic: "🧑‍💼", color: "#2f80c8", tinta: "#fff", moneda: "Dinero", mic: "💵",
          trabajo: ["Presenta leyes y escoge en qué cámara empiezan.", "Firma las leyes para que se publiquen… o pone veto.", "Decide algunos eventos."] },
  dip:  { n: "Diputados", ic: "🙋", color: "#2e9e4f", tinta: "#fff", moneda: "Diputados", mic: "👥",
          trabajo: ["Presenta leyes: empiezan en su cámara.", "Vota las leyes. Las de impuestos siempre empiezan aquí.", "Decide algunos eventos."] },
  sen:  { n: "Senadores", ic: "🏛️", color: "#f2a71b", tinta: "#1d2a33", moneda: "Senadores", mic: "🎩",
          trabajo: ["Presenta leyes: empiezan en el Senado.", "Vota las leyes. Algunas solo las aprueba el Senado (tratos con otros países, emergencias).", "Decide algunos eventos."] },
};
const ORDEN_ROLES = ["pres", "dip", "sen"];
const DIAS = [5, 10, 15, 20, 25, 30];
const FINALES = {
  ejemplar: { ic: "🏆", t: "Ciudad ejemplar", d: "¡La ciudad está feliz al máximo! Hicieron un gran equipo." },
  feliz:    { ic: "😄", t: "Ciudad feliz", d: "La gente está contenta, aunque no llegaron al máximo." },
  enpie:    { ic: "😐", t: "Ciudad en pie", d: "Aguantaron todos los días, pero la gente no está muy feliz." },
  crisis:   { ic: "🔥", t: "CHAOS", d: "La felicidad bajó demasiado y la ciudad se volvió un caos." },
};
const QUE_HACE = { evento: "decidir algo que pasó", camara1: "votar la ley", camara2: "votar la ley", cambios: "aceptar o no los cambios",
  senado: "votar la ley (solo el Senado)", firma: "firmar la ley o poner veto", veto: "decidir si le ganan al veto" };
const SECT = DATOS.sectores;
const CLAVE = "chaos_partida";

let est = cargar();          // la partida guardada (est.ui guarda cosas de pantalla)
let diasElegidos = 10, dificultadElegida = "normal", borrador = {};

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
  try { const e = JSON.parse(localStorage.getItem(CLAVE)); return e && e.version === 4 ? e : null; } catch { return null; }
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
  if (est.fase === "diario" && est.ui) est.ui.verProb = null;
  guardar(); pintar(); window.scrollTo(0, 0);
}
function ir(cambio) { cambio(); guardar(); pintar(); window.scrollTo(0, 0); }

const nombreDe = r => est.nombres[r] ? `${ROL[r].n} (${est.nombres[r]})` : ROL[r].n;
const estiloRol = r => `background:${ROL[r].color};color:${ROL[r].tinta}`;
const chips = (lista, actual, elegir) => h("div", { class: "chips" }, lista.map(([v, t]) =>
  h("button", { class: "chip" + (v === actual ? " si" : ""), onclick: () => { elegir(v); pintar(); } }, t)));

// ---------- portada ----------
function portada() {
  const guardada = est && est.fase !== "fin" && !est.tutorial ? est : null;
  const campos = Object.fromEntries(ORDEN_ROLES.map(r => [r, h("input", { class: "campo", maxLength: 14,
    placeholder: `${ROL[r].ic} ${ROL[r].n}: nombre (opcional)` })]));
  return [
    h("div", { class: "portada" },
      h("img", { class: "logo", src: "icono.svg", alt: "" }),
      h("h1", {}, "CHAOS"),
      h("p", {}, "Hagan leyes para que la ciudad sea feliz… antes de que llegue el caos.")),
    tarjetaInstalar(),
    h("div", { class: "card tutorial-card" },
      h("h3", {}, "🎓 ¿Primera vez?"),
      h("div", { class: "chico", style: "margin-bottom:8px" }, "Juega un día de prueba. El juego te dice qué hacer paso por paso."),
      h("button", { class: "btn naranja", onclick: () => {
        if (guardada && !confirm("Se va a borrar la partida guardada. ¿Hacer el tutorial?")) return;
        Tutorial.empezar();
      } }, "🎓 Tutorial")),
    guardada ? h("div", { class: "card" },
      h("h3", {}, "Partida guardada"), h("div", { class: "chico", style: "margin-bottom:8px" }, `Día ${guardada.dia} de ${guardada.dias}`),
      h("button", { class: "btn naranja", onclick: () => ir(() => { est.ui.enMano = null; est.ui.enJuego = true; est.ui.verCiudad = false; }) }, "▶ Seguir jugando")) : null,
    h("div", { class: "card" },
      h("h3", {}, "Nueva partida"),
      h("div", { class: "chico", style: "margin-bottom:8px" }, "3 jugadores y 1 cel: se lo pasan en cada turno."),
      ORDEN_ROLES.map(r => campos[r]),
      h("div", { class: "chico" }, "¿Cuántos días dura?"),
      chips(DIAS.map(d => [d, `${d} días`]), diasElegidos, v => diasElegidos = v),
      h("div", { class: "chico" }, "Dificultad"),
      chips(Object.entries(DIFICULTAD).map(([k, d]) => [k, d.nombre]), dificultadElegida, v => dificultadElegida = v),
      h("div", { class: "chico", style: "margin:-4px 0 10px" }, DIFICULTAD[dificultadElegida].texto),
      h("button", { class: "btn", onclick: () => {
        if (guardada && !confirm("Se va a borrar la partida guardada. ¿Empezar otra?")) return;
        const nombres = Object.fromEntries(ORDEN_ROLES.map(r => [r, campos[r].value.trim()]));
        ir(() => {
          est = Motor.nueva(diasElegidos, nombres, { dificultad: dificultadElegida });
          est.ui = { vioRoles: false, enMano: null, enJuego: true };
        });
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
        [["📰", "Leen el diario: qué pasó en la ciudad."],
         ["⚡", "A veces pasa algo y un rol decide Sí o No."],
         ["📜", "Todos eligen qué problema atender, una ley y quién la presenta."],
         ["🗳️", "Las cámaras votan la ley."],
         ["✍️", "El Presidente la firma y se publica."]]
          .map(([i, t], n) => h("div", { class: "paso-dia" }, h("span", { class: "num-paso" }, n + 1), h("span", { class: "ic-paso" }, i), h("span", {}, t))))),
    h("div", { class: "card consejo" }, "💡 Más apoyo = mejor ley, pero solo se recarga un poco cada día y a veces llegan 2 problemas. ¡Racionen!"),
    h("button", { class: "btn", onclick: () => ir(() => { est.ui.vioRoles = true; }) },
      est.dia > 1 || est.fase !== "diario" ? "Volver al juego" : "¡A jugar!"),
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
    h("button", { class: "btn", style: estiloRol(rol), onclick: () => ir(() => { est.ui.enMano = rol; }) },
      `Soy ${d.n}, ¡vamos!`));
}

// ---------- piezas ----------
function colorFeliz(v) { return v >= 70 ? "#2e9e4f" : v >= 40 ? "#f2a71b" : "#e2483d"; }
function caraFeliz(v) { return v >= 85 ? "🤩" : v >= 70 ? "😄" : v >= 50 ? "🙂" : v >= 35 ? "😟" : "😡"; }

function barraTop(e) {
  const g = Motor.general(e);
  const enojados = Object.values(e.sectores).filter(v => Motor.animo(v).extra).length + Math.max(0, e.abiertos.length - 1);
  return h("div", { class: "top" }, h("div", { class: "barra" },
    h("span", { class: "cara" }, caraFeliz(g)),
    h("div", { class: "feliz" },
      h("div", { class: "txt" }, h("span", {}, "Felicidad"), h("span", {}, `${g} / 100`)),
      h("div", { class: "medidor" }, h("i", { style: `width:${g}%;background:${colorFeliz(g)}` }),
        h("span", { class: "marca", style: "left:30%" }), h("span", { class: "marca", style: "left:70%" }), h("span", { class: "marca", style: "left:85%" }))),
    h("span", { class: "dia" }, `Día ${e.dia}/${e.dias}`),
    h("button", { class: "btn-ciudad", title: "Ver la ciudad", onclick: () => ir(() => { est.ui.verCiudad = true; }) },
      "🏙️", enojados ? h("span", { class: "globito" }, enojados) : null)));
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

// Los 6 sectores con su valor, ánimo y (si hay) cuánto cambiaron.
function ciudad(e, cambios) {
  return h("div", { class: "card ciudad" },
    h("div", { html: ciudadSVG(Motor.general(e)) }),
    h("div", { class: "sectores" }, Object.entries(SECT).map(([k, s]) => {
      const v = e.sectores[k], a = Motor.animo(v);
      const cambio = cambios && cambios[k];
      return h("div", { class: "sector" + (a.extra ? " " + a.id : "") },
        h("div", { class: "ic" }, s.icono), h("div", { class: "n" }, s.nombre, " ", h("span", { title: a.n }, a.ic)),
        h("div", { class: "medidor" }, h("i", { style: `width:${v}%;background:${colorFeliz(v)}` })),
        h("div", { class: "v" }, v, cambio ? h("span", { style: `color:${cambio > 0 ? "#1f7a45" : "#e2483d"}` }, ` ${cambio > 0 ? "+" : ""}${cambio}`) : null));
    })));
}

function monedas(e, solo) {
  return h("div", { class: "monedas" + (solo ? " una" : "") }, (solo ? [solo] : ORDEN_ROLES).map(r => { const d = ROL[r];
    return h("div", { class: "moneda" + (solo ? " mia" : "") },
      h("div", { class: "ic" }, d.mic), h("div", { class: "cant" }, e.monedas[r]),
      h("div", { class: "n" }, `${d.moneda} / ${MAXIMO[r]}`)); }));
}

function pasos(e) {
  const f = e.fase, t = e.tramite || {};
  let lista;
  if (e.ley && e.ley.tipo === "senado") lista = [["senado", "Vota el Senado"], ["resultado", "Aprobada"]];
  else lista = [["camara1", `Vota ${ROL[t.primera].n}`], ["camara2", `Vota ${ROL[t.segunda].n}`], ["firma", "Firma"], ["resultado", "Publicada"]];
  const orden = ["camara1", "camara2", "cambios", "senado", "firma", "veto", "resultado"];
  const pos = x => orden.indexOf(x === "cambios" ? "camara2" : x === "veto" ? "firma" : x);
  return h("div", { class: "pasos" }, lista.map(([k, n]) =>
    h("span", { class: "paso" + (pos(k) < pos(f) ? " hecho" : pos(k) === pos(f) ? " ahora" : "") }, n)));
}

function efectos(ef, monedasCambio) {
  return h("div", { class: "efectos" },
    Object.entries(ef || {}).filter(([, v]) => v).map(([k, v]) =>
      h("span", { class: "efecto " + (v > 0 ? "mas" : "menos") }, `${SECT[k].icono} ${v > 0 ? "+" : ""}${v}`)),
    Object.entries(monedasCambio || {}).filter(([, v]) => v).map(([r, v]) =>
      h("span", { class: "efecto " + (v > 0 ? "mas" : "menos") }, `${ROL[r].mic} ${v > 0 ? "+" : ""}${v}`)));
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

function problema(p) {
  const danos = p.danos || { [p.sector]: p.golpe };
  return h("div", { class: "card problema-card" + (p.nivel == 3 ? " grave" : "") + (p.desastre ? " desastre" : "") }, h("div", { class: "problema" },
    h("div", { class: "ic" }, p.icono),
    h("div", {}, p.desastre ? h("div", { class: "aviso-desastre" }, "🌪️ ¡Desastre natural!") : null,
      p.protesta ? h("span", { class: "nivel", style: "background:#b5541c" }, "📢 Protesta") : etiquetaNivel(p.nivel, p.desastre),
      h("h2", { style: "margin-top:4px" }, p.titulo), h("div", { class: "chico" }, p.texto),
      p.protesta
        ? h("div", { class: "goteo" }, `😡 Mientras protesten, ${SECT[p.sector].icono} ${SECT[p.sector].nombre} baja extra cada día. Si sube a 55, se calman solos.`)
        : h("div", { class: "golpe-txt" }, Object.entries(danos).map(([k, v]) => h("span", { class: "dano" }, `${SECT[k].icono} ${SECT[k].nombre} −${v}`))),
      p.regreso ? h("div", { class: "goteo" }, "🩹 Regresó porque la ley anterior fue un parche.") : null,
      Motor.goteo(p) && p.desde && est.dia > p.desde ? h("div", { class: "goteo" }, `🔥 Sin resolver desde el día ${p.desde}: le baja ${SECT[p.sector].icono} −${Motor.goteo(p)} cada día`) : null)));
}

const textoEfecto = (ef, mult = 1) => Object.entries(ef).map(([k, v]) => `${SECT[k].icono} ${v > 0 ? "+" + Math.round(v * mult) : v}`).join("  ");
// Lado malo de la ley: a quién perjudica y cuánto según el apoyo.
function contraLey(l) {
  const c = l.contra, s = SECT[c.sector];
  return h("div", { class: "contra" },
    h("div", {}, `📉 Perjudica a ${s.icono} ${s.nombre}: ${c.por.toLowerCase()}.`),
    h("div", { class: "contra-niv" }, [1, 2, 3].map(n => {
      const d = Motor.danoContra(l, n);
      return h("span", { class: "cn" + (d ? "" : " cero") }, `${["", "✅", "👍", "💪"][n]} ${d ? s.icono + " −" + d : "nada"}`);
    })));
}
const textoSecundario = l => { const x = Motor.secundario(l);
  return `🎲 ${x.prob} %: ${x.texto} (${textoEfecto(x.efecto)})`; };

// Cómo queda la ley con el apoyo de las cámaras (lista de niveles; cada cámara aporta la mitad).
function efectoCon(ley, niveles) {
  const mult = niveles.reduce((a, n) => a + APOYO[n].mult, 0) / 2;
  const cf = niveles.reduce((a, n) => a + CONTRA[n], 0) / 2;
  const ben = Object.entries(ley.efecto).map(([k, v]) => `${SECT[k].icono} +${Math.round(v * mult)}`).join("  ");
  const d = Math.round(ley.contra.n * cf);
  return ben + (d ? `  ${SECT[ley.contra.sector].icono} −${d}` : `  (sin lado malo)`);
}
const IC_AP = ["", "✅", "👍", "💪"];

// Los 3 botones de apoyo: cuánto cuesta, cómo saldría la ley y cuánto te queda.
function botonesApoyo(e, rol, tipo, extra = {}) {
  const min = Motor.minimo(e, rol), tengo = e.monedas[rol];
  const ic = ["", "✅", "👍", "💪"];
  return h("div", { class: "apoyos" }, [1, 2, 3].map(n => {
    const costo = Motor.costoApoyo(min, n), ap = APOYO[n], alcanza = costo <= tengo;
    return h("button", { class: "btn apoyo a" + n, "data-nivel": n, disabled: !alcanza, onclick: () => accion(rol, tipo, { nivel: n, ...extra }) },
      h("span", { class: "a-fila" }, h("span", { class: "a-tit" }, `${ic[n]} ${ap.n}`), h("span", { class: "a-costo" }, `${ROL[rol].mic} ${costo}`)),
      h("span", { class: "a-det" }, alcanza ? detalleApoyo(e, rol, tipo, n) : "No te alcanza"),
      alcanza && (tipo === "firmar" || e.ley.tipo === "senado") ? h("span", { class: "a-det" },
        PARCHE[n] ? `🩹 ${PARCHE[n]} % de que el problema regrese` : "✅ Se aplica bien: el problema no regresa") : null,
      alcanza ? h("span", { class: "a-det" }, `Te quedan ${tengo - costo} para mañana`) : null);
  }));
}

// Qué dice cada botón: las cámaras deciden cuánto ayuda y perjudica; el Presidente, si se aplica bien.
function detalleApoyo(e, rol, tipo, n) {
  if (tipo === "firmar") return "Decide si la ley se aplica bien";
  if (e.ley.tipo === "senado") return `La ley queda: ${efectoCon(e.ley, [n, n])}`;
  const otra = rol === "dip" ? "sen" : "dip", prev = e.tramite.apoyo && e.tramite.apoyo[otra];
  return prev ? `La ley queda: ${efectoCon(e.ley, [prev, n])}` : `Tu mitad: ${efectoCon(e.ley, [n])}`;
}

function apoyoHastaAhora(e) {
  const a = (e.tramite && e.tramite.apoyo) || {};
  const ya = ["dip", "sen"].filter(r => a[r]);
  const txt = e.ley.tipo === "senado"
    ? "Solo vota el Senado: su apoyo decide cuánto ayuda la ley y si se aplica bien."
    : "Lo que ponen las 2 cámaras se suma (cada una aporta la mitad). El Presidente decide si se aplica bien.";
  return h("div", { class: "chico", style: "margin:4px 0 8px" }, txt,
    ya.length ? h("div", { style: "margin-top:4px;font-weight:800" },
      "Hasta ahora: " + ya.map(r => `${ROL[r].mic} ${ROL[r].n} puso ${IC_AP[a[r]]} ${APOYO[a[r]].n}`).join(" · ")) : null);
}

// En el resultado: quién puso cuánto y qué causó.
function cuentaLey(r) {
  const a = r.apoyo, prom = (a.dip + a.sen) / 2;
  const ayuda = prom >= 3 ? "ayuda al máximo" : prom >= 2.5 ? "ayuda muy bien" : prom >= 2 ? "ayuda bien" : prom > 1 ? "ayuda un poco más" : "ayuda lo básico";
  const cf = (CONTRA[a.dip] + CONTRA[a.sen]) / 2;
  const pega = cf >= 1 ? "su lado malo pega completo" : cf >= 0.75 ? "su lado malo pega casi completo" : cf >= 0.5 ? "su lado malo pega la mitad" : cf > 0 ? "su lado malo pega poquito" : "no tiene lado malo";
  const fila = (txt, res) => h("div", { class: "cl-fila" }, h("div", {}, txt), h("div", { class: "cl-res" }, "→ " + res));
  return h("div", { class: "cuenta-ley" },
    h("div", { class: "cl-tit" }, "🗳️ Cómo salió"),
    r.senadoSolo
      ? fila(`${ROL.sen.mic} Solo el Senado: ${IC_AP[a.sen]} ${APOYO[a.sen].n}`, `${ayuda}, ${pega}`)
      : fila(`${ROL.dip.mic} Diputados: ${IC_AP[a.dip]} ${APOYO[a.dip].n} + ${ROL.sen.mic} Senadores: ${IC_AP[a.sen]} ${APOYO[a.sen].n}`, `${ayuda}, ${pega}`),
    r.senadoSolo ? null
      : r.vetoSuperado ? fila("✋ Le ganaron el veto al Presidente", "no le pone dinero: se aplica a medias")
      : fila(`${ROL.pres.mic} Presidente firmó: ${IC_AP[a.pres]} ${APOYO[a.pres].n}`, r.parche ? `es un parche: ${r.parche} % de que el problema regrese` : "se aplica bien: el problema no regresa"));
}

function leyActual(e) {
  const l = e.ley;
  return h("div", { class: "ley" + (l.tipo === "senado" ? " exclusiva" : "") },
    h("h3", {}, "📜 " + l.nombre), efectos(l.efecto), contraLey(l),
    e.tramite && e.tramite.modificada
      ? h("div", { class: "secundario" }, "✏️ Tiene cambios: ya no tiene efecto secundario.")
      : h("div", { class: "secundario" }, textoSecundario(l)));
}

function cabeza(rol, titulo) {
  return [h("div", { class: "quien-juega", style: estiloRol(rol) }, `${ROL[rol].ic} ${nombreDe(rol)}`), h("h2", {}, titulo)];
}
const todos = titulo => [h("div", { class: "quien-juega", style: "background:var(--f1);color:#fff" }, "👥 Todos juntos"), h("h2", {}, titulo)];

function etiquetaTipo(l) {
  if (l.tipo === "senado") return h("span", { class: "etiqueta", style: "background:var(--f3);color:#fff" }, "Solo el Senado · Art. 76");
  if (l.tipo === "diputados") return h("span", { class: "etiqueta", style: "background:var(--f1);color:#fff" }, "Impuesto: empieza en Diputados · Art. 72");
  return null;
}

// ---------- pantallas del día ----------
function pantallaDiario(e) {
  return h("div", { class: "card diario" },
    h("div", { class: "diario-cab" }, h("span", {}, "📰 EL DIARIO DE LA CIUDAD"), h("span", {}, `Día ${e.dia}`)),
    e.diario.map(t => h("p", {}, t)),
    [e.nuevo, e.extra].filter(Boolean).map(p => h("div", { class: "hoy" }, h("span", { class: "ic" }, p.icono),
      h("div", {}, h("div", { class: "chico" }, p.desastre ? "🌪️ Hoy llegó un desastre:" : "Hoy llegó un problema:"), h("b", {}, p.titulo)))),
    e.evento ? h("div", { class: "chico", style: "margin-top:8px" }, `⚡ Además pasó algo: decide ${ROL[e.evento.quien].ic} ${ROL[e.evento.quien].n}.`) : null,
    cuentaMonedas(e),
    h("button", { class: "btn", style: "margin-top:12px", onclick: () => accion(null, "continuar") }, "Continuar ➜"));
}

// En el diario: en qué se fueron o de dónde llegaron las monedas.
function cuentaMonedas(e) {
  if (e.dia < 2 || !e.resumenAyer) return null;
  const fila = c => h("div", { class: "cuenta" }, h("span", {}, c.txt), efectos(null, c.m));
  const ayer = e.resumenAyer.cuentas, hoy = e.monedasHoy || [];
  return h("div", { class: "cuentas" },
    h("div", { class: "cuentas-tit" }, "🪙 Monedas"),
    ...(ayer.length ? [h("div", { class: "chico" }, "Ayer:"), ...ayer.map(fila)] : []),
    ...(hoy.length ? [h("div", { class: "chico" }, "Hoy:"), ...hoy.map(fila)] : []),
    h("div", { class: "cuenta total" }, h("span", {}, "Ahora tienen"),
      h("span", {}, ORDEN_ROLES.map(r => `${ROL[r].mic} ${e.monedas[r]}`).join("  "))));
}

// Lista clara de qué sectores subieron y cuáles bajaron, y por qué.
function sectoresAfectados(r) {
  const filas = [];
  const agregar = (cambios, por) => Object.entries(cambios || {}).forEach(([k, v]) => { if (v) filas.push({ k, v, por }); });
  agregar(r.base, "por la ley");
  agregar(r.contra, `lado malo de la ley: ${(r.contraPor || "").toLowerCase()}`);
  agregar(r.falla, "porque la ley no pasó");
  agregar(r.secundario && r.secundario.cambios, "efecto secundario");
  agregar(r.premioCambios, "premio de la petición");
  const lista = (titulo, cls, xs) => h("div", { class: "afectados " + cls },
    h("div", { class: "afectados-tit" }, titulo),
    xs.length ? xs.map(f => h("div", { class: "afectado" },
      h("span", {}, `${SECT[f.k].icono} ${SECT[f.k].nombre}`),
      h("b", {}, `${f.v > 0 ? "+" : ""}${f.v}`), h("span", { class: "por" }, f.por)))
      : h("div", { class: "chico" }, "Ninguno"));
  return h("div", { class: "afectados-caja" },
    lista("📈 Subieron", "sube", filas.filter(f => f.v > 0)),
    lista("📉 Bajaron", "baja", filas.filter(f => f.v < 0)),
    r.gasto && Object.values(r.gasto).some(v => v)
      ? h("div", { class: "cuenta" }, h("span", {}, r.ok ? "🪙 La ley les costó" : "🪙 Gastaron"), efectos(null, r.gasto)) : null,
    r.premioMonedas && Object.values(r.premioMonedas).some(v => v)
      ? h("div", { class: "cuenta" }, h("span", {}, "📣 Premio"), efectos(null, r.premioMonedas)) : null);
}

function pantallaEvento(e) {
  const ev = e.evento, r = ev.quien;
  return h("div", { class: "card turno mio evento" },
    cabeza(r, "Te toca decidir"),
    h("div", { class: "evento-ic" }, ev.icono),
    h("h2", { class: "centro" }, ev.titulo),
    h("p", { class: "evento-txt" }, ev.texto),
    h("div", { class: "botones dos" },
      h("button", { class: "btn", onclick: () => accion(r, "decidir", { si: true }) }, "👍 Sí"),
      h("button", { class: "btn rojo", onclick: () => accion(r, "decidir", { si: false }) }, "👎 No")),
    h("div", { class: "chico centro", style: "margin-top:8px" }, "Ojo: algunas decisiones traen consecuencias días después."));
}

function pantallaEventoRes(e) {
  const ev = e.evento, r = e.eventoRes;
  return h("div", { class: "card centro" },
    h("div", { class: "evento-ic" }, ev.icono),
    h("h2", {}, `${ev.titulo}: ${r.si ? "Sí" : "No"}`),
    h("p", {}, r.texto),
    efectos(r.cambios, r.monedas),
    Object.values(r.monedas || {}).some(v => v) ? null : h("div", { class: "chico" }, "🪙 No cambió ninguna moneda."),
    r.largo ? h("div", { class: "chico", style: "margin-top:6px" }, `📆 Durante ${r.largo.dias} días: ${r.largo.texto.toLowerCase()} (${textoEfecto(r.largo.efecto)} cada día).`) : null,
    r.despues ? h("div", { class: "chico", style: "margin-top:6px" }, "⏳ Esto todavía no termina…") : null,
    r.sigue ? h("div", { class: "chico", style: "margin-top:6px" }, "📌 Esta historia sigue en unos días.") : null,
    h("button", { class: "btn", style: "margin-top:12px", onclick: () => accion(null, "continuar") }, "Continuar ➜"));
}

function pantallaElegir(e) {
  let p = e.abiertos.find(x => x.id === e.ui.verProb) || e.abiertos.find(x => x.id === e.nuevo.id) || e.abiertos[e.abiertos.length - 1];
  const varios = e.abiertos.length > 1;
  return [
    varios ? h("div", { class: "card abiertos" },
      h("h3", {}, `🔥 Problemas sin resolver: ${e.abiertos.length}`),
      h("div", { class: "chico", style: "margin-bottom:6px" }, "Solo pueden hacer una ley al día. Los que no atiendan le siguen bajando a su sector."),
      h("div", { class: "chips" }, e.abiertos.slice().reverse().map(x =>
        h("button", { class: "chip" + (x === p ? " si" : ""), onclick: () => ir(() => { est.ui.verProb = x.id; }) },
          `${x.icono} ${x.titulo}${x.desde === e.dia ? " · nuevo" : ""}`)))) : null,
    e.aviso ? h("div", { class: "card aviso-rechazo" }, e.aviso) : null,
    problema(p),
    h("div", { class: "card turno" },
      e.extraHoy ? h("div", { class: "etiqueta", style: "background:var(--f2);color:#1d2a33;margin-bottom:6px" }, "🏛️ Periodo extraordinario: 2ª ley del día") : null,
      todos("📜 Elijan una ley"),
      p.leyes.map((l, i) => h("div", { class: "ley" + (l.tipo === "senado" ? " exclusiva" : "") },
        h("h3", {}, l.nombre), etiquetaTipo(l), h("p", {}, l.texto), efectos(l.efecto), contraLey(l),
        h("div", { class: "costos" }, "Mínimo para que pase: " + Object.entries(l.costo).filter(([, v]) => v > 0).map(([k, v]) => `${ROL[k].mic} ${v}`).join("  ")),
        h("div", { class: "secundario" }, textoSecundario(l)),
        (e.rechazadas || []).includes(p.id + ":" + i)
          ? h("button", { class: "btn mini", disabled: true }, "❌ La rechazaron hoy")
          : h("button", { class: "btn mini", onclick: () => accion(null, "elegir", { problema: p.id, ley: i }) }, "👉 Elegir esta"))),
      h("button", { class: "btn blanco", style: "margin-top:12px", onclick: () => {
        if (e.extraHoy || (e.rechazadas || []).length || confirm("¿No hacer ninguna ley hoy? Los problemas van a empeorar.")) accion(null, "dejar");
      } }, e.extraHoy || (e.rechazadas || []).length ? "Terminar el día sin otra ley" : "No hacer ley hoy"))];
}

function pantallaPresentar(e) {
  const l = e.problema.leyes[e.elegida];
  const opcion = (quien, camara) => {
    const inicio = Motor.camaraInicial(l, quien, camara);
    const alcanza = e.monedas[quien] >= CUOTA_PROPONER[quien];
    return h("button", { class: "btn presenta", style: estiloRol(quien), "data-rol": quien, "data-camara": camara || "", disabled: !alcanza,
      onclick: () => accion(null, "presentar", { quien, camara }) },
      h("span", { class: "p-quien" }, `${ROL[quien].ic} ${ROL[quien].n}`),
      h("span", { class: "p-det" }, `Paga ${ROL[quien].mic} ${CUOTA_PROPONER[quien]} · empieza en ${inicio === "dip" ? "Diputados" : "el Senado"}`));
  };
  const libre = l.tipo === "normal";
  return h("div", { class: "card turno" },
    todos("🙋 ¿Quién la presenta?"),
    h("div", { class: "ley" }, h("h3", {}, "📜 " + l.nombre), efectos(l.efecto), contraLey(l)),
    h("p", { class: "chico" }, "Quien la presenta paga un poquito, y su cámara vota primero."),
    l.tipo === "diputados" ? h("p", { class: "chico" }, "💰 Es de impuestos: empieza en Diputados sí o sí (Art. 72).") : null,
    l.tipo === "senado" ? h("p", { class: "chico" }, "🏛️ Solo la vota el Senado (Art. 76).") : null,
    h("div", { class: "presentar" },
      opcion("dip"), opcion("sen"),
      libre ? [opcion("pres", "dip"), opcion("pres", "sen")] : opcion("pres", "dip")),
    monedas(e),
    h("button", { class: "btn blanco", style: "margin-top:10px", onclick: () => accion(null, "volver") }, "← Cambiar de ley"));
}

function panelVotacion(e, cam) {
  const f = e.fase;
  const titulo = { camara1: "Te toca votar (1ª cámara)", camara2: "Te toca votar (2ª cámara)",
    cambios: "La otra cámara le hizo cambios", senado: "Te toca votar: solo el Senado decide" }[f];
  const min = Motor.minimo(e, cam), tengo = e.monedas[cam];
  const cuerpo = [...cabeza(cam, titulo), leyActual(e), monedas(e, cam)];
  if (f === "cambios") {
    const req = Math.ceil(min / 2);
    cuerpo.push(h("p", { class: "chico" }, `${ROL[e.tramite.segunda].n} le quitó el efecto secundario a la ley. Para aceptar los cambios hay que votar otra vez: cuesta la mitad del mínimo.`),
      h("div", { class: "botones" },
        h("button", { class: "btn", disabled: req > tengo, onclick: () => accion(cam, "votar") }, `✅ Aceptar los cambios (${ROL[cam].mic} ${req})`),
        h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "❌ Rechazar la ley")));
    return h("div", { class: "card turno mio" }, cuerpo);
  }
  const conCambios = f === "camara2" && borrador.cambios;
  if (conCambios) {
    const otra = ROL[e.tramite.primera], req = Math.ceil(Motor.minimo(e, e.tramite.primera) / 2);
    cuerpo.push(h("div", { class: "explica-cambios" },
      h("b", {}, "✏️ Aprobar con cambios"),
      h("div", {}, `Le quitan el efecto secundario (${textoSecundario(e.ley).replace("🎲 ", "")}).`),
      h("div", {}, `Después regresa a ${otra.n}, que tiene que votar otra vez y pagar ${otra.mic} ${req}.`)),
      h("div", { class: "chico" }, "¿Con cuánto apoyo la aprueban con cambios?"),
      apoyoHastaAhora(e), botonesApoyo(e, cam, "votar", { cambios: true }),
      h("button", { class: "btn blanco", style: "margin-top:8px", onclick: () => ir(() => { borrador.cambios = false; }) }, "← Mejor sin cambios"));
    return h("div", { class: "card turno mio" }, cuerpo);
  }
  cuerpo.push(h("div", { class: "chico" }, "¿Con cuánto apoyo la aprueban? Más apoyo = la ley ayuda más y perjudica menos, pero queda menos para mañana."),
    apoyoHastaAhora(e), botonesApoyo(e, cam, "votar"));
  if (tengo < min) cuerpo.push(h("p", {}, `Necesitas ${min} y solo tienes ${tengo}. No te alcanza.`));
  cuerpo.push(h("div", { class: "botones", style: "margin-top:8px" },
    f === "camara2" && !(e.tramite && e.tramite.modificada) ? h("button", { class: "btn naranja", disabled: tengo < min, onclick: () => ir(() => { borrador.cambios = true; }) },
      "✏️ Hacerle cambios: quitarle el efecto secundario") : null,
    h("button", { class: "btn rojo", onclick: () => accion(cam, "rechazar") }, "❌ Rechazar la ley"),
    h("div", { class: "chico centro" }, "Si la rechazan, lo gastado se pierde, pero pueden escoger otra ley hoy.")));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelFirma(e) {
  const min = Motor.minimo(e, "pres"), tengo = e.monedas.pres;
  const cuerpo = [...cabeza("pres", "¿Firmas la ley?"), leyActual(e), monedas(e, "pres"),
    h("div", { class: "chico" }, "Si la firmas, se publica. Lo que pongas decide si se aplica bien: con poco es un parche y el problema puede regresar. Si pones veto, la regresas."),
    apoyoHastaAhora(e), botonesApoyo(e, "pres", "firmar")];
  if (tengo < min) cuerpo.push(h("p", {}, `Necesitas ${min} de dinero y tienes ${tengo}. Solo puedes poner veto.`));
  cuerpo.push(h("button", { class: "btn rojo", style: "margin-top:8px", onclick: () => accion("pres", "vetar") }, "✋ Poner veto"));
  return h("div", { class: "card turno mio" }, cuerpo);
}

function panelVeto(e, r) {
  const min = Motor.minimo(e, r, true), tengo = e.monedas[r];
  return h("div", { class: "card turno mio" }, ...cabeza(r, "El Presidente puso veto"), leyActual(e), monedas(e, r),
    h("div", { class: "chico" }, "Para ganarle, las DOS cámaras tienen que votar con más (2/3). Si una lo acepta, la ley no pasa."),
    h("div", { class: "botones", style: "margin-top:8px" },
      h("button", { class: "btn naranja", disabled: min > tengo, onclick: () => accion(r, "superar") }, `💪 Votar contra el veto (${ROL[r].mic} ${min})`),
      h("button", { class: "btn blanco", onclick: () => accion(r, "aceptar_veto") }, "Aceptar el veto")));
}

function pantallaResultado(e) {
  const r = e.resultado, ultimo = e.dia >= e.dias;
  return [
    h("div", { class: "card centro" },
      h("div", { class: "sello " + (r.ok ? "ok" : "no") }, r.ok ? (r.tipo === "senado" ? "APROBADA" : "PUBLICADA") : "NO PASÓ"),
      h("h2", {}, r.ley || "Sin ley"),
      r.ok ? (r.apoyo ? cuentaLey(r) : null) : h("p", {}, r.motivo),
      r.secundario ? h("div", { class: "secundario si" }, `🎲 Efecto secundario: ${r.secundario.texto}`) : null,
      r.ok && r.conCambios ? h("div", { class: "chico", style: "margin-top:4px" }, "✏️ Con los cambios ya no tuvo efecto secundario.")
        : r.ok && r.sinSecundario ? h("div", { class: "chico", style: "margin-top:4px" }, "🎲 Esta vez no hubo efecto secundario.") : null,
      r.ok && r.parche ? h("div", { class: "parche" }, `🩹 Es un parche: hay ${r.parche} % de que el problema regrese en unos días.`) : null,
      r.premio ? h("div", { class: "premio" }, `📣 ¡Cumplieron la petición! Premio: ${r.premio}`) : null,
      sectoresAfectados(r)),
    ciudad(e, r.cambios),
    tarjetaExtra(e),
    h("button", { class: "btn", onclick: () => accion(null, "siguiente") }, ultimo ? "🏁 Ver el final" : "☀️ Siguiente día")];
}

// Periodo extraordinario: otra ley el mismo día, pagando una cuota extra.
function tarjetaExtra(e) {
  if (e.extraHoy || !e.abiertos.length) return null;
  const puede = Motor.puedeExtra(e);
  const cuota = ORDEN_ROLES.map(r => `${ROL[r].mic} ${CUOTA_EXTRA[r]}`).join("  ");
  return h("div", { class: "card extra" },
    h("h3", {}, "🏛️ ¿Periodo extraordinario?"),
    h("div", { class: "chico" }, `Quedan ${e.abiertos.length} problema${e.abiertos.length > 1 ? "s" : ""} sin resolver. Pueden hacer otra ley hoy, pero cada rol paga: ${cuota} (si al final no hacen ley, se les regresa).`),
    h("button", { class: "btn naranja", style: "margin-top:8px", disabled: puede !== true, onclick: () => accion(null, "extraordinario") },
      puede === true ? "🏛️ Hacer otra ley hoy" : puede));
}

// ---------- pantalla de la ciudad (botón 🏙️) ----------
function pantallaCiudad(e) {
  const p = e.peticion;
  return [
    h("button", { class: "btn blanco", style: "margin-bottom:12px", onclick: () => ir(() => { est.ui.verCiudad = false; }) }, "← Volver al juego"),
    ciudad(e),
    h("div", { class: "chico", style: "margin:-6px 0 12px" }, "😊 bien · 😟 molesto · 😡 protesta (baja 1 extra al día) · 💀 colapso (baja 2 extra)"),
    monedas(e),
    e.abiertos.length ? h("div", { class: "card" }, h("h3", {}, "🔥 Problemas sin resolver"),
      e.abiertos.map(x => h("p", { style: "margin:4px 0" }, `${x.icono} ${x.titulo}${Motor.goteo(x) ? ` · baja ${SECT[x.sector].icono} −${Motor.goteo(x)} al día` : " · 📢 protesta"}`))) : null,
    p ? h("div", { class: "card peticion" }, h("h3", {}, "📣 Petición"), h("p", {}, p.texto),
      h("div", { class: "chico" }, `Antes de que acabe el día ${p.hasta} · Premio: ${p.premio.texto}`)) : null,
    h("details", { class: "card bitacora" }, h("summary", {}, "📰 Qué ha pasado"),
      e.bitacora.slice().reverse().map(b => h("p", {}, b.texto))),
    h("div", { class: "chico", style: "margin-bottom:8px" }, `Dificultad: ${DIFICULTAD[e.dificultad].nombre}`),
    h("div", { class: "botones" },
      h("button", { class: "btn blanco", onclick: () => ir(() => { est.ui.vioRoles = false; est.ui.verCiudad = false; }) }, "❓ ¿Quién es quién?"),
      h("button", { class: "btn blanco", onclick: () => ir(() => { est.ui.enJuego = false; est.ui.verCiudad = false; }) }, "🏠 Ir al menú (se guarda)")),
  ];
}

function juego(e) {
  const t = Motor.turno(e);
  if (t && e.ui.enMano !== t) return pasaCel(t);
  if (!t) e.ui.enMano = null;
  const f = e.fase;
  let vista;
  if (f === "diario") vista = pantallaDiario(e);
  else if (f === "evento") vista = pantallaEvento(e);
  else if (f === "evento_res") vista = pantallaEventoRes(e);
  else if (f === "elegir") vista = pantallaElegir(e);
  else if (f === "presentar") vista = pantallaPresentar(e);
  else if (["camara1", "camara2", "cambios", "senado"].includes(f)) vista = [pasos(e), panelVotacion(e, t)];
  else if (f === "firma") vista = [pasos(e), panelFirma(e)];
  else if (f === "veto") vista = [pasos(e), panelVeto(e, t)];
  else if (f === "resultado") vista = pantallaResultado(e);
  return [barraTop(e), vista];
}

function finalPartida(e) {
  const f = e.final, d = FINALES[f.tipo];
  return [
    h("div", { class: "card final" + (f.tipo === "crisis" ? " caos" : "") },
      h("div", { class: "grande" }, d.ic), h("h1", {}, d.t), h("p", {}, d.d),
      h("p", {}, h("b", {}, `Felicidad final: ${f.felicidad} / 100`)),
      h("div", { class: "chico" }, `Leyes aprobadas: ${e.stats.aprobadas} · Peticiones cumplidas: ${e.stats.peticiones} · ${DIFICULTAD[e.dificultad].nombre}`)),
    ciudad(e),
    h("div", { class: "card" }, h("h2", {}, "Leyes de la partida"),
      e.historial.map(x => h("p", { style: "margin:6px 0" }, `Día ${x.dia}: ${x.ok ? "✅" : "❌"} ${x.ley || "Sin ley"}`,
        x.calidad ? h("span", { class: "chico" }, ` · ${x.calidad}`) : null,
        h("div", { class: "chico" }, `${x.desastre ? "🌪️ " : ""}${x.problema} · ${nombreNivel(x.nivel, x.desastre)}`)))),
    h("button", { class: "btn", onclick: () => ir(() => { est = null; }) }, "🏠 Nueva partida"),
  ];
}

function pintar() {
  let vista;
  if (!est || !est.ui || !est.ui.enJuego) vista = portada();
  else if (est.fase === "fin") vista = est.tutorial ? Tutorial.final() : finalPartida(est);
  else if (!est.ui.vioRoles) vista = quienEsQuien();
  else if (est.ui.verCiudad) vista = pantallaCiudad(est);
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
