// Tutorial de CHAOS: una partida de 1 día donde un globo de ayuda dice qué hacer
// y solo deja tocar el botón correcto. Usa las mismas pantallas del juego normal.
const Tutorial = (() => {
  const PROBLEMA = "basura";          // problema fijo del tutorial (nivel leve)
  let ultimoPaso = null;

  function empezar() {
    est = Motor.nueva(1, {}, { problema: PROBLEMA, sinEventos: true });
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
      texto: "👋 ¡Bienvenido! Estos son los 3 roles. Léanlos y toquen «¡A jugar!» hasta abajo." };
    if (e.ui.verCiudad) return { id: "ciudad", resaltar: ".btn.blanco", permitir: boton("Volver al juego"),
      texto: "🏙️ Aquí ven la ciudad, las monedas y lo que ha pasado. Toquen «Volver al juego»." };

    const t = Motor.turno(e);
    if (t && e.ui.enMano !== t) {
      const primera = !e.ui.pasaVistos;
      return { id: "pasa-" + e.fase, resaltar: ".pasa .btn", permitir: boton("vamos"),
        texto: primera
          ? `📱 Esta pantalla sale cuando le toca a una sola persona. Pásenle el cel a ${ROL[t].n} y que toque el botón.`
          : `📱 Ahora le toca a ${ROL[t].n}. Pásale el cel y que toque el botón.` };
    }

    if (e.fase === "diario") return { id: "diario", resaltar: ".diario", permitir: boton("Continuar"),
      texto: "📰 Cada día empieza con el diario: qué pasó en la ciudad y qué problema llegó. Toquen «Continuar»." };

    if (e.fase === "elegir") {
      const pasos = [
        { resaltar: ".top .feliz", texto: "😊 Esta barra es la felicidad de la ciudad. Si baja a 30, ¡pierden! Su trabajo es subirla." },
        { resaltar: ".btn-ciudad", texto: "🏙️ Con este botón ven la ciudad, las monedas de cada rol y lo que ha pasado." },
        { resaltar: ".problema-card", texto: "🗑️ Este es el problema de hoy. Es Leve: los leves salen seguido; los graves salen poco pero pegan fuerte." },
        { resaltar: ".turno .ley .costos", texto: "🪙 Cada ley dice cuánto tiene que gastar cada rol para que pase: 💵 Dinero, 👥 Diputados, 🎩 Senadores." },
      ];
      if (e.ui.tut < pasos.length) return { id: "info" + e.ui.tut, ...pasos[e.ui.tut], permitir: ninguno, siguiente: true };
      return { id: "elegir", resaltar: ".turno .ley",
        permitir: b => boton("Elegir esta")(b) && b.closest(".ley") === document.querySelector(".turno .ley"),
        texto: "📜 Las leyes se eligen entre todos. Toquen «Elegir esta» en la primera: Ley de Recolección Diaria." };
    }

    if (e.fase === "presentar") return { id: "presentar", resaltar: '.btn.presenta[data-rol="dip"]', permitir: b => b.dataset.rol === "dip",
      texto: "🙋 Ahora decidan quién la presenta. Paga un poquito y su cámara vota primero. Hoy toquen «Diputados»." };

    if (e.fase === "camara1") {
      const min = Motor.minimo(e, t), meta = Math.ceil(min * 1.5);
      const valor = borrador["camara1" + t] ?? min;
      if (valor < meta) return { id: "barra", resaltar: ".votos", permitir: ninguno,
        texto: `🗳️ ${ROL[t].n} vota. Mueve la barra hasta ${meta} para que se ilumine «Excelente». Más votos = mejor ley.` };
      return { id: "aprobar1", resaltar: ".botones .btn", permitir: boton("Aprobar"),
        texto: "👏 ¡Muy bien! La ley va a salir excelente. Ahora toca «✅ Aprobar»." };
    }

    if (e.fase === "camara2") return { id: "aprobar2", resaltar: ".botones .btn", permitir: boton("Aprobar"),
      texto: `🗳️ Ahora vota la otra cámara: ${ROL[t].n}. Podría hacerle cambios o rechazarla, pero hoy toca «✅ Aprobar».` };

    if (e.fase === "firma") return { id: "firma", resaltar: ".btn.azul", permitir: boton("Firmar"),
      texto: "✍️ El Presidente decide: si firma, la ley se publica. Si pone veto, la regresa. Toca «Firmar y publicar»." };

    if (e.fase === "resultado") return { id: "resultado", resaltar: ".ciudad", permitir: boton("Ver el final"),
      texto: "🎉 ¡Su primera ley! Mira cuánto subió Ambiente 🌳. Salió mejor porque Diputados puso más votos. Toquen «Ver el final»." };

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
      h("div", { class: "card" }, h("h2", { style: "margin-bottom:6px" }, "Ya saben:"),
        h("ul", { class: "trabajo", style: "padding-left:22px" },
          h("li", {}, "Leer el diario del día."),
          h("li", {}, "Elegir una ley entre todos y decidir quién la presenta."),
          h("li", {}, "Votar en las 2 cámaras. Más votos = mejor ley."),
          h("li", {}, "Firmar y publicar la ley."))),
      h("div", { class: "card" }, h("h2", { style: "margin-bottom:6px" }, "En el juego también pasa:"),
        h("ul", { class: "trabajo", style: "padding-left:22px" },
          h("li", {}, "⚡ Eventos: pasa algo y un rol decide Sí o No. A veces trae consecuencias días después."),
          h("li", {}, "😡 Si descuidan un sector, se pone molesto, luego protesta y baja más cada día."),
          h("li", {}, "📣 Peticiones: misiones extra con premio. Si no las cumplen, no pasa nada."),
          h("li", {}, "🌪️ Desastres naturales con nivel de destrucción: pegan a varios sectores."),
          h("li", {}, "✋ El Presidente puede poner veto. Las cámaras le ganan si votan con muchos más."),
          h("li", {}, "✏️ La 2ª cámara puede hacerle cambios a la ley: regresa a la 1ª cámara."),
          h("li", {}, "🪙 Si se gastan todo hoy, mañana no les va a alcanzar."))),
      h("div", { class: "botones" },
        h("button", { class: "btn", onclick: salir }, "🏛️ Jugar una partida de verdad"),
        h("button", { class: "btn blanco", onclick: empezar }, "🔁 Repetir el tutorial")),
    ];
  }

  return { empezar, despues, final };
})();
