// Reglas de CHAOS. Corre dentro del cel, sin servidor ni internet.
const ROLES = { pres: "Presidente", dip: "Diputados", sen: "Senadores" };
const ORDEN = ["pres", "dip", "sen"];
const MAXIMO = { dip: 50, sen: 20, pres: 100 };
const RECARGA = { dip: 13, sen: 6, pres: 22 };
const CUOTA_PROPONER = { dip: 2, sen: 1, pres: 5 };   // lo que cuesta presentar la ley
const INICIO_SECTOR = 60;
const DESGASTE_DIARIO = 1;   // cada sector baja esto cada día
const CASTIGO_FALLA = 6;     // extra si la ley no pasa
const CRISIS = 30;           // felicidad <= esto: se pierde
const EJEMPLAR = 85, FELIZ = 70;
const PROB_EVENTO = 50;      // % de días (desde el 2) con evento
const PROB_PETICION = 35;    // % de días sin petición en que llega una
const MAX_ABIERTOS = 5;      // problemas sin resolver que se pueden juntar
const PROB_EXTRA = 20;       // % de días (desde el 2) en que llega un segundo problema
const GOTEO = { 1: 1, 2: 1, 3: 2 };
// Periodo extraordinario (Art. 67 y 78): una 2ª ley el mismo día. Cada rol paga esta cuota extra.
const CUOTA_EXTRA = { dip: 3, sen: 1, pres: 6 };
// Parche: % de que el problema regrese días después, según lo que puso el Presidente al firmar.
const PARCHE = { 1: 50, 2: 20, 3: 0 };
// Lado malo de la ley: qué parte del daño pega según cómo salió (Básica todo, Buena la mitad, Excelente nada).
const CONTRA = { 1: 1, 2: 0.5, 3: 0 };
// Apoyo: cada cámara (y el Presidente al firmar) escoge cuánto apoyo pone.
// costo = mínimo × factor. La ley sale con el promedio del apoyo de todos.
const APOYO = {
  1: { id: 1, n: "Mínimo", factor: 1, mult: 1, calidad: "Básica" },
  2: { id: 2, n: "Buen apoyo", factor: 1.5, mult: 1.6, calidad: "Buena" },
  3: { id: 3, n: "Mucho apoyo", factor: 2, mult: 2.3, calidad: "Excelente" },
};
const DIFICULTAD = {
  facil:   { nombre: "Fácil", recarga: 1.3, texto: "Se recargan más monedas" },
  normal:  { nombre: "Normal", recarga: 1.0, texto: "Como está pensado" },
  dificil: { nombre: "Difícil", recarga: 0.7, texto: "Se recargan menos monedas" },
};
// Ánimo de cada sector según su valor. Protesta y colapso bajan extra cada día.
const ANIMO = [
  { id: "bien", min: 55, ic: "😊", n: "Bien", extra: 0 },
  { id: "molesto", min: 40, ic: "😟", n: "Molesto", extra: 0 },
  { id: "protesta", min: 25, ic: "😡", n: "Protesta", extra: 1 },
  { id: "colapso", min: -1, ic: "💀", n: "Colapso", extra: 2 },
];

const Motor = (() => {
  const recortar = x => Math.max(0, Math.min(100, x));
  const general = s => { const v = Object.values(s.sectores); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); };
  const minimo = (s, cam, doble = false) => { const b = s.ley.costo[cam]; return doble ? Math.ceil(b * 1.5) : b; };
  const costoApoyo = (min, nivel) => Math.ceil(min * APOYO[nivel].factor);
  const log = (s, texto) => { s.bitacora.push({ dia: s.dia, texto }); s.bitacora = s.bitacora.slice(-60); };
  const azar = lista => lista[Math.floor(Math.random() * lista.length)];
  const animo = v => ANIMO.find(a => v >= a.min);
  const nombreSector = k => DATOS.sectores[k].icono + " " + DATOS.sectores[k].nombre;
  const goteo = p => p.protesta ? 0 : GOTEO[p.nivel];
  // Cuánto baja el lado malo de una ley según la calidad (1 a 3).
  const danoContra = (ley, nivel) => Math.round(ley.contra.n * CONTRA[nivel]);
  // Sortea uno de los resultados de una respuesta de evento (cada uno con su p %).
  function sortearRes(lista) {
    let r = Math.random() * lista.reduce((a, x) => a + x.p, 0);
    for (const x of lista) { if (r < x.p) return x; r -= x.p; }
    return lista[0];
  }

  // Efecto secundario posible de una ley: sale de la lista del sector que más ayuda,
  // siempre el mismo para la misma ley (para que el aviso no cambie).
  function secundario(ley) {
    const principal = Object.entries(ley.efecto).sort((a, b) => b[1] - a[1])[0][0];
    const lista = DATOS.secundarios[principal];
    let n = 0; for (const c of ley.nombre) n = (n * 31 + c.charCodeAt(0)) % 9973;
    return lista[n % lista.length];
  }

  // opciones: problema (id fijo, lo usa el tutorial), dificultad, sinEventos
  function nueva(dias, nombres = {}, opciones = {}) {
    const s = {
      version: 4, dias, dia: 0, fase: "inicio", fijo: opciones.problema || null,
      dificultad: DIFICULTAD[opciones.dificultad] ? opciones.dificultad : "normal", sinEventos: !!opciones.sinEventos,
      nombres: { pres: nombres.pres || "", dip: nombres.dip || "", sen: nombres.sen || "" },
      monedas: { ...MAXIMO },
      sectores: Object.fromEntries(Object.keys(DATOS.sectores).map(k => [k, INICIO_SECTOR])),
      recientes: [], eventosUsados: [], regresos: [], largos: [], cadena: [], rechazadas: [], pendientes: [], peticion: null, ayer: null,
      abiertos: [], nuevo: null, problema: null, evento: null, eventoRes: null, elegida: null, diario: [],
      ley: null, tramite: null, resultado: null, final: null,
      bitacora: [], historial: [], stats: { aprobadas: 0, fallidas: 0, peticiones: 0 },
    };
    log(s, "Empieza la partida.");
    empezarDia(s);
    return s;
  }

  // Sortea una clave según su "probabilidad" (ej. niveles o destrucción).
  function sortear(tabla) {
    const filas = Object.entries(tabla);
    let r = Math.random() * filas.reduce((a, [, n]) => a + n.probabilidad, 0);
    for (const [k, n] of filas) { if (r < n.probabilidad) return k; r -= n.probabilidad; }
    return filas[0][0];
  }

  // Escoge el problema nuevo del día. A veces es un desastre natural (con su nivel de destrucción);
  // si no, un problema normal (leve sale más, grave sale menos). Evita los recientes y los que siguen abiertos.
  function elegirProblema(s) {
    if (s.fijo) { const p = [...DATOS.problemas, ...DATOS.desastres].find(x => x.id === s.fijo); s.fijo = null; if (p) { s.recientes = [p.id]; return p; } }
    const fuera = [...s.recientes, ...s.abiertos.map(p => p.id), ...(s.regresos || []).map(r => r.id)];
    const desastre = Math.random() * 100 < DATOS.prob_desastre;
    const lista = desastre ? DATOS.desastres : DATOS.problemas;
    const nivel = sortear(desastre ? DATOS.destruccion : DATOS.niveles);
    let opciones = lista.filter(p => String(p.nivel) === nivel && !fuera.includes(p.id));
    if (!opciones.length) opciones = lista.filter(p => !fuera.includes(p.id));
    const p = azar(opciones);
    s.recientes = [...s.recientes, p.id].slice(-5);
    return p;
  }

  // Aplica cambios a sectores ("todos" = a cada uno) y monedas. Devuelve lo que cambió.
  function aplicar(s, efecto = {}, monedas = {}, out = null) {
    const cambios = {};
    for (const [k, v] of Object.entries(efecto)) {
      const lista = k === "todos" ? Object.keys(s.sectores) : [k];
      for (const x of lista) { s.sectores[x] = recortar(s.sectores[x] + v); cambios[x] = (cambios[x] || 0) + v; }
    }
    for (const [r, v] of Object.entries(monedas)) {
      const antes = s.monedas[r];
      s.monedas[r] = Math.max(0, Math.min(MAXIMO[r], s.monedas[r] + v));
      if (out) out[r] = (out[r] || 0) + s.monedas[r] - antes;
    }
    return cambios;
  }
  // Diferencia de monedas entre dos momentos.
  const resta = (antes, ahora) => Object.fromEntries(Object.keys(ahora).map(r => [r, ahora[r] - ((antes || {})[r] ?? ahora[r])]));
  const hayAlgo = m => Object.values(m || {}).some(v => v);
  // Anota un movimiento de monedas del día (para el diario de mañana).
  function cuenta(s, txt, m) { if (hayAlgo(m)) (s.cuentas = s.cuentas || []).push({ txt, m }); }
  const sumar = (a, b) => { const c = { ...a }; for (const [k, v] of Object.entries(b || {})) c[k] = (c[k] || 0) + v; return c; };

  function nuevaPeticion(s) {
    const sectores = Object.keys(s.sectores);
    const bajo = sectores.slice().sort((a, b) => s.sectores[a] - s.sectores[b])[Math.floor(Math.random() * 3)];
    const premio = azar(DATOS.premios);
    const tipo = azar(["subir", "subir", "excelente", "sector"]);
    if (tipo === "subir") {
      const meta = Math.min(95, s.sectores[bajo] + 12);
      return { tipo, sector: bajo, meta, hasta: s.dia + 3, premio,
        texto: `Los de ${nombreSector(bajo)} piden: «¡Súbannos a ${meta}!»`, plazo: "3 días" };
    }
    if (tipo === "excelente") return { tipo, hasta: s.dia + 3, premio,
      texto: "Un periódico reta al gobierno: «A ver si publican una ley Excelente» (las 2 cámaras y el Presidente con mucho apoyo)", plazo: "3 días" };
    return { tipo, sector: bajo, hasta: s.dia + 2, premio,
      texto: `Los de ${nombreSector(bajo)} piden una ley que los ayude`, plazo: "2 días" };
  }

  function revisarPeticion(s, calidad) {
    const p = s.peticion;
    if (!p) return null;
    const ok = p.tipo === "subir" ? s.sectores[p.sector] >= p.meta
      : p.tipo === "excelente" ? calidad === "Excelente"
      : !!(calidad && s.ley && s.ley.efecto[p.sector] > 0);
    if (!ok) return null;
    const m = {};
    const cambios = aplicar(s, p.premio.efecto, p.premio.monedas, m);
    cuenta(s, "📣 Premio de la petición", m);
    s.peticion = null; s.stats.peticiones += 1;
    log(s, `📣 ¡Petición cumplida! Premio: ${p.premio.texto}.`);
    return { texto: p.premio.texto, cambios, monedas: m };
  }

  function empezarDia(s) {
    s.dia += 1;
    const d = [];
    s.monedasHoy = s.recargaHoy ? [{ txt: "☀️ Recarga del día", m: s.recargaHoy }] : [];
    s.recargaHoy = null;
    // 1. Cómo les fue ayer
    if (s.dia === 1) d.push("Primer día de su gobierno. Toda la ciudad está viendo qué van a hacer.");
    else if (s.ayer && s.ayer.ok) d.push(`Ayer se publicó «${s.ayer.ley}» (${s.ayer.calidad}). ${azar(DATOS.diario.bien)}`);
    else if (s.ayer) d.push(`Ayer no pasó ninguna ley. ${azar(DATOS.diario.mal)}`);
    // 2. Consecuencias de decisiones de otros días
    for (const p of s.pendientes.filter(p => p.dia === s.dia)) {
      const m = {};
      const c = aplicar(s, p.efecto, p.monedas, m);
      if (hayAlgo(m)) s.monedasHoy.push({ txt: "⏰ Consecuencia de una decisión", m });
      d.push("⏰ " + p.texto + texCambios(c, m));
      log(s, "⏰ " + p.texto);
    }
    s.pendientes = s.pendientes.filter(p => p.dia > s.dia);
    // 2b. Efectos que duran varios días
    for (const l of s.largos || []) {
      const c = aplicar(s, l.efecto);
      d.push(`📆 ${l.texto}${texCambios(c)}${l.hasta > s.dia ? ` · sigue ${l.hasta - s.dia} día${l.hasta - s.dia > 1 ? "s" : ""} más` : " · último día"}`);
    }
    s.largos = (s.largos || []).filter(l => l.hasta > s.dia);
    // 2c. Parches que no aguantaron: el problema regresa
    for (const r of (s.regresos || []).filter(r => r.dia <= s.dia)) {
      const p = [...DATOS.problemas, ...DATOS.desastres].find(x => x.id === r.id);
      if (!p || s.abiertos.some(x => x.id === p.id)) continue;
      const danos = p.danos || { [p.sector]: DATOS.niveles[p.nivel].golpe };
      const golpe = Object.values(danos).reduce((a, b) => a + b, 0);
      s.abiertos.push({ ...p, danos, golpe, desde: s.dia, regreso: true });
      for (const k in danos) s.sectores[k] = recortar(s.sectores[k] - danos[k]);
      d.push(`🩹 El parche no aguantó: regresó «${p.titulo}»${texCambios(Object.fromEntries(Object.entries(danos).map(([k, v]) => [k, -v])))}.`);
      log(s, `🩹 Regresó: ${p.titulo}.`);
    }
    s.regresos = (s.regresos || []).filter(r => r.dia > s.dia);
    // 3. Desgaste y ánimo: los sectores en protesta o colapso bajan extra
    for (const k in s.sectores) {
      const a = animo(s.sectores[k]);
      s.sectores[k] = recortar(s.sectores[k] - DESGASTE_DIARIO - a.extra);
      if (a.extra) d.push(`${a.ic} ${nombreSector(k)} está en ${a.n.toLowerCase()}: baja ${a.extra} extra cada día hasta que lo atiendan.`);
    }
    // 3b. Sectores en protesta: su gente protesta y eso se vuelve un problema con sus propias leyes
    for (const k in s.sectores) {
      const abierta = s.abiertos.find(p => p.protesta && p.sector === k);
      if (abierta && s.sectores[k] >= ANIMO[0].min) {
        s.abiertos = s.abiertos.filter(p => p !== abierta);
        d.push(`😌 Los de ${nombreSector(k)} ya se calmaron y dejaron de protestar.`);
      } else if (!abierta && s.sectores[k] < ANIMO[1].min && DATOS.protestas[k]) {
        const pr = DATOS.protestas[k];
        s.abiertos.push({ id: "protesta_" + k, protesta: true, nivel: 2, sector: k, icono: pr.icono,
          titulo: `Los de ${DATOS.sectores[k].nombre} protestan`, texto: pr.texto, leyes: pr.leyes, danos: {}, golpe: 0, desde: s.dia });
        d.push(`📢 Los de ${nombreSector(k)} salieron a protestar. Ahora es un problema con sus propias leyes para calmarlos.`);
        log(s, `📢 Protesta de ${DATOS.sectores[k].nombre}.`);
      }
    }
    // 4. Los problemas que siguen sin resolver le siguen bajando a su sector
    const gotean = s.abiertos.filter(p => goteo(p) && p.desde < s.dia);
    if (gotean.length) {
      for (const p of gotean) s.sectores[p.sector] = recortar(s.sectores[p.sector] - goteo(p));
      d.push("🔥 Siguen sin resolver: " + gotean.map(p => `${p.icono} ${p.titulo} (${DATOS.sectores[p.sector].icono} −${goteo(p)})`).join(", ") + ".");
    }
    // 5. Problema nuevo del día (y a veces uno más)
    const llegar = () => {
      const p = elegirProblema(s);
      const danos = p.danos || { [p.sector]: DATOS.niveles[p.nivel].golpe };
      const golpe = Object.values(danos).reduce((a, b) => a + b, 0);
      const nuevo = { ...p, danos, golpe, desde: s.dia };
      s.abiertos.push(nuevo);
      for (const k in danos) s.sectores[k] = recortar(s.sectores[k] - danos[k]);
      const nivelTxt = p.desastre ? DATOS.destruccion[p.nivel].nombre : DATOS.niveles[p.nivel].nombre;
      log(s, `Día ${s.dia}: ${p.desastre ? "🌪️ " : ""}${p.titulo} (${nivelTxt}). ` +
        Object.entries(danos).map(([k, v]) => `${DATOS.sectores[k].nombre} −${v}`).join(", ") + ".");
      return nuevo;
    };
    s.nuevo = llegar();
    s.extra = null;
    if (!s.sinEventos && s.dia >= 2 && Math.random() * 100 < PROB_EXTRA) {
      s.extra = llegar();
      d.push(`🚨 ¡Hoy llegaron 2 problemas! Solo pueden hacer una ley al día: escojan cuál atender.`);
    }
    while (s.abiertos.length > MAX_ABIERTOS) {
      const viejo = s.abiertos.shift();
      d.push(`😮‍💨 La gente se cansó de esperar y aprendió a vivir con «${viejo.titulo}». Ya no se puede resolver.`);
    }
    // 6. Petición de los ciudadanos (misión extra, sin castigo)
    if (s.peticion && s.dia > s.peticion.hasta) { d.push("📣 Se venció la petición. No pasa nada, pero se perdieron el premio."); s.peticion = null; }
    if (!s.peticion && !s.sinEventos && s.dia >= 2 && Math.random() * 100 < PROB_PETICION) {
      s.peticion = nuevaPeticion(s);
      d.push(`📣 Nueva petición: ${s.peticion.texto}. Tienen ${s.peticion.plazo}. Premio: ${s.peticion.premio.texto}.`);
      log(s, "📣 Petición: " + s.peticion.texto);
    }
    // 7. Chisme del día
    if (s.dia > 1) d.push("🗞️ " + azar(general(s) >= 55 ? DATOS.diario.chismes : DATOS.diario.chismesMal));
    // 8. Evento con decisión
    s.evento = null; s.eventoRes = null;
    const toca = (s.cadena || []).find(c => c.dia <= s.dia);
    if (toca) {
      s.cadena = s.cadena.filter(c => c !== toca);
      s.evento = DATOS.eventos.find(e => e.id === toca.id);
    } else if (!s.sinEventos && s.dia >= 2 && Math.random() * 100 < PROB_EVENTO) {
      const sueltos = DATOS.eventos.filter(e => !e.cadena);
      let libres = sueltos.filter(e => !s.eventosUsados.includes(e.id));
      if (!libres.length) { s.eventosUsados = []; libres = sueltos; }
      s.evento = azar(libres); s.eventosUsados.push(s.evento.id);
    }
    s.diario = d;
    s.problema = s.nuevo;
    s.extraHoy = false; s.resultadoPrevio = null; s.antesLey = null; s.rechazadas = []; s.aviso = null;
    s.cuentas = []; s.inicioDia = { ...s.monedas };
    s.ley = null; s.tramite = null; s.resultado = null; s.elegida = null;
    s.fase = "diario";
    revisarCrisis(s);
  }

  function texCambios(c, m = {}) {
    const t = [...Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${DATOS.sectores[k].icono} ${v > 0 ? "+" : ""}${v}`),
      ...Object.entries(m).filter(([, v]) => v).map(([r, v]) => `${{ pres: "💵", dip: "👥", sen: "🎩" }[r]} ${v > 0 ? "+" : ""}${v}`)].join(" ");
    return t ? ` (${t})` : "";
  }

  function revisarCrisis(s) {
    if (general(s) <= CRISIS) { terminar(s, "crisis"); return true; }
    return false;
  }

  function terminar(s, tipo) {
    const g = general(s);
    if (!tipo) tipo = g >= EJEMPLAR ? "ejemplar" : g >= FELIZ ? "feliz" : "enpie";
    s.final = { tipo, felicidad: g };
    s.fase = "fin";
    log(s, "Fin de la partida.");
  }

  function fracaso(s, motivo) {
    const p = s.problema;
    s.sectores[p.sector] = recortar(s.sectores[p.sector] - CASTIGO_FALLA);
    s.stats.fallidas += 1;
    s.resultado = { ok: false, motivo, ley: s.ley && s.ley.nombre, cambios: { [p.sector]: -CASTIGO_FALLA },
      falla: { [p.sector]: -CASTIGO_FALLA }, gasto: s.antesLey ? resta(s.antesLey, s.monedas) : {} };
    s.ayer = { ok: false };
    s.historial.push({ dia: s.dia, problema: p.titulo, nivel: p.nivel, desastre: !!p.desastre, ley: s.ley && s.ley.nombre, ok: false });
    s.fase = "resultado";
    log(s, `La ley no pasó: ${motivo}`);
    revisarCrisis(s);
  }

  // La ley se cae: lo gastado se pierde, pero pueden escoger otra ley hoy (la misma ya no).
  function rechazo(s, motivo) {
    s.rechazadas.push(s.problema.id + ":" + s.elegida);
    s.stats.fallidas += 1;
    s.historial.push({ dia: s.dia, problema: s.problema.titulo, nivel: s.problema.nivel, desastre: !!s.problema.desastre, ley: s.ley.nombre, ok: false });
    log(s, `❌ ${s.ley.nombre}: ${motivo}`);
    s.aviso = `❌ ${motivo} Lo que gastaron ya no regresa. Pueden escoger otra ley o terminar el día.`;
    s.ley = null; s.tramite = null; s.elegida = null; s.antesLey = null;
    s.fase = "elegir";
  }

  // Calidad = promedio del apoyo que puso cada quien (1 a 3), redondeado.
  function calidadDe(t, ley) {
    // Como en la realidad: lo que ponen las 2 cámaras se suma (cada una aporta la mitad) y decide
    // cuánto ayuda y cuánto perjudica la ley. Lo que pone el Presidente al firmar decide si se aplica
    // bien (si no le pone dinero, es un parche y el problema puede regresar).
    const a = t.apoyo || {};
    const sen = a.sen || 1, dip = (ley && ley.tipo === "senado") ? sen : (a.dip || 1);
    const pres = a.pres || ((ley && ley.tipo === "senado") ? sen : 1);
    const mult = (APOYO[dip].mult + APOYO[sen].mult) / 2;
    const cf = (CONTRA[dip] + CONTRA[sen]) / 2;
    const prom = (dip + sen) / 2;
    const calidad = prom >= 3 ? "Excelente" : prom >= 2 ? "Buena" : "Básica";
    return { dip, sen, pres, mult, cf, parche: PARCHE[pres], calidad };
  }

  function publicar(s) {
    const t = s.tramite;
    const ap = calidadDe(t, s.ley);
    const mult = ap.mult;
    let cambios = {};
    for (const [k, v] of Object.entries(s.ley.efecto)) {
      const d = v > 0 ? Math.round(v * mult) : v;   // lo malo no se multiplica
      s.sectores[k] = recortar(s.sectores[k] + d);
      cambios[k] = d;
    }
    const base = { ...cambios };
    const gasto = s.antesLey ? resta(s.antesLey, s.monedas) : {};
    // Lado malo de la ley: pega según la calidad
    let contra = null;
    const dc = Math.round(s.ley.contra.n * ap.cf);
    if (dc) {
      const k = s.ley.contra.sector;
      s.sectores[k] = recortar(s.sectores[k] - dc);
      cambios[k] = (cambios[k] || 0) - dc;
      contra = { [k]: -dc };
    }
    // Efecto secundario: puede pasar o no, según su probabilidad
    const sec = secundario(s.ley);
    let secRes = null;
    if (!t.sinSecundario && Math.random() * 100 < sec.prob) {
      const c = aplicar(s, sec.efecto);
      cambios = sumar(cambios, c);
      secRes = { texto: sec.texto, cambios: c };
      log(s, `🎲 Efecto secundario: ${sec.texto}${texCambios(c)}`);
    }
    s.abiertos = s.abiertos.filter(p => p.id !== s.problema.id);   // problema resuelto
    // Parche: si la ley salió floja, el problema puede regresar en 2 a 4 días
    if (!s.problema.protesta && Math.random() * 100 < ap.parche) s.regresos.push({ id: s.problema.id, dia: s.dia + 2 + Math.floor(Math.random() * 3) });
    s.stats.aprobadas += 1;
    s.resultado = { ok: true, ley: s.ley.nombre, tipo: s.ley.tipo, calidad: ap.calidad, apoyo: { dip: ap.dip, sen: ap.sen, pres: ap.pres },
      senadoSolo: s.ley.tipo === "senado", vetoSuperado: !!(t.veto && !t.apoyo.pres), cambios, base, gasto, contra,
      contraPor: s.ley.contra.por, parche: ap.parche, secundario: secRes, sinSecundario: !secRes, conCambios: !!t.sinSecundario };
    const pr = revisarPeticion(s, ap.calidad === "Excelente" && ap.pres === 3 ? "Excelente" : ap.calidad);
    if (pr) { s.resultado.premio = pr.texto; s.resultado.premioCambios = pr.cambios; s.resultado.premioMonedas = pr.monedas;
      s.resultado.cambios = sumar(s.resultado.cambios, pr.cambios); }
    s.ayer = { ok: true, ley: s.ley.nombre, calidad: ap.calidad };
    s.historial.push({ dia: s.dia, problema: s.problema.titulo, nivel: s.problema.nivel, desastre: !!s.problema.desastre, ley: s.ley.nombre, ok: true, calidad: ap.calidad });
    s.fase = "resultado";
    log(s, `${s.ley.nombre} ${s.ley.tipo === "senado" ? "aprobada por el Senado" : "publicada"}. Calidad: ${ap.calidad}.`);
    revisarCrisis(s);
  }

  function recargar(s) {
    const g = general(s);
    const factor = (g >= FELIZ ? 1.25 : g < 40 ? 0.7 : 1.0) * DIFICULTAD[s.dificultad].recarga;
    for (const c in s.monedas) s.monedas[c] = Math.min(MAXIMO[c], s.monedas[c] + Math.round(RECARGA[c] * factor));
  }

  const camaraDeFase = s => {
    const t = s.tramite || {};
    return { camara1: t.primera, senado: "sen", camara2: t.segunda, cambios: t.primera }[s.fase];
  };

  // En qué cámara empieza la ley según quién la presenta (Art. 71 y 72).
  function camaraInicial(ley, quien, camara) {
    if (ley.tipo === "senado") return "sen";
    if (ley.tipo === "diputados") return "dip";       // impuestos: siempre Diputados
    if (quien === "pres") return camara === "sen" ? "sen" : "dip";
    return quien;
  }

  // ¿A quién le toca? (para la pantalla de "pásale el cel"). null = todos juntos.
  function turno(s) {
    if (s.fase === "evento") return s.evento.quien;
    if (["camara1", "camara2", "cambios", "senado"].includes(s.fase)) return camaraDeFase(s);
    if (s.fase === "firma") return "pres";
    if (s.fase === "veto") return ["dip", "sen"].find(c => s.tramite.veto[c] == null);
    return null;
  }

  // Paga el apoyo elegido (1 a 3). Devuelve error o null.
  function pagarApoyo(s, rol, nivel) {
    if (!APOYO[nivel]) return "¿Cuánto apoyo?";
    const costo = costoApoyo(minimo(s, rol), nivel);
    if (costo > s.monedas[rol]) return "No te alcanza para ese apoyo.";
    s.monedas[rol] -= costo; s.tramite.niveles.push(nivel); s.tramite.apoyo[rol] = nivel;
    return null;
  }

  // ¿Se puede abrir un periodo extraordinario? true o el motivo por el que no.
  function puedeExtra(s) {
    if (s.extraHoy) return "Ya hubo periodo extraordinario hoy.";
    if (!s.abiertos.length) return "No hay problemas pendientes.";
    const falta = ORDEN.find(r => s.monedas[r] < CUOTA_EXTRA[r]);
    if (falta) return `A ${ROLES[falta]} no le alcanza para el periodo extraordinario.`;
    return true;
  }

  // Ejecuta una acción. Devuelve un texto de error o null si salió bien.
  function accion(s, rol, a) {
    const tipo = a.tipo, fase = s.fase;

    if (fase === "diario" && tipo === "continuar") { s.fase = s.evento ? "evento" : "elegir"; return null; }

    if (fase === "evento" && tipo === "decidir") {
      if (rol !== s.evento.quien) return "Este evento no te toca.";
      const op = sortearRes(a.si ? s.evento.si : s.evento.no);
      const m = {};
      const cambios = aplicar(s, op.efecto, op.monedas, m);
      if (op.largo) s.largos.push({ hasta: s.dia + op.largo.dias, texto: op.largo.texto, efecto: op.largo.efecto });
      if (op.sigue) s.cadena.push({ id: op.sigue.id, dia: s.dia + op.sigue.dias });
      cuenta(s, `${s.evento.icono} Decisión: ${s.evento.titulo} (${a.si ? "Sí" : "No"})`, m);
      if (op.despues) s.pendientes.push({ dia: s.dia + op.despues.dias, texto: op.despues.texto, efecto: op.despues.efecto || {}, monedas: op.despues.monedas || {} });
      s.eventoRes = { si: !!a.si, texto: op.texto, cambios, monedas: m, despues: !!op.despues, largo: op.largo || null, sigue: !!op.sigue };
      log(s, `${s.evento.icono} ${s.evento.titulo}: ${a.si ? "Sí" : "No"}. ${op.texto}`);
      s.fase = "evento_res";
      revisarCrisis(s);
      return null;
    }
    if (fase === "evento_res" && tipo === "continuar") { s.fase = "elegir"; return null; }

    if (fase === "elegir") {
      if (tipo === "dejar" && s.extraHoy) {   // en periodo extraordinario: terminar el día sin otra ley
        if (s.rechazadas.length === s.rechazosAntesExtra) {   // no hubo sesión: se regresa la cuota
          for (const r in CUOTA_EXTRA) s.monedas[r] += CUOTA_EXTRA[r];
          s.cuentas = (s.cuentas || []).filter(c => !c.extra);
        }
        s.aviso = null;
        s.resultado = s.resultadoPrevio; s.fase = "resultado"; return null;
      }
      if (tipo === "dejar" && s.rechazadas.length) {   // ya intentaron hoy: no hay castigo extra
        s.ley = null; s.antesLey = null; s.aviso = null;
        s.resultado = { ok: false, motivo: "Hoy no salió ninguna ley. Los problemas siguen ahí.", ley: null, cambios: {} };
        s.ayer = { ok: false }; s.fase = "resultado"; return null;
      }
      if (tipo === "dejar") { s.problema = s.nuevo; s.ley = null; s.antesLey = null; fracaso(s, "nadie propuso una ley."); return null; }
      if (tipo === "elegir") {
        const p = s.abiertos.find(x => x.id === (a.problema || s.nuevo.id));
        if (!p || !p.leyes[a.ley]) return "Ley inválida.";
        if (s.rechazadas.includes(p.id + ":" + a.ley)) return "Esa ley ya la rechazaron hoy.";
        s.aviso = null;
        s.problema = p; s.elegida = a.ley; s.antesLey = { ...s.monedas }; s.fase = "presentar"; return null;
      }
    }

    if (fase === "presentar") {
      if (tipo === "volver") { s.fase = "elegir"; return null; }
      if (tipo === "presentar") {
        const quien = a.quien, ley = s.problema.leyes[s.elegida];
        if (!ORDEN.includes(quien)) return "¿Quién la presenta?";
        const cuota = CUOTA_PROPONER[quien];
        if (s.monedas[quien] < cuota) return `A ${ROLES[quien]} no le alcanza para presentarla.`;
        s.monedas[quien] -= cuota;
        s.ley = ley;
        s.tramite = { propuso: quien, niveles: [], apoyo: {}, modificada: false };
        const primera = camaraInicial(ley, quien, a.camara);
        s.tramite.primera = primera;
        if (ley.tipo === "senado") s.fase = "senado";
        else { s.tramite.segunda = primera === "dip" ? "sen" : "dip"; s.fase = "camara1"; }
        log(s, `${ROLES[quien]} presenta: ${ley.nombre}. Empieza en ${primera === "dip" ? "Diputados" : "el Senado"}.`);
        return null;
      }
    }

    if (["camara1", "camara2", "senado", "cambios"].includes(fase)) {
      const cam = camaraDeFase(s), t = s.tramite;
      if (rol !== cam) return "No es el turno de esta cámara.";
      if (tipo === "votar") {
        if (fase === "cambios") {           // aceptar los cambios cuesta la mitad del mínimo
          const req = Math.ceil(minimo(s, cam) / 2);
          if (req > s.monedas[cam]) return "No te alcanza.";
          s.monedas[cam] -= req; s.fase = "firma";
          log(s, `${ROLES[cam]} acepta los cambios.`);
          return null;
        }
        const err = pagarApoyo(s, cam, a.nivel);
        if (err) return err;
        if (a.cambios && fase === "camara2") {
          t.modificada = true; t.sinSecundario = true; s.fase = "cambios";
          log(s, `${ROLES[cam]} la aprueba con cambios (sin efecto secundario); regresa a ${ROLES[t.primera]}.`);
          return null;
        }
        log(s, `${ROLES[cam]} la aprueba con ${APOYO[a.nivel].n.toLowerCase()}.`);
        if (fase === "senado") publicar(s);
        else s.fase = fase === "camara1" ? "camara2" : "firma";
        return null;
      }
      if (tipo === "rechazar") { rechazo(s, `${ROLES[cam]} rechazó la ley.`); return null; }
    }

    if (fase === "firma" && rol === "pres") {
      if (tipo === "firmar") {
        const err = pagarApoyo(s, "pres", a.nivel);
        if (err) return err;
        log(s, `El Presidente firma la ley y la publica.`);
        publicar(s);
        return null;
      }
      if (tipo === "vetar") {
        s.tramite.veto = { dip: null, sen: null };
        s.fase = "veto";
        log(s, "El Presidente pone veto: regresa la ley.");
        return null;
      }
    }

    if (fase === "veto" && (rol === "dip" || rol === "sen")) {
      const v = s.tramite.veto;
      if (v[rol] != null) return "Esta cámara ya decidió.";
      if (tipo === "aceptar_veto") { rechazo(s, `${ROLES[rol]} aceptó el veto del Presidente.`); return null; }
      if (tipo === "superar") {
        const req = minimo(s, rol, true);
        if (req > s.monedas[rol]) return `Para ganarle al veto necesitas ${req}.`;
        s.monedas[rol] -= req; v[rol] = req;
        log(s, `${ROLES[rol]} vota contra el veto.`);
        if (Object.values(v).every(x => x != null)) { log(s, "Le ganaron al veto: la ley se publica."); publicar(s); }
        return null;
      }
    }

    if (tipo === "extraordinario" && fase === "resultado") {
      const e = puedeExtra(s);
      if (e !== true) return e;
      for (const r in CUOTA_EXTRA) s.monedas[r] -= CUOTA_EXTRA[r];
      cuenta(s, "🏛️ Periodo extraordinario", Object.fromEntries(Object.entries(CUOTA_EXTRA).map(([r, v]) => [r, -v])));
      s.cuentas[s.cuentas.length - 1].extra = true;
      s.extraHoy = true; s.resultadoPrevio = s.resultado; s.rechazosAntesExtra = s.rechazadas.length;
      s.ley = null; s.tramite = null; s.resultado = null; s.elegida = null;
      s.fase = "elegir";
      log(s, "🏛️ Periodo extraordinario: el Congreso se reúne para hacer otra ley hoy.");
      return null;
    }

    if (tipo === "siguiente" && fase === "resultado") {
      if (s.dia >= s.dias) terminar(s);
      else {
        const fin = { ...s.monedas };
        const otras = {};
        for (const c of s.cuentas || []) for (const r in c.m) otras[r] = (otras[r] || 0) + c.m[r];
        const leyes = Object.fromEntries(Object.entries(resta(s.inicioDia, fin)).map(([r, v]) => [r, v - (otras[r] || 0)]));
        s.resumenAyer = { cuentas: [...(s.cuentas || []), ...(hayAlgo(leyes) ? [{ txt: "📜 Lo que gastaron en leyes", m: leyes }] : [])] };
        recargar(s);
        s.recargaHoy = resta(fin, s.monedas);
        empezarDia(s);
      }
      return null;
    }
    return "Ahora no se puede hacer eso.";
  }

  return { nueva, accion, turno, general, minimo, animo, camaraInicial, costoApoyo, secundario, calidadDe, goteo, puedeExtra, danoContra };
})();
