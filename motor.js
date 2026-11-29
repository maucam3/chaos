// Reglas de CHAOS. Corre dentro del cel, sin servidor ni internet.
const ROLES = { pres: "Presidente", dip: "Cámara de Diputados", sen: "Cámara de Senadores" };
const MAXIMO = { dip: 50, sen: 20, pres: 100 };
const RECARGA = { dip: 12, sen: 5, pres: 20 };
const CUOTA_INICIATIVA = { dip: 2, sen: 1, pres: 5 };
const INICIO_SECTOR = 60;
const DESGASTE_DIARIO = 1;   // cada sector baja esto cada día
const CASTIGO_FALLA = 6;     // extra si la ley no se aprueba
const CRISIS = 30;           // felicidad general <= esto: se pierde
const EJEMPLAR = 85, FELIZ = 70;

const Motor = (() => {
  const azar = arr => arr[Math.floor(Math.random() * arr.length)];
  const barajar = n => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const recortar = x => Math.max(0, Math.min(100, x));
  const general = s => { const v = Object.values(s.sectores); return Math.round(v.reduce((a, b) => a + b, 0) / v.length); };
  const minimo = (s, cam, doble = false) => { const b = s.ley.costo[cam]; return doble ? Math.ceil(b * 1.5) : b; };
  const log = (s, texto) => { s.bitacora.push({ dia: s.dia, texto }); s.bitacora = s.bitacora.slice(-40); };

  function nueva(dias, nombres = {}) {
    const s = {
      dias, dia: 0, fase: "inicio",
      nombres: { pres: nombres.pres || "", dip: nombres.dip || "", sen: nombres.sen || "" },
      monedas: { ...MAXIMO },
      sectores: Object.fromEntries(Object.keys(DATOS.sectores).map(k => [k, INICIO_SECTOR])),
      metas: Object.fromEntries(Object.keys(ROLES).map(r => [r, azar(DATOS.metas[r])])),
      mazo: barajar(DATOS.problemas.length),
      problema: null, ley: null, tramite: null, resultado: null, final: null,
      bitacora: [], historial: [], stats: { vetos: 0, art76: 0, aprobadas: 0, fallidas: 0 },
    };
    log(s, "Empieza la partida.");
    empezarDia(s);
    return s;
  }

  function empezarDia(s) {
    s.dia += 1;
    if (!s.mazo.length) s.mazo = barajar(DATOS.problemas.length);
    const p = DATOS.problemas[s.mazo.pop()];
    s.problema = p;
    for (const k in s.sectores) s.sectores[k] = recortar(s.sectores[k] - DESGASTE_DIARIO);
    s.sectores[p.sector] = recortar(s.sectores[p.sector] - p.golpe);
    s.ley = null; s.tramite = null; s.resultado = null;
    s.fase = "iniciativa";
    log(s, `Día ${s.dia}: ${p.titulo}. ${DATOS.sectores[p.sector].nombre} baja ${p.golpe}.`);
    revisarCrisis(s);
  }

  function revisarCrisis(s) {
    if (general(s) <= CRISIS) { terminar(s, "crisis"); return true; }
    return false;
  }

  function terminar(s, tipo) {
    const g = general(s);
    if (!tipo) tipo = g >= EJEMPLAR ? "ejemplar" : g >= FELIZ ? "feliz" : "enpie";
    const metas = {};
    for (const [r, m] of Object.entries(s.metas)) {
      let ok = false;
      if (m.tipo === "sector") ok = s.sectores[m.sector] >= m.valor;
      else if (m.tipo === "monedas") ok = s.monedas[m.moneda] >= m.valor;
      else if (m.tipo === "vetos") ok = s.stats.vetos >= m.valor && tipo !== "crisis";
      else if (m.tipo === "art76") ok = s.stats.art76 >= m.valor;
      metas[r] = { texto: m.texto, ok };
    }
    s.final = { tipo, felicidad: g, metas };
    s.fase = "fin";
    log(s, "Fin de la partida.");
  }

  function fracaso(s, motivo) {
    const p = s.problema;
    s.sectores[p.sector] = recortar(s.sectores[p.sector] - CASTIGO_FALLA);
    s.stats.fallidas += 1;
    s.resultado = { ok: false, motivo, ley: s.ley && s.ley.nombre, cambios: { [p.sector]: -CASTIGO_FALLA } };
    s.historial.push({ dia: s.dia, problema: p.titulo, ley: s.ley && s.ley.nombre, ok: false });
    s.fase = "resultado";
    log(s, `La ley no salió: ${motivo}`);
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
      const d = v > 0 ? Math.round(v * mult) : v;   // los efectos malos no se multiplican
      s.sectores[k] = recortar(s.sectores[k] + d);
      cambios[k] = d;
    }
    s.stats.aprobadas += 1;
    if (s.ley.origen === "senado76") s.stats.art76 += 1;
    s.resultado = { ok: true, ley: s.ley.nombre, calidad, razon: Math.round(razon * 100) / 100, cambios, gastado: t.gastado };
    s.historial.push({ dia: s.dia, problema: s.problema.titulo, ley: s.ley.nombre, ok: true, calidad });
    s.fase = "resultado";
    log(s, `${s.ley.nombre} ${s.ley.origen === "senado76" ? "aprobada por el Senado (Art. 76)" : "publicada en el DOF"}. Calidad: ${calidad}.`);
    revisarCrisis(s);
  }

  function recargar(s) {
    const g = general(s);
    const factor = g >= FELIZ ? 1.25 : g < 40 ? 0.7 : 1.0;
    for (const c in s.monedas) s.monedas[c] = Math.min(MAXIMO[c], s.monedas[c] + Math.round(RECARGA[c] * factor));
  }

  const camaraDeFase = s => {
    const t = s.tramite || {};
    return { origen: t.origen, exclusiva: "sen", revisora: t.revisora, ratificar: t.origen }[s.fase];
  };

  // ¿A quién le toca? (para la pantalla de "pásale el cel")
  function turno(s) {
    if (["origen", "revisora", "ratificar", "exclusiva"].includes(s.fase)) return camaraDeFase(s);
    if (s.fase === "sancion") return "pres";
    if (s.fase === "veto") return ["dip", "sen"].find(c => s.tramite.veto[c] == null);
    return null; // iniciativa, resultado y fin: todos juntos
  }

  // Ejecuta una acción. Devuelve un texto de error o null si salió bien.
  function accion(s, rol, a) {
    const tipo = a.tipo, fase = s.fase;

    if (tipo === "presentar" && fase === "iniciativa") {
      const ley = s.problema.leyes[a.ley];
      if (!ley) return "Ley inválida.";
      if (!ley.presentan.includes(rol)) return "Ese poder no puede presentar esta ley (Art. 71).";
      const cuota = CUOTA_INICIATIVA[rol];
      if (s.monedas[rol] < cuota) return "No alcanza para presentar la iniciativa.";
      s.monedas[rol] -= cuota;
      s.ley = ley;
      s.tramite = { presento: rol, gastado: { dip: 0, sen: 0, pres: 0 }, minimos: { dip: 0, sen: 0, pres: 0 }, modificada: false };
      if (ley.origen === "senado76") { s.tramite.origen = "sen"; s.fase = "exclusiva"; }
      else {
        const origen = ley.origen === "diputados" || rol === "dip" || rol === "pres" ? "dip" : "sen";
        s.tramite.origen = origen;
        s.tramite.revisora = origen === "dip" ? "sen" : "dip";
        s.fase = "origen";
      }
      log(s, `${ROLES[rol]} presenta: ${ley.nombre}.`);
      return null;
    }

    if (tipo === "dejar" && fase === "iniciativa") { fracaso(s, "nadie presentó una iniciativa."); return null; }

    if (["origen", "revisora", "exclusiva", "ratificar"].includes(fase)) {
      const cam = camaraDeFase(s), t = s.tramite;
      if (rol !== cam) return "No es el turno de esta cámara.";
      if (tipo === "votar") {
        const n = a.cantidad;
        const req = fase === "ratificar" ? Math.ceil(minimo(s, cam) / 2) : minimo(s, cam);
        if (!Number.isInteger(n) || n < req) return `Necesitas al menos ${req} para aprobarla.`;
        if (n > s.monedas[cam]) return "No tienes tantos.";
        s.monedas[cam] -= n; t.gastado[cam] += n; t.minimos[cam] += req;
        if (fase === "exclusiva") publicar(s);
        else if (fase === "origen") { s.fase = "revisora"; log(s, `${ROLES[cam]} (origen) aprueba con ${n}.`); }
        else if (fase === "ratificar") { s.fase = "sancion"; log(s, `${ROLES[cam]} acepta los cambios con ${n}.`); }
        else { s.fase = "sancion"; log(s, `${ROLES[cam]} (revisora) aprueba con ${n}.`); }
        return null;
      }
      if (tipo === "modificar" && fase === "revisora") {
        const req = minimo(s, cam);
        if (s.monedas[cam] < req) return `Necesitas ${req} para modificarla.`;
        s.monedas[cam] -= req; t.gastado[cam] += req; t.minimos[cam] += req; t.modificada = true;
        s.fase = "ratificar";
        log(s, `${ROLES[cam]} modifica la ley; regresa a la cámara de origen solo por lo modificado.`);
        return null;
      }
      if (tipo === "rechazar") { fracaso(s, `la ${ROLES[cam]} la rechazó.`); return null; }
    }

    if (fase === "sancion" && rol === "pres") {
      if (tipo === "sancionar") {
        const n = a.cantidad, req = minimo(s, "pres");
        if (!Number.isInteger(n) || n < req) return `Necesitas al menos ${req} de presupuesto.`;
        if (n > s.monedas.pres) return "No alcanza el presupuesto.";
        s.monedas.pres -= n; s.tramite.gastado.pres += n; s.tramite.minimos.pres += req;
        log(s, `El Presidente sanciona y promulga con ${n} de presupuesto.`);
        publicar(s);
        return null;
      }
      if (tipo === "vetar") {
        s.stats.vetos += 1;
        s.tramite.veto = { dip: null, sen: null };
        s.fase = "veto";
        log(s, "El Presidente veta la ley y la regresa con observaciones.");
        return null;
      }
    }

    if (fase === "veto" && (rol === "dip" || rol === "sen")) {
      const v = s.tramite.veto;
      if (v[rol] != null) return "Esta cámara ya decidió.";
      if (tipo === "aceptar_veto") { fracaso(s, `la ${ROLES[rol]} aceptó el veto del Presidente.`); return null; }
      if (tipo === "superar") {
        const n = a.cantidad, req = minimo(s, rol, true);
        if (!Number.isInteger(n) || n < req) return `Para superar el veto necesitas 2/3: al menos ${req}.`;
        if (n > s.monedas[rol]) return "No tienes tantos.";
        s.monedas[rol] -= n; s.tramite.gastado[rol] += n; s.tramite.minimos[rol] += req; v[rol] = n;
        log(s, `${ROLES[rol]} vota superar el veto con ${n}.`);
        if (Object.values(v).every(x => x != null)) { log(s, "Veto superado con 2/3 en ambas cámaras."); publicar(s); }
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
