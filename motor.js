// Reglas de CHAOS. Corre dentro del cel, sin servidor ni internet.
const ROLES = { pres: "Presidente", dip: "Diputados", sen: "Senadores" };
const ORDEN = ["pres", "dip", "sen"];
const MAXIMO = { dip: 50, sen: 20, pres: 100 };
const RECARGA = { dip: 12, sen: 5, pres: 20 };
const CUOTA_PROPONER = { dip: 2, sen: 1, pres: 5 };   // lo que cuesta presentar la ley
const INICIO_SECTOR = 60;
const DESGASTE_DIARIO = 1;   // cada sector baja esto cada día
const CASTIGO_FALLA = 6;     // extra si la ley no pasa
const CRISIS = 30;           // felicidad <= esto: se pierde
const EJEMPLAR = 85, FELIZ = 70;
const PROB_EVENTO = 50;      // % de días (desde el 2) con evento
const PROB_PETICION = 35;    // % de días sin petición en que llega una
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
  const log = (s, texto) => { s.bitacora.push({ dia: s.dia, texto }); s.bitacora = s.bitacora.slice(-60); };
  const azar = lista => lista[Math.floor(Math.random() * lista.length)];
  const animo = v => ANIMO.find(a => v >= a.min);
  const nombreSector = k => DATOS.sectores[k].icono + " " + DATOS.sectores[k].nombre;

  // opciones: problema (id fijo, lo usa el tutorial), dificultad, sinEventos
  function nueva(dias, nombres = {}, opciones = {}) {
    const s = {
      version: 2, dias, dia: 0, fase: "inicio", fijo: opciones.problema || null,
      dificultad: DIFICULTAD[opciones.dificultad] ? opciones.dificultad : "normal", sinEventos: !!opciones.sinEventos,
      nombres: { pres: nombres.pres || "", dip: nombres.dip || "", sen: nombres.sen || "" },
      monedas: { ...MAXIMO },
      sectores: Object.fromEntries(Object.keys(DATOS.sectores).map(k => [k, INICIO_SECTOR])),
      recientes: [], eventosUsados: [], pendientes: [], peticion: null, ayer: null,
      problema: null, evento: null, eventoRes: null, elegida: null, diario: [],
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

  // Escoge el problema del día. A veces es un desastre natural (con su nivel de destrucción);
  // si no, un problema normal (leve sale más, grave sale menos). Evita los que salieron hace poco.
  function elegirProblema(s) {
    if (s.fijo) { const p = [...DATOS.problemas, ...DATOS.desastres].find(x => x.id === s.fijo); s.fijo = null; if (p) { s.recientes = [p.id]; return p; } }
    const desastre = Math.random() * 100 < DATOS.prob_desastre;
    const lista = desastre ? DATOS.desastres : DATOS.problemas;
    const nivel = sortear(desastre ? DATOS.destruccion : DATOS.niveles);
    let opciones = lista.filter(p => String(p.nivel) === nivel && !s.recientes.includes(p.id));
    if (!opciones.length) opciones = lista.filter(p => !s.recientes.includes(p.id));
    const p = azar(opciones);
    s.recientes = [...s.recientes, p.id].slice(-5);
    return p;
  }

  // Aplica cambios a sectores ("todos" = a cada uno) y monedas. Devuelve lo que cambió.
  function aplicar(s, efecto = {}, monedas = {}) {
    const cambios = {};
    for (const [k, v] of Object.entries(efecto)) {
      const lista = k === "todos" ? Object.keys(s.sectores) : [k];
      for (const x of lista) { s.sectores[x] = recortar(s.sectores[x] + v); cambios[x] = (cambios[x] || 0) + v; }
    }
    for (const [r, v] of Object.entries(monedas)) s.monedas[r] = Math.max(0, Math.min(MAXIMO[r], s.monedas[r] + v));
    return cambios;
  }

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
      texto: "Un periódico reta al gobierno: «A ver si publican una ley Excelente»", plazo: "3 días" };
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
    aplicar(s, p.premio.efecto, p.premio.monedas);
    s.peticion = null; s.stats.peticiones += 1;
    log(s, `📣 ¡Petición cumplida! Premio: ${p.premio.texto}.`);
    return p.premio.texto;
  }

  function empezarDia(s) {
    s.dia += 1;
    const d = [];
    // 1. Cómo les fue ayer
    if (s.dia === 1) d.push("Primer día de su gobierno. Toda la ciudad está viendo qué van a hacer.");
    else if (s.ayer && s.ayer.ok) d.push(`Ayer se publicó «${s.ayer.ley}» (${s.ayer.calidad}). ${azar(DATOS.diario.bien)}`);
    else if (s.ayer) d.push(`Ayer no pasó ninguna ley. ${azar(DATOS.diario.mal)}`);
    // 2. Consecuencias de decisiones de otros días
    for (const p of s.pendientes.filter(p => p.dia === s.dia)) {
      const c = aplicar(s, p.efecto, p.monedas);
      d.push("⏰ " + p.texto + texCambios(c));
      log(s, "⏰ " + p.texto);
    }
    s.pendientes = s.pendientes.filter(p => p.dia > s.dia);
    // 3. Desgaste y ánimo: los sectores en protesta o colapso bajan extra
    for (const k in s.sectores) {
      const a = animo(s.sectores[k]);
      s.sectores[k] = recortar(s.sectores[k] - DESGASTE_DIARIO - a.extra);
      if (a.extra) d.push(`${a.ic} ${nombreSector(k)} está en ${a.n.toLowerCase()}: baja ${a.extra} extra cada día hasta que lo atiendan.`);
    }
    // 4. Problema del día
    const p = elegirProblema(s);
    const danos = p.danos || { [p.sector]: DATOS.niveles[p.nivel].golpe };
    const golpe = Object.values(danos).reduce((a, b) => a + b, 0);
    s.problema = { ...p, danos, golpe };
    for (const k in danos) s.sectores[k] = recortar(s.sectores[k] - danos[k]);
    // 5. Petición de los ciudadanos (misión extra, sin castigo)
    if (s.peticion && s.dia > s.peticion.hasta) { d.push("📣 Se venció la petición. No pasa nada, pero se perdieron el premio."); s.peticion = null; }
    if (!s.peticion && !s.sinEventos && s.dia >= 2 && Math.random() * 100 < PROB_PETICION) {
      s.peticion = nuevaPeticion(s);
      d.push(`📣 Nueva petición: ${s.peticion.texto}. Tienen ${s.peticion.plazo}. Premio: ${s.peticion.premio.texto}.`);
      log(s, "📣 Petición: " + s.peticion.texto);
    }
    // 6. Chisme del día
    if (s.dia > 1) d.push("🗞️ " + azar(general(s) >= 55 ? DATOS.diario.chismes : DATOS.diario.chismesMal));
    // 7. Evento con decisión
    s.evento = null; s.eventoRes = null;
    if (!s.sinEventos && s.dia >= 2 && Math.random() * 100 < PROB_EVENTO) {
      let libres = DATOS.eventos.filter(e => !s.eventosUsados.includes(e.id));
      if (!libres.length) { s.eventosUsados = []; libres = DATOS.eventos; }
      s.evento = azar(libres); s.eventosUsados.push(s.evento.id);
    }
    s.diario = d;
    s.ley = null; s.tramite = null; s.resultado = null; s.elegida = null;
    s.fase = "diario";
    const nivelTxt = p.desastre ? DATOS.destruccion[p.nivel].nombre : DATOS.niveles[p.nivel].nombre;
    log(s, `Día ${s.dia}: ${p.desastre ? "🌪️ " : ""}${p.titulo} (${nivelTxt}). ` +
      Object.entries(danos).map(([k, v]) => `${DATOS.sectores[k].nombre} −${v}`).join(", ") + ".");
    revisarCrisis(s);
  }

  function texCambios(c) {
    const t = Object.entries(c).filter(([, v]) => v).map(([k, v]) => `${DATOS.sectores[k].icono} ${v > 0 ? "+" : ""}${v}`).join(" ");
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
    s.resultado = { ok: false, motivo, ley: s.ley && s.ley.nombre, cambios: { [p.sector]: -CASTIGO_FALLA } };
    s.ayer = { ok: false };
    s.historial.push({ dia: s.dia, problema: p.titulo, nivel: p.nivel, desastre: !!p.desastre, ley: s.ley && s.ley.nombre, ok: false });
    s.fase = "resultado";
    log(s, `La ley no pasó: ${motivo}`);
    revisarCrisis(s);
  }

  function publicar(s) {
    const t = s.tramite;
    const gastado = Object.values(t.gastado).reduce((a, b) => a + b, 0);
    const minimos = Object.values(t.minimos).reduce((a, b) => a + b, 0) || 1;
    const razon = gastado / minimos;
    let calidad, mult;
    if (razon >= 1.5) [calidad, mult] = ["Excelente", 2.5];
    else if (razon >= 1.25) [calidad, mult] = ["Buena", 1.5];
    else [calidad, mult] = ["Básica", 1.0];
    if (t.modificada) mult += 0.25;
    const cambios = {};
    for (const [k, v] of Object.entries(s.ley.efecto)) {
      const d = v > 0 ? Math.round(v * mult) : v;   // lo malo no se multiplica
      s.sectores[k] = recortar(s.sectores[k] + d);
      cambios[k] = d;
    }
    s.stats.aprobadas += 1;
    s.resultado = { ok: true, ley: s.ley.nombre, calidad, razon: Math.round(razon * 100) / 100, cambios };
    s.resultado.premio = revisarPeticion(s, calidad);
    s.ayer = { ok: true, ley: s.ley.nombre, calidad };
    s.historial.push({ dia: s.dia, problema: s.problema.titulo, nivel: s.problema.nivel, desastre: !!s.problema.desastre, ley: s.ley.nombre, ok: true, calidad });
    s.fase = "resultado";
    log(s, `${s.ley.nombre} ${s.ley.tipo === "senado" ? "aprobada por el Senado" : "publicada"}. Calidad: ${calidad}.`);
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

  // Ejecuta una acción. Devuelve un texto de error o null si salió bien.
  function accion(s, rol, a) {
    const tipo = a.tipo, fase = s.fase;

    if (fase === "diario" && tipo === "continuar") { s.fase = s.evento ? "evento" : "elegir"; return null; }

    if (fase === "evento" && tipo === "decidir") {
      if (rol !== s.evento.quien) return "Este evento no te toca.";
      const op = a.si ? s.evento.si : s.evento.no;
      const cambios = aplicar(s, op.efecto, op.monedas);
      if (op.despues) s.pendientes.push({ dia: s.dia + op.despues.dias, texto: op.despues.texto, efecto: op.despues.efecto || {}, monedas: op.despues.monedas || {} });
      s.eventoRes = { si: !!a.si, texto: op.texto, cambios, monedas: op.monedas || {}, despues: !!op.despues };
      log(s, `${s.evento.icono} ${s.evento.titulo}: ${a.si ? "Sí" : "No"}. ${op.texto}`);
      s.fase = "evento_res";
      revisarCrisis(s);
      return null;
    }
    if (fase === "evento_res" && tipo === "continuar") { s.fase = "elegir"; return null; }

    if (fase === "elegir") {
      if (tipo === "dejar") { fracaso(s, "nadie propuso una ley."); return null; }
      if (tipo === "elegir") {
        if (!s.problema.leyes[a.ley]) return "Ley inválida.";
        s.elegida = a.ley; s.fase = "presentar"; return null;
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
        s.tramite = { propuso: quien, gastado: { dip: 0, sen: 0, pres: 0 }, minimos: { dip: 0, sen: 0, pres: 0 }, modificada: false };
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
        const n = a.cantidad;
        const req = fase === "cambios" ? Math.ceil(minimo(s, cam) / 2) : minimo(s, cam);
        if (!Number.isInteger(n) || n < req) return `Necesitas al menos ${req} votos.`;
        if (n > s.monedas[cam]) return "No tienes tantos.";
        s.monedas[cam] -= n; t.gastado[cam] += n; t.minimos[cam] += req;
        if (fase === "senado") publicar(s);
        else if (fase === "camara1") { s.fase = "camara2"; log(s, `${ROLES[cam]} la aprueba con ${n} votos.`); }
        else { s.fase = "firma"; log(s, `${ROLES[cam]} la aprueba con ${n} votos.`); }
        return null;
      }
      if (tipo === "cambiar" && fase === "camara2") {
        const req = minimo(s, cam);
        if (s.monedas[cam] < req) return `Necesitas ${req} para hacerle cambios.`;
        s.monedas[cam] -= req; t.gastado[cam] += req; t.minimos[cam] += req; t.modificada = true;
        s.fase = "cambios";
        log(s, `${ROLES[cam]} le hace cambios; regresa a ${ROLES[t.primera]}.`);
        return null;
      }
      if (tipo === "rechazar") { fracaso(s, `${ROLES[cam]} la rechazó.`); return null; }
    }

    if (fase === "firma" && rol === "pres") {
      if (tipo === "firmar") {
        const n = a.cantidad, req = minimo(s, "pres");
        if (!Number.isInteger(n) || n < req) return `Necesitas al menos ${req} de dinero.`;
        if (n > s.monedas.pres) return "No te alcanza.";
        s.monedas.pres -= n; s.tramite.gastado.pres += n; s.tramite.minimos.pres += req;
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
      if (tipo === "aceptar_veto") { fracaso(s, `${ROLES[rol]} aceptó el veto.`); return null; }
      if (tipo === "superar") {
        const n = a.cantidad, req = minimo(s, rol, true);
        if (!Number.isInteger(n) || n < req) return `Para ganarle al veto necesitas al menos ${req}.`;
        if (n > s.monedas[rol]) return "No tienes tantos.";
        s.monedas[rol] -= n; s.tramite.gastado[rol] += n; s.tramite.minimos[rol] += req; v[rol] = n;
        log(s, `${ROLES[rol]} vota contra el veto con ${n}.`);
        if (Object.values(v).every(x => x != null)) { log(s, "Le ganaron al veto: la ley se publica."); publicar(s); }
        return null;
      }
    }

    if (tipo === "siguiente" && fase === "resultado") {
      if (s.dia >= s.dias) terminar(s);
      else { recargar(s); empezarDia(s); }
      return null;
    }
    return "Ahora no se puede hacer eso.";
  }

  return { nueva, accion, turno, general, minimo, animo, camaraInicial };
})();
