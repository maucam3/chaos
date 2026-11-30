// Problemas de la ciudad y sus leyes. Se pueden editar aquí.
// nivel: 1 = leve (sale seguido), 2 = medio, 3 = grave (sale poco y pega fuerte).
// propone: quién puede proponer la ley (Art. 71: los 3 pueden proponer cualquiera). tipo: "normal", "diputados" (impuestos: empieza en Diputados, Art. 72)
//          o "senado" (solo el Senado la aprueba, Art. 76).
// costo: lo mínimo que cada uno tiene que gastar para que pase. efecto: cuánto sube o baja cada sector.
const DATOS = {
  sectores: {
    salud: { nombre: "Salud", icono: "🏥" },
    educacion: { nombre: "Educación", icono: "🏫" },
    seguridad: { nombre: "Seguridad", icono: "🚓" },
    economia: { nombre: "Economía", icono: "💰" },
    ambiente: { nombre: "Ambiente", icono: "🌳" },
    transporte: { nombre: "Transporte", icono: "🚌" },
  },
  niveles: {
    1: { nombre: "Leve", golpe: 8, probabilidad: 55, color: "#2e9e4f" },
    2: { nombre: "Medio", golpe: 12, probabilidad: 33, color: "#f2a71b" },
    3: { nombre: "Grave", golpe: 18, probabilidad: 12, color: "#e2483d" },
  },
  // Desastres naturales: tienen su propio nivel de destrucción y pegan a varios sectores (danos).
  // prob_desastre: % de que el problema del día sea un desastre en vez de un problema normal.
  prob_desastre: 20,
  destruccion: {
    1: { nombre: "Daños menores", probabilidad: 60, color: "#8a6d3b" },
    2: { nombre: "Destrucción fuerte", probabilidad: 30, color: "#b5541c" },
    3: { nombre: "Catástrofe", probabilidad: 10, color: "#6b1d1d" },
  },
  problemas: [
    // ---------- NIVEL 1 · LEVE ----------
    { id: "basura", nivel: 1, titulo: "Basura en las calles", icono: "🗑️", sector: "ambiente",
      texto: "El camión de la basura ya casi no pasa.",
      leyes: [
        { nombre: "Ley de Recolección Diaria", texto: "Más camiones de basura todos los días.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 18 }, efecto: { ambiente: 10, salud: 3 } },
        { nombre: "Ley de Reciclaje", texto: "Todos separan la basura en casa.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 8 }, efecto: { ambiente: 10, salud: 1 } },
        { nombre: "Multas por Tirar Basura", texto: "Quien tire basura en la calle paga multa.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { ambiente: 6, economia: 1 } },
      ] },
    { id: "baches", nivel: 1, titulo: "Calles con baches", icono: "🕳️", sector: "transporte",
      texto: "Los baches rompen llantas y hay mucho tráfico.",
      leyes: [
        { nombre: "Ley de Calles Nuevas", texto: "Arreglar las avenidas más importantes.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 20 }, efecto: { transporte: 11, economia: 1 } },
        { nombre: "App de Baches", texto: "La gente reporta baches y se tapan rápido.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 8 }, efecto: { transporte: 7 } },
        { nombre: "Impuesto a los Autos", texto: "Los autos pagan un poco para arreglar calles.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 7, sen: 2, pres: 6 }, efecto: { transporte: 11, economia: -2 } },
      ] },
    { id: "parques", nivel: 1, titulo: "Parques descuidados", icono: "🛝", sector: "ambiente",
      texto: "Los juegos están rotos y el pasto está seco.",
      leyes: [
        { nombre: "Ley de Parques Bonitos", texto: "Dinero para arreglar y regar los parques.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 16 }, efecto: { ambiente: 10, salud: 2 } },
        { nombre: "Adopta un Parque", texto: "Vecinos y escuelas cuidan un parque.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 6 }, efecto: { ambiente: 7, educacion: 2 } },
        { nombre: "Parques con Deporte", texto: "Canchas y aparatos para hacer ejercicio.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 12 }, efecto: { ambiente: 6, salud: 5 } },
      ] },
    { id: "ruido", nivel: 1, titulo: "Mucho ruido en las noches", icono: "🔊", sector: "salud",
      texto: "Fiestas y bares no dejan dormir a los vecinos.",
      leyes: [
        { nombre: "Ley del Silencio", texto: "Después de las 11 de la noche, volumen bajo.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { salud: 9, economia: -1 } },
        { nombre: "Multas por Ruido", texto: "Multa a los lugares muy ruidosos.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { salud: 7, economia: 1 } },
        { nombre: "Bares Lejos de Casas", texto: "Los bares nuevos solo en zonas de comercio.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 10 }, efecto: { salud: 8, seguridad: 2 } },
      ] },
    { id: "perros", nivel: 1, titulo: "Perros en la calle", icono: "🐕", sector: "salud",
      texto: "Hay muchos perros sin dueño y algunos muerden.",
      leyes: [
        { nombre: "Ley de Adopción", texto: "Refugios y campañas para adoptar perros.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 14 }, efecto: { salud: 9, seguridad: 2 } },
        { nombre: "Esterilización Gratis", texto: "Operar gratis a perros y gatos.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 12 }, efecto: { salud: 8 } },
        { nombre: "Dueños Responsables", texto: "Multa a quien abandone a su mascota.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { salud: 6, economia: 1 } },
      ] },

    // ---------- NIVEL 2 · MEDIO ----------
    { id: "hospitales", nivel: 2, titulo: "Hospitales llenos", icono: "🏥", sector: "salud",
      texto: "En urgencias la gente espera horas.",
      leyes: [
        { nombre: "Más Dinero para Hospitales", texto: "Más doctores, camas y medicinas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 10, sen: 4, pres: 25 }, efecto: { salud: 16, economia: -4 } },
        { nombre: "Clínicas de Barrio", texto: "Clínicas chicas en cada colonia.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 15 }, efecto: { salud: 10, transporte: 2 } },
        { nombre: "Impuesto a Refrescos", texto: "Los refrescos pagan impuesto y eso paga salud.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 9, sen: 3, pres: 10 }, efecto: { salud: 12, economia: 3 } },
      ] },
    { id: "rio", nivel: 2, titulo: "Río contaminado", icono: "🏭", sector: "ambiente",
      texto: "Una fábrica tira basura al río.",
      leyes: [
        { nombre: "Multas a Fábricas", texto: "Las fábricas que contaminen pagan mucho.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 15 }, efecto: { ambiente: 16, economia: -3 } },
        { nombre: "Plantas para Limpiar Agua", texto: "El gobierno construye plantas de agua limpia.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 30 }, efecto: { ambiente: 14, salud: 4 } },
        { nombre: "Limpieza del Río", texto: "Voluntarios y escuelas limpian el río.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { ambiente: 8, educacion: 3 } },
      ] },
    { id: "tratado", nivel: 2, titulo: "Trato con otro país", icono: "🤝", sector: "economia",
      texto: "Otro país quiere comprarnos y vendernos más cosas.",
      leyes: [
        { nombre: "Aprobar el Tratado", texto: "Los tratados con otros países solo los aprueba el Senado.", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 6, pres: 0 }, efecto: { economia: 18, transporte: 3 } },
        { nombre: "Apoyo para Vender Fuera", texto: "Ayuda a negocios chicos para vender a otros países.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 20 }, efecto: { economia: 12 } },
        { nombre: "Cuidar lo Hecho Aquí", texto: "Impuesto a productos de fuera.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 7, sen: 2, pres: 5 }, efecto: { economia: 9, ambiente: -2 } },
      ] },
    { id: "transporte", nivel: 2, titulo: "Camión muy caro", icono: "🚌", sector: "transporte",
      texto: "Subió el pasaje y mucha gente ya no puede pagarlo.",
      leyes: [
        { nombre: "Ayuda para el Pasaje", texto: "El gobierno paga una parte del pasaje.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 28 }, efecto: { transporte: 16, economia: -3 } },
        { nombre: "Ciclovías", texto: "Carriles seguros para ir en bici.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { transporte: 9, ambiente: 5, salud: 2 } },
        { nombre: "Pase de Estudiante", texto: "Los estudiantes viajan gratis.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 14 }, efecto: { transporte: 8, educacion: 6 } },
      ] },
    { id: "escuelas", nivel: 2, titulo: "Escuelas en mal estado", icono: "🏫", sector: "educacion",
      texto: "Techos con goteras y salones sin bancas.",
      leyes: [
        { nombre: "Impuesto para Escuelas", texto: "Las empresas grandes pagan un poco más para arreglar escuelas.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 11, sen: 4, pres: 10 }, efecto: { educacion: 17, economia: -4 } },
        { nombre: "Escuelas Dignas", texto: "Dinero directo para reparar escuelas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 26 }, efecto: { educacion: 14 } },
        { nombre: "Empresas Padrino", texto: "Empresas arreglan escuelas a cambio de anuncios.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 6 }, efecto: { educacion: 8, economia: 2 } },
      ] },
    { id: "robos", nivel: 2, titulo: "Muchos robos", icono: "🦹", sector: "seguridad",
      texto: "Subieron los asaltos en el centro.",
      leyes: [
        { nombre: "Policía en tu Colonia", texto: "Más policías caminando en las calles.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 24 }, efecto: { seguridad: 15, economia: -2 } },
        { nombre: "Calles con Luz", texto: "Más lámparas en las calles de noche.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 16 }, efecto: { seguridad: 9, transporte: 3 } },
        { nombre: "Nombrar un Nuevo Fiscal General", texto: "El Senado nombra al Fiscal que persigue los delitos (Art. 76).", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 6, pres: 0 }, efecto: { seguridad: 14 } },
      ] },
    { id: "desempleo", nivel: 2, titulo: "Gente sin trabajo", icono: "📉", sector: "economia",
      texto: "Cerraron dos fábricas y cientos se quedaron sin trabajo.",
      leyes: [
        { nombre: "Empleo Temporal", texto: "El gobierno da trabajo mientras encuentran otro.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 28 }, efecto: { economia: 15, seguridad: 2 } },
        { nombre: "Préstamos para Negocios", texto: "Préstamos baratos para abrir un negocio.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 18 }, efecto: { economia: 11 } },
        { nombre: "Menos Impuestos a Negocios Chicos", texto: "Los negocios chicos pagan menos impuestos.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 10, sen: 3, pres: 8 }, efecto: { economia: 13, educacion: -2 } },
      ] },
    { id: "maestros", nivel: 2, titulo: "Faltan maestros", icono: "👩‍🏫", sector: "educacion",
      texto: "Hay grupos de 50 alumnos y los maestros ganan poco.",
      leyes: [
        { nombre: "Mejor Sueldo a Maestros", texto: "Subir el sueldo de los maestros.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 28 }, efecto: { educacion: 16, economia: -3 } },
        { nombre: "Becas para Futuros Maestros", texto: "Becas para quien estudia para ser maestro.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 16 }, efecto: { educacion: 11 } },
        { nombre: "Universitarios que Enseñan", texto: "Estudiantes de universidad dan clases.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 6 }, efecto: { educacion: 8, economia: 1 } },
      ] },

    // ---------- NIVEL 3 · GRAVE ----------
    { id: "gobernador", nivel: 3, titulo: "Un estado sin gobierno", icono: "🚨", sector: "seguridad",
      texto: "El gobernador de un estado vecino desapareció y hay desorden.",
      leyes: [
        { nombre: "Poner un Gobernador Temporal", texto: "El Senado declara que no hay gobierno y pone uno temporal.", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 9, pres: 0 }, efecto: { seguridad: 24 } },
        { nombre: "Policías Trabajando Juntos", texto: "Policías de la ciudad y del estado se coordinan.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 28 }, efecto: { seguridad: 18, economia: -3 } },
        { nombre: "Refugios para Familias", texto: "Casa y comida para quien huye del desorden.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 20 }, efecto: { seguridad: 10, salud: 6 } },
      ] },
    { id: "epidemia", nivel: 3, titulo: "Brote de gripe", icono: "🤒", sector: "salud",
      texto: "Una gripe muy fuerte se contagia rápido en las escuelas.",
      leyes: [
        { nombre: "Vacunas Gratis", texto: "Vacunas gratis en escuelas y clínicas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 32 }, efecto: { salud: 22, educacion: 3 } },
        { nombre: "Clases en Línea", texto: "Clases desde casa mientras pasa el brote.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 14 }, efecto: { salud: 13, educacion: -4 } },
        { nombre: "Convenio de Vacunas con Otro País", texto: "Los convenios con otros países solo los aprueba el Senado.", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 8, pres: 0 }, efecto: { salud: 18 } },
      ] },
    { id: "crisis", nivel: 3, titulo: "Crisis de dinero", icono: "💸", sector: "economia",
      texto: "Todo subió de precio y a la gente ya no le alcanza.",
      leyes: [
        { nombre: "Precios Justos", texto: "Precio máximo para la comida básica.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 11, sen: 4, pres: 26 }, efecto: { economia: 18, salud: 3 } },
        { nombre: "Menos Impuestos a Familias", texto: "Las familias pagan menos impuestos un tiempo.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 13, sen: 4, pres: 12 }, efecto: { economia: 20, educacion: -3 } },
        { nombre: "Apoyo a Familias", texto: "Un apoyo de dinero cada mes a las familias.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 10, sen: 4, pres: 36 }, efecto: { economia: 16, salud: 4, educacion: 2 } },
      ] },
  ],
  desastres: [
    // ---------- DESTRUCCIÓN 1 · DAÑOS MENORES ----------
    { id: "granizo", desastre: true, nivel: 1, titulo: "Granizada", icono: "🌨️", sector: "transporte",
      texto: "Cayó granizo enorme: coches golpeados y coladeras tapadas.", danos: { transporte: 7, ambiente: 3 },
      leyes: [
        { nombre: "Limpieza de Coladeras", texto: "Destapar coladeras antes de cada temporada de lluvias.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 14 }, efecto: { transporte: 9, ambiente: 3 } },
        { nombre: "Alerta del Clima en el Cel", texto: "Avisar al cel de todos cuando venga una tormenta.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 10 }, efecto: { transporte: 6, seguridad: 2 } },
        { nombre: "Techos para Paradas de Camión", texto: "Techos fuertes en las paradas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { transporte: 7 } },
      ] },
    { id: "incendio", desastre: true, nivel: 1, titulo: "Incendio en el cerro", icono: "🔥", sector: "ambiente",
      texto: "Se quemó el bosque del cerro y el humo llega a la ciudad.", danos: { ambiente: 7, salud: 3 },
      leyes: [
        { nombre: "Más Bomberos Forestales", texto: "Contratar y equipar brigadas contra incendios.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 16 }, efecto: { ambiente: 9, salud: 2 } },
        { nombre: "Reforestar el Cerro", texto: "Plantar árboles donde se quemó.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 10 }, efecto: { ambiente: 10 } },
        { nombre: "Prohibido Hacer Fogatas", texto: "Multa por hacer fogatas en temporada seca.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 4 }, efecto: { ambiente: 6, seguridad: 1 } },
      ] },
    { id: "temblor", desastre: true, nivel: 1, titulo: "Temblor pequeño", icono: "📳", sector: "educacion",
      texto: "Tembló poquito, pero algunas escuelas quedaron cuarteadas.", danos: { educacion: 7, seguridad: 3 },
      leyes: [
        { nombre: "Revisar Escuelas", texto: "Ingenieros revisan que las escuelas sean seguras.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 14 }, efecto: { educacion: 9, seguridad: 2 } },
        { nombre: "Simulacros Cada Mes", texto: "Practicar qué hacer si tiembla.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 6 }, efecto: { seguridad: 5, educacion: 4 } },
        { nombre: "Alarma Sísmica en Escuelas", texto: "Bocinas que avisan antes de que llegue el temblor.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 12 }, efecto: { educacion: 6, seguridad: 4 } },
      ] },
    // ---------- DESTRUCCIÓN 2 · DESTRUCCIÓN FUERTE ----------
    { id: "inundacion", desastre: true, nivel: 2, titulo: "Inundación", icono: "🌊", sector: "transporte",
      texto: "Llovió muchísimo y varias colonias quedaron bajo el agua.", danos: { transporte: 9, salud: 4, economia: 3 },
      leyes: [
        { nombre: "Fondo para Desastres", texto: "Dinero guardado para limpiar y reparar rápido.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 26 }, efecto: { transporte: 12, salud: 4, economia: 2 } },
        { nombre: "Drenaje Nuevo", texto: "Tubos más grandes para que el agua se vaya.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { transporte: 12, ambiente: 3 } },
        { nombre: "No Construir Junto al Río", texto: "Prohibido hacer casas donde siempre se inunda.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 10 }, efecto: { transporte: 7, salud: 4, economia: -2 } },
      ] },
    { id: "sequia", desastre: true, nivel: 2, titulo: "Sequía", icono: "🏜️", sector: "ambiente",
      texto: "No ha llovido en meses: falta agua y se secan las cosechas.", danos: { ambiente: 8, economia: 5, salud: 3 },
      leyes: [
        { nombre: "Cuidar el Agua", texto: "Multas por desperdiciar agua y tandeo justo.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { ambiente: 10, salud: 4 } },
        { nombre: "Apoyo a Campesinos", texto: "Dinero para los que perdieron su cosecha.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 10, sen: 3, pres: 12 }, efecto: { economia: 10, ambiente: 3 } },
        { nombre: "Tratado de Agua con Otro País", texto: "Un tratado de agua con otro país: lo aprueba solo el Senado.", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 7, pres: 0 }, efecto: { ambiente: 9, salud: 3 } },
      ] },
    { id: "deslave", desastre: true, nivel: 2, titulo: "Deslave", icono: "⛰️", sector: "seguridad",
      texto: "Se vino abajo un cerro y tapó casas y carreteras.", danos: { seguridad: 8, transporte: 5, salud: 3 },
      leyes: [
        { nombre: "Rescate y Albergues", texto: "Rescatistas y lugares para dormir a quien perdió su casa.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 22 }, efecto: { seguridad: 11, salud: 4 } },
        { nombre: "Mapa de Zonas de Riesgo", texto: "Marcar dónde es peligroso vivir y mover a esas familias.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 14 }, efecto: { seguridad: 10, transporte: 3 } },
        { nombre: "Reabrir Carreteras", texto: "Máquinas para quitar la tierra del camino.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 20 }, efecto: { transporte: 9, economia: 3 } },
      ] },
    // ---------- DESTRUCCIÓN 3 · CATÁSTROFE ----------
    { id: "terremoto", desastre: true, nivel: 3, titulo: "Terremoto", icono: "🏚️", sector: "seguridad",
      texto: "Un terremoto muy fuerte tiró edificios. Hay heridos y calles rotas.", danos: { seguridad: 11, salud: 7, transporte: 5, educacion: 4 },
      leyes: [
        { nombre: "Declarar Zona de Desastre", texto: "Llega dinero y ayuda de todo el país.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 34 }, efecto: { seguridad: 14, salud: 6, transporte: 6 } },
        { nombre: "Reglas para Construir Seguro", texto: "Los edificios nuevos tienen que aguantar terremotos.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 11, sen: 4, pres: 20 }, efecto: { seguridad: 12, educacion: 5, economia: -3 } },
        { nombre: "Permiso a Militares Rescatistas", texto: "Soldados de otro país vienen a rescatar. Solo el Senado puede darles permiso de entrar (Art. 76).", propone: ["pres", "dip", "sen"], tipo: "senado", costo: { dip: 0, sen: 10, pres: 0 }, efecto: { seguridad: 12, salud: 6 } },
      ] },
    { id: "huracan", desastre: true, nivel: 3, titulo: "Huracán", icono: "🌀", sector: "economia",
      texto: "Un huracán destruyó negocios, árboles y luz en media ciudad.", danos: { economia: 11, ambiente: 6, transporte: 6, salud: 4 },
      leyes: [
        { nombre: "Reconstruir Negocios", texto: "Préstamos baratos para volver a abrir.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 32 }, efecto: { economia: 14, transporte: 5 } },
        { nombre: "Impuesto Solidario", texto: "Un impuesto temporal para reconstruir. Empieza en Diputados.", propone: ["pres", "dip", "sen"], tipo: "diputados", costo: { dip: 14, sen: 4, pres: 14 }, efecto: { economia: 10, transporte: 7, ambiente: 4, salud: 2 } },
        { nombre: "Refugios Anti-Huracán", texto: "Edificios fuertes para resguardar a la gente.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 11, sen: 4, pres: 24 }, efecto: { salud: 8, economia: 6, ambiente: 3 } },
      ] },
  ],
};

// Lado malo de cada ley: a qué sector perjudica y por qué.
// Cuánto baja depende del apoyo: Básica = todo, Buena = la mitad, Excelente = nada.
// El daño base depende del nivel del problema (dano_contra).
DATOS.dano_contra = { 1: 5, 2: 6, 3: 8 };
DATOS.contras = {
  "Ley de Recolección Diaria": ["seguridad", "Los camiones a todas horas hacen peligrosas las calles"],
  "Ley de Reciclaje": ["transporte", "Los camiones de reciclaje hacen más tráfico"],
  "Multas por Tirar Basura": ["seguridad", "Los policías andan multando en vez de cuidar"],
  "Ley de Calles Nuevas": ["ambiente", "Para ampliar calles cortan árboles"],
  "App de Baches": ["educacion", "El dinero sale de las computadoras de las escuelas"],
  "Impuesto a los Autos": ["economia", "Los que tienen auto pagan más"],
  "Ley de Parques Bonitos": ["educacion", "El dinero sale de las escuelas"],
  "Adopta un Parque": ["seguridad", "Los parques abiertos de noche se llenan de problemas"],
  "Parques con Deporte": ["transporte", "Las obras cierran calles"],
  "Ley del Silencio": ["economia", "Los bares venden menos"],
  "Multas por Ruido": ["seguridad", "Los vecinos se pelean con los bares"],
  "Bares Lejos de Casas": ["transporte", "Todos manejan lejos para ir a los bares"],
  "Ley de Adopción": ["ambiente", "Los refugios de perros ensucian los terrenos"],
  "Esterilización Gratis": ["educacion", "Se usa dinero que era para escuelas"],
  "Dueños Responsables": ["seguridad", "Hay que mandar policías a revisar casa por casa"],
  "Más Dinero para Hospitales": ["economia", "Suben los impuestos"],
  "Clínicas de Barrio": ["ambiente", "Se construyen en terrenos verdes"],
  "Impuesto a Refrescos": ["economia", "Las tienditas venden menos"],
  "Multas a Fábricas": ["economia", "Algunas fábricas cierran"],
  "Plantas para Limpiar Agua": ["transporte", "Las obras cierran calles por meses"],
  "Limpieza del Río": ["salud", "Los voluntarios se enferman con el agua sucia"],
  "Aprobar el Tratado": ["ambiente", "Más barcos y camiones contaminan"],
  "Apoyo para Vender Fuera": ["salud", "Lo mejor se vende fuera y aquí comemos peor"],
  "Cuidar lo Hecho Aquí": ["ambiente", "Las fábricas de aquí tienen menos reglas"],
  "Ayuda para el Pasaje": ["salud", "El dinero sale de las clínicas"],
  "Ciclovías": ["seguridad", "Hay más choques entre ciclistas y autos"],
  "Pase de Estudiante": ["economia", "Los camiones ganan menos y suben el pasaje a los demás"],
  "Impuesto para Escuelas": ["economia", "Todos pagan más impuestos"],
  "Escuelas Dignas": ["transporte", "Las obras cierran calles"],
  "Empresas Padrino": ["salud", "Las empresas venden comida chatarra en las escuelas"],
  "Policía en tu Colonia": ["salud", "Se recorta dinero de los hospitales para pagar policías"],
  "Calles con Luz": ["ambiente", "Más luz, más energía gastada"],
  "Nombrar un Nuevo Fiscal General": ["salud", "Se recorta dinero de salud para la Fiscalía"],
  "Empleo Temporal": ["educacion", "Los chavos dejan la escuela para trabajar"],
  "Préstamos para Negocios": ["seguridad", "Algunos no pagan y hay pleitos"],
  "Menos Impuestos a Negocios Chicos": ["educacion", "Hay menos dinero para escuelas"],
  "Mejor Sueldo a Maestros": ["economia", "Suben los impuestos"],
  "Becas para Futuros Maestros": ["salud", "El dinero sale de las clínicas"],
  "Universitarios que Enseñan": ["salud", "Los estudiantes de medicina dejan las clínicas para dar clases"],
  "Poner un Gobernador Temporal": ["educacion", "Se cancelan clases mientras se calma todo"],
  "Policías Trabajando Juntos": ["transporte", "Ponen retenes en todas las salidas de la ciudad"],
  "Refugios para Familias": ["economia", "Los refugios cuestan mucho"],
  "Vacunas Gratis": ["economia", "Comprar tantas vacunas cuesta mucho"],
  "Clases en Línea": ["educacion", "Muchos niños no tienen internet en casa"],
  "Convenio de Vacunas con Otro País": ["economia", "Hay que pagarle mucho al otro país"],
  "Precios Justos": ["seguridad", "Las tiendas esconden productos y hay pleitos"],
  "Menos Impuestos a Familias": ["educacion", "Hay menos dinero para escuelas"],
  "Apoyo a Familias": ["transporte", "Se recorta el dinero del transporte"],
  "Limpieza de Coladeras": ["salud", "Los trabajadores se enferman en el drenaje"],
  "Alerta del Clima en el Cel": ["educacion", "Suspenden clases por cualquier alerta"],
  "Techos para Paradas de Camión": ["ambiente", "Cortan árboles para ponerlos"],
  "Más Bomberos Forestales": ["seguridad", "Los bomberos dejan sola la ciudad"],
  "Reforestar el Cerro": ["transporte", "Cierran los caminos del cerro"],
  "Prohibido Hacer Fogatas": ["economia", "Los campamentos pierden turistas"],
  "Revisar Escuelas": ["salud", "Cierran escuelas y los niños se quedan sin desayuno escolar"],
  "Simulacros Cada Mes": ["transporte", "Paran las calles en cada simulacro"],
  "Alarma Sísmica en Escuelas": ["salud", "Las alarmas falsas asustan a todos"],
  "Fondo para Desastres": ["educacion", "El dinero sale de las escuelas"],
  "Drenaje Nuevo": ["seguridad", "Las obras dejan zanjas peligrosas"],
  "No Construir Junto al Río": ["ambiente", "La ciudad crece hacia el bosque"],
  "Cuidar el Agua": ["seguridad", "Hay pleitos por el agua entre vecinos"],
  "Apoyo a Campesinos": ["transporte", "Se recorta el dinero de las carreteras"],
  "Tratado de Agua con Otro País": ["seguridad", "Asaltan a las pipas de agua"],
  "Rescate y Albergues": ["educacion", "Las escuelas se usan de albergue"],
  "Mapa de Zonas de Riesgo": ["salud", "La gente desalojada vive amontonada y se enferma"],
  "Reabrir Carreteras": ["ambiente", "Para abrir paso tumban más cerro"],
  "Declarar Zona de Desastre": ["ambiente", "Tiran el escombro en los ríos"],
  "Reglas para Construir Seguro": ["ambiente", "Se corta más madera para construir"],
  "Permiso a Militares Rescatistas": ["transporte", "Cierran calles para que pasen los rescatistas"],
  "Reconstruir Negocios": ["ambiente", "Se construye sin cuidar la playa"],
  "Impuesto Solidario": ["educacion", "Hay menos dinero para escuelas"],
  "Refugios Anti-Huracán": ["transporte", "Las obras cierran calles"],
};
// Pone el lado malo en cada ley. Lo malo que ya traía la ley pasa a ser su lado malo.
for (const p of [...DATOS.problemas, ...DATOS.desastres]) for (const l of p.leyes) {
  for (const k in l.efecto) if (l.efecto[k] < 0) delete l.efecto[k];
  const [sector, por] = DATOS.contras[l.nombre];
  delete l.efecto[sector];
  l.contra = { sector, n: DATOS.dano_contra[p.nivel], por };
}

// Cuando un sector baja a protesta (menos de 40), su gente sale a protestar y aparece como problema
// con 3 leyes para rescatarlo. No pega al llegar ni baja cada día (ya baja por estar en protesta).
DATOS.protestas = {
  salud: { icono: "😷", texto: "Faltan doctores y medicinas. La gente hace fila desde la madrugada.", leyes: [
    { nombre: "Medicinas Gratis", texto: "Medicinas gratis en todas las clínicas.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { salud: 12 }, contra: ["economia", "Comprar tantas medicinas cuesta mucho"] },
    { nombre: "Más Médicos en Clínicas", texto: "Contratar médicos para los barrios.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { salud: 10 }, contra: ["transporte", "Las clínicas nuevas cierran calles"] },
    { nombre: "Campaña de Salud", texto: "Pláticas y revisiones en escuelas y plazas.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { salud: 8 }, contra: ["educacion", "Las escuelas pierden horas de clase en pláticas"] } ] },
  educacion: { icono: "📚", texto: "Maestros y alumnos marchan: no hay útiles, ni bancas, ni maestros.", leyes: [
    { nombre: "Útiles Gratis", texto: "Útiles escolares gratis para todos.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { educacion: 12 }, contra: ["economia", "Las papelerías venden menos"] },
    { nombre: "Escuelas de Tiempo Completo", texto: "Clases y comida hasta la tarde.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { educacion: 10 }, contra: ["transporte", "Más tráfico a la hora de salida"] },
    { nombre: "Bibliotecas Abiertas", texto: "Bibliotecas abiertas hasta la noche.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { educacion: 8 }, contra: ["seguridad", "Las bibliotecas de noche necesitan vigilancia"] } ] },
  seguridad: { icono: "🚨", texto: "Los vecinos cierran calles: dicen que ya no se puede salir de noche.", leyes: [
    { nombre: "Más Patrullas", texto: "Más patrullas recorriendo las colonias.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { seguridad: 12 }, contra: ["ambiente", "Más patrullas, más humo"] },
    { nombre: "Cámaras en las Calles", texto: "Cámaras en las esquinas más peligrosas.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { seguridad: 10 }, contra: ["salud", "La gente vive estresada con tanta cámara"] },
    { nombre: "Vecinos Vigilantes", texto: "Grupos de vecinos que se cuidan entre ellos.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { seguridad: 8 }, contra: ["transporte", "Los vecinos ponen rejas y cierran calles"] } ] },
  economia: { icono: "🏪", texto: "Los comerciantes cierran sus negocios en protesta: no venden nada.", leyes: [
    { nombre: "Apoyo a Tienditas", texto: "Dinero para que las tiendas de barrio no cierren.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { economia: 12 }, contra: ["ambiente", "Más bolsas y más basura"] },
    { nombre: "Ferias de Empleo", texto: "Ferias donde las empresas contratan gente.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { economia: 10 }, contra: ["transporte", "Las ferias tapan las calles"] },
    { nombre: "Luz Barata para Negocios", texto: "Descuento en la luz para negocios chicos.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { economia: 8 }, contra: ["salud", "Se recorta dinero de clínicas para pagar el descuento"] } ] },
  ambiente: { icono: "🌫️", texto: "Ambientalistas se encadenan a los árboles del centro.", leyes: [
    { nombre: "Plantar Mil Árboles", texto: "Árboles en todas las avenidas.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { ambiente: 12 }, contra: ["transporte", "Cierran calles para plantar"] },
    { nombre: "Días sin Auto", texto: "Un día a la semana no circulan autos.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { ambiente: 10 }, contra: ["economia", "Los negocios venden menos esos días"] },
    { nombre: "Limpieza de Barrancas", texto: "Sacar la basura de barrancas y ríos.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { ambiente: 8 }, contra: ["seguridad", "Los policías ayudan a limpiar y descuidan las calles"] } ] },
  transporte: { icono: "🚧", texto: "Los choferes bloquean las avenidas: nadie llega a ningún lado.", leyes: [
    { nombre: "Más Camiones", texto: "Comprar camiones nuevos para todas las rutas.", costo: { dip: 8, sen: 3, pres: 18 }, efecto: { transporte: 12 }, contra: ["ambiente", "Más camiones, más humo"] },
    { nombre: "Semáforos Inteligentes", texto: "Semáforos que se ajustan al tráfico.", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { transporte: 10 }, contra: ["educacion", "El dinero sale de las escuelas"] },
    { nombre: "Carril para el Camión", texto: "Un carril solo para camiones.", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { transporte: 8 }, contra: ["economia", "Los negocios pierden estacionamiento"] } ] },
};
for (const [k, pr] of Object.entries(DATOS.protestas)) for (const l of pr.leyes) {
  const [sector, por] = l.contra;
  Object.assign(l, { propone: ["pres", "dip", "sen"], tipo: "normal", contra: { sector, n: DATOS.dano_contra[2], por } });
}
