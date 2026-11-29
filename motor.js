// Reglas de CHAOS. Corre dentro del cel, sin servidor ni internet.
const ROLES = { pres: "Presidente", dip: "Diputados", sen: "Senadores" };
const ORDEN = ["pres", "dip", "sen"];       // quién propone: día 1 Presidente, día 2 Diputados, día 3 Senadores…
const MAXIMO = { dip: 50, sen: 20, pres: 100 };
const RECARGA = { dip: 12, sen: 5, pres: 20 };
const CUOTA_PROPONER = { dip: 2, sen: 1, pres: 5 };
const INICIO_SECTOR = 60;
const DESGASTE_DIARIO = 1;   // cada sector baja esto cada día
const CASTIGO_FALLA = 6;     // extra si la ley no pasa
const CRISIS = 30;           // felicidad <= esto: se pierde
const EJEMPLAR = 85, FELIZ = 70;

const Motor = (() => {
  const recortar = x => Math.max(0, Math.min(100, x));
  const general = s => { const v = Object.values(s.sectores); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); };
  const minimo = (s, cam, doble = false) => { const b = s.ley.costo[cam]; return doble ? Math.ceil(b * 1.5) : b; };
  const log = (s, texto) => { s.bitacora.push({ dia: s.dia, texto }); s.bitacora = s.bitacora.slice(-40); };

  // opciones.problema: id de un problema fijo (lo usa el tutorial)
  function nueva(dias, nombres = {}, opciones = {}) {
    const s = {
      dias, dia: 0, fase: "inicio", fijo: opciones.problema || null,
      nombres: { pres: nombres.pres || "", dip: nombres.dip || "", sen: nombres.sen || "" },
      monedas: { ...MAXIMO },
      sectores: Object.fromEntries(Object.keys(DATOS.sectores).map(k => [k, INICIO_SECTOR])),
      recientes: [], proponente: null,
      problema: null, ley: null, tramite: null, resultado: null, final: null,
      bitacora: [], historial: [], stats: { aprobadas: 0, fallidas: 0 },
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
    const p = opciones[Math.floor(Math.random() * opciones.length)];
    s.recientes = [...s.recientes, p.id].slice(-5);
    return p;
  }

  function empezarDia(s) {
    s.dia += 1;
    const p = elegirProblema(s);
    // Un problema normal pega a un sector; un desastre pega a varios (danos).
    const danos = p.danos || { [p.sector]: DATOS.niveles[p.nivel].golpe };
    const golpe = Object.values(danos).reduce((a, b) => a + b, 0);
    s.problema = { ...p, danos, golpe };
    for (const k in s.sectores) s.sectores[k] = recortar(s.sectores[k] - DESGASTE_DIARIO);
    for (const k in danos) s.sectores[k] = recortar(s.sectores[k] - danos[k]);
    s.proponente = ORDEN[(s.dia - 1) % 3];
    s.ley = null; s.tramite = null; s.resultado = null;
    s.fase = "proponer";
    const nivelTxt = p.desastre ? DATOS.destruccion[p.nivel].nombre : DATOS.niveles[p.nivel].nombre;
    log(s, `Día ${s.dia}: ${p.desastre ? "🌪️ " : ""}${p.titulo} (${nivelTxt}). ` +
      Object.entries(danos).map(([k, v]) => `${DATOS.sectores[k].nombre} −${v}`).join(", ") + ".");
    revisarCrisis(s);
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
    s.historial.push({ dia: s.dia, problema: s.problema.titulo, nivel: s.problema.nivel, desastre: !!s.problema.desastre, ley: s.ley.nombre, ok: true, calidad });
    s.fase = "resultado";
    log(s, `${s.ley.nombre} ${s.ley.tipo === "senado" ? "aprobada por el Senado" : "publicada"}. Calidad: ${calidad}.`);
    revisarCrisis(s);
  }

  function recargar(s) {
    const g = general(s);
    const factor = g >= FELIZ ? 1.25 : g < 40 ? 0.7 : 1.0;
    for (const c in s.monedas) s.monedas[c] = Math.min(MAXIMO[c], s.monedas[c] + Math.round(RECARGA[c] * factor));
  }

  const camaraDeFase = s => {
    const t = s.tramite || {};
    return { camara1: t.primera, senado: "sen", camara2: t.segunda, cambios: t.primera }[s.fase];
  };

  // ¿A quién le toca? (para la pantalla de "pásale el cel"). null = todos juntos.
  function turno(s) {
    if (s.fase === "proponer") return s.proponente;
    if (["camara1", "camara2", "cambios", "senado"].includes(s.fase)) return camaraDeFase(s);
    if (s.fase === "firma") return "pres";
    if (s.fase === "veto") return ["dip", "sen"].find(c => s.tramite.veto[c] == null);
    return null;
  }

  // Ejecuta una acción. Devuelve un texto de error o null si salió bien.
  function accion(s, rol, a) {
    const tipo = a.tipo, fase = s.fase;

    if (fase === "proponer") {
      if (rol !== s.proponente) return "Hoy no te toca proponer.";
      if (tipo === "ceder") {
        if (!ORDEN.includes(a.a) || a.a === rol) return "No se puede.";
        log(s, `${ROLES[rol]} le pasa la propuesta a ${ROLES[a.a]}.`);
        s.proponente = a.a;
        return null;
      }
      if (tipo === "dejar") { fracaso(s, "nadie propuso una ley."); return null; }
      if (tipo === "proponer") {
        const ley = s.problema.leyes[a.ley];
        if (!ley) return "Ley inválida.";
        if (!ley.propone.includes(rol)) return `${ROLES[rol]} no puede proponer esta ley.`;
        const cuota = CUOTA_PROPONER[rol];
        if (s.monedas[rol] < cuota) return "No te alcanza para proponerla.";
        s.monedas[rol] -= cuota;
        s.ley = ley;
        s.tramite = { propuso: rol, gastado: { dip: 0, sen: 0, pres: 0 }, minimos: { dip: 0, sen: 0, pres: 0 }, modificada: false };
        if (ley.tipo === "senado") { s.tramite.primera = "sen"; s.fase = "senado"; }
        else {
          const primera = ley.tipo === "diputados" || rol === "dip" || rol === "pres" ? "dip" : "sen";
          s.tramite.primera = primera;
          s.tramite.segunda = primera === "dip" ? "sen" : "dip";
          s.fase = "camara1";
        }
        log(s, `${ROLES[rol]} propone: ${ley.nombre}.`);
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

  return { nueva, accion, turno, general, minimo };
})();
