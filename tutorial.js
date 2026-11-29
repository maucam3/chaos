// Tutorial de CHAOS: una partida de 1 día donde un globo de ayuda dice qué hacer
// y solo deja tocar el botón correcto. Usa las mismas pantallas del juego normal.
const Tutorial = (() => {
  const PROBLEMA = "basura";          // problema fijo del tutorial (nivel leve)
  let ultimoPaso = null;

  function empezar() {
    est = Motor.nueva(1, {}, { problema: PROBLEMA });
    est.tutorial = true;
    est.ui = { vioRoles: false, enMano: null, enJuego: true, tut: 0, pasaVistos: 0 };
    borrador = {};
    guardar(); pintar(); window.scrollTo(0, 0);
  }

  function salir() {
    est = null; guardar(); quitarGlobo(); pintar(); window.scrollTo(0, 0);
  }

  const textoDe = b => b.textContent || "";
  const boton = t => b => textoDe(b).includes(t);
  const ninguno = () => false;

  // Decide qué paso del tutorial toca según cómo va la partida.
  function pasoActual(e) {
    if (e.fase === "fin") return null;
    if (!e.ui.vioRoles) return { id: "roles", resaltar: ".rol-card", permitir: boton("A jugar"),
      texto: "👋 ¡Bienvenido! Aquí están los 3 roles del juego. Léelos y luego toca «¡A jugar!» hasta abajo." };

    const t = Motor.turno(e);
    if (t && e.ui.enMano !== t) {
      const primera = !e.ui.pasaVistos;
      return { id: "pasa-" + e.fase, resaltar: ".pasa .btn", permitir: boton("vamos"),
        texto: primera
          ? `📱 Esta pantalla sale cada vez que le toca a otra persona. Pásale el cel a ${ROL[t].n} y que toque el botón.`
          : `📱 Ahora le toca a ${ROL[t].n}. Pásale el cel y que toque el botón.` };
    }

    if (e.fase === "proponer") {
      const pasos = [
        { resaltar: ".top", texto: "😊 Esta barra es la felicidad de la ciudad. Si baja a 30, ¡pierden! Su trabajo es subirla." },
        { resaltar: ".problema-card", texto: "🗑️ Este es el problema de hoy. Es de nivel Leve: los leves salen seguido; los graves salen poco pero pegan fuerte." },
        { resaltar: ".monedas", texto: "💵👥🎩 Cada rol tiene su moneda. Las gastan para que las leyes pasen. Cada día se recargan un poco." },
      ];
      if (e.ui.tut < pasos.length) return { id: "info" + e.ui.tut, ...pasos[e.ui.tut], permitir: ninguno, siguiente: true };
      return { id: "proponer", resaltar: ".turno .ley",
        permitir: b => boton("Proponer esta")(b) && b.closest(".ley") === document.querySelector(".turno .ley"),
        texto: "💡 Hoy propone el Presidente. Toca «Proponer esta» en la primera ley: Ley de Recolección Diaria." };
    }

    if (e.fase === "camara1") {
      const min = Motor.minimo(e, t), meta = Math.ceil(min * 1.5);
      const valor = borrador["camara1" + t] ?? min;
      if (valor < meta) return { id: "barra", resaltar: ".votos", permitir: ninguno,
        texto: `🗳️ ${ROL[t].n} vota. Mueve la barra hasta ${meta} para que se ilumine «Excelente». Más votos = mejor ley.` };
      return { id: "aprobar1", resaltar: ".botones .btn", permitir: boton("Aprobar"),
        texto: "👏 ¡Muy bien! La ley va a salir excelente. Ahora toca «✅ Aprobar»." };
    }

    if (e.fase === "camara2") return { id: "aprobar2", resaltar: ".botones .btn", permitir: boton("Aprobar"),
      texto: `🗳️ Ahora vota la 2ª cámara: ${ROL[t].n}. Podrían hacerle cambios o rechazarla, pero hoy toca «✅ Aprobar» con lo mínimo.` };

    if (e.fase === "firma") return { id: "firma", resaltar: ".btn.azul", permitir: boton("Firmar"),
      texto: "✍️ El Presidente decide: si firma, la ley se publica. Si pone veto, la regresa. Toca «Firmar y publicar»." };

    if (e.fase === "resultado") return { id: "resultado", resaltar: ".ciudad", permitir: boton("Ver el final"),
      texto: "🎉 ¡Su primera ley! Mira cuánto subió Ambiente 🌳. Salió mejor porque Diputados puso más votos. Toca «Ver el final»." };

    return null;
  }

  function quitarGlobo() {
    document.getElementById("globo")?.remove();
    document.body.classList.remove("con-globo");
  }

  // Se llama después de pintar cada pantalla (y al mover la barra).
  function despues() {
    document.querySelectorAll(".resalta").forEach(x => x.classList.remove("resalta"));
    if (!est || !est.tutorial || !est.ui || !est.ui.enJuego) return quitarGlobo();
    const paso = pasoActual(est);
    if (!paso) return quitarGlobo();

    // Apaga los botones que no tocan en este paso.
    document.querySelectorAll("#app button").forEach(b => {
      if (b.dataset.orig == null) b.dataset.orig = b.disabled ? "1" : "0";
      const ok = paso.permitir(b);
      b.disabled = b.dataset.orig === "1" || !ok;
      b.classList.toggle("apagado", !ok);
    });
    if (paso.id === "barra" || paso.id === "aprobar1") document.querySelector(".votos input")?.removeAttribute("disabled");

    const blanco = document.querySelector(paso.resaltar);
    if (blanco) {
      blanco.classList.add("resalta");
      if (paso.id !== ultimoPaso) setTimeout(() => blanco.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    }
    ultimoPaso = paso.id;

    // El globo de ayuda.
    let g = document.getElementById("globo");
    if (!g) { g = document.createElement("div"); g.id = "globo"; document.body.append(g); }
    document.body.classList.add("con-globo");
    g.replaceChildren(
      h("div", { class: "globo-cab" }, h("span", {}, "🎓 Tutorial"),
        h("button", { class: "globo-salir", onclick: () => { if (confirm("¿Salir del tutorial?")) salir(); } }, "Salir ✕")),
      h("p", {}, paso.texto),
      ...(paso.siguiente ? [h("button", { class: "btn naranja", onclick: () => { est.ui.tut += 1; guardar(); despues(); } }, "Siguiente ➜")] : []));
  }

  // Cuando alguien pasa el cel, cuenta para cambiar el texto la próxima vez.
  document.addEventListener("click", ev => {
    if (est && est.tutorial && ev.target.closest(".pasa .btn")) est.ui.pasaVistos = (est.ui.pasaVistos || 0) + 1;
  }, true);
  // Al mover la barra, revisa si ya llegó a "Excelente".
  document.addEventListener("input", () => { if (est && est.tutorial) despues(); });

  function final() {
    return [
      h("div", { class: "card final" },
        h("div", { class: "grande" }, "🎓"), h("h1", {}, "¡Terminaste el tutorial!"),
        h("p", {}, `Felicidad: ${est.final.felicidad} / 100`)),
      h("div", { class: "card" }, h("h2", { style: "margin-bottom:6px" }, "Ya sabes:"),
        h("ul", { class: "trabajo", style: "padding-left:22px" },
          h("li", {}, "Proponer una ley (cada día propone otro rol)."),
          h("li", {}, "Votar en las 2 cámaras. Más votos = mejor ley."),
          h("li", {}, "Firmar y publicar la ley."))),
      h("div", { class: "card" }, h("h2", { style: "margin-bottom:6px" }, "En el juego también pasa:"),
        h("ul", { class: "trabajo", style: "padding-left:22px" },
          h("li", {}, "✋ El Presidente puede poner veto. Las cámaras le ganan si votan con muchos más."),
          h("li", {}, "✏️ La 2ª cámara puede hacerle cambios a la ley: regresa a la 1ª cámara."),
          h("li", {}, "🏛️ Algunas leyes solo las aprueba el Senado (tratos con otros países, emergencias)."),
          h("li", {}, "💰 Las leyes de impuestos siempre empiezan en Diputados."),
          h("li", {}, "⚠️ Problemas leves, medios y graves. Los graves salen poco pero pegan fuerte."),
          h("li", {}, "🌪️ A veces llega un desastre natural (sismo, huracán…). Tiene nivel de destrucción y pega a varios sectores."),
          h("li", {}, "🪙 Si se gastan todo hoy, mañana no les va a alcanzar."))),
      h("div", { class: "botones" },
        h("button", { class: "btn", onclick: salir }, "🏛️ Jugar una partida de verdad"),
        h("button", { class: "btn blanco", onclick: empezar }, "🔁 Repetir el tutorial")),
    ];
  }

  return { empezar, despues, final };
})();
