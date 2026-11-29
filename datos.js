// Problemas de la ciudad y sus leyes. Se pueden editar aquí.
// nivel: 1 = leve (sale seguido), 2 = medio, 3 = grave (sale poco y pega fuerte).
// propone: quién puede proponer la ley. tipo: "normal", "diputados" (impuestos: empieza en Diputados, Art. 72)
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
  problemas: [
    // ---------- NIVEL 1 · LEVE ----------
    { id: "basura", nivel: 1, titulo: "Basura en las calles", icono: "🗑️", sector: "ambiente",
      texto: "El camión de la basura ya casi no pasa.",
      leyes: [
        { nombre: "Ley de Recolección Diaria", texto: "Más camiones de basura todos los días.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 18 }, efecto: { ambiente: 10, salud: 3 } },
        { nombre: "Ley de Reciclaje", texto: "Todos separan la basura en casa.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 8 }, efecto: { ambiente: 10, salud: 1 } },
        { nombre: "Multas por Tirar Basura", texto: "Quien tire basura en la calle paga multa.", propone: ["dip"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { ambiente: 6, economia: 1 } },
      ] },
    { id: "baches", nivel: 1, titulo: "Calles con baches", icono: "🕳️", sector: "transporte",
      texto: "Los baches rompen llantas y hay mucho tráfico.",
      leyes: [
        { nombre: "Ley de Calles Nuevas", texto: "Arreglar las avenidas más importantes.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 20 }, efecto: { transporte: 11, economia: 1 } },
        { nombre: "App de Baches", texto: "La gente reporta baches y se tapan rápido.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 8 }, efecto: { transporte: 7 } },
        { nombre: "Impuesto a los Autos", texto: "Los autos pagan un poco para arreglar calles.", propone: ["pres", "dip"], tipo: "diputados", costo: { dip: 7, sen: 2, pres: 6 }, efecto: { transporte: 11, economia: -2 } },
      ] },
    { id: "parques", nivel: 1, titulo: "Parques descuidados", icono: "🛝", sector: "ambiente",
      texto: "Los juegos están rotos y el pasto está seco.",
      leyes: [
        { nombre: "Ley de Parques Bonitos", texto: "Dinero para arreglar y regar los parques.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 16 }, efecto: { ambiente: 10, salud: 2 } },
        { nombre: "Adopta un Parque", texto: "Vecinos y escuelas cuidan un parque.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 6 }, efecto: { ambiente: 7, educacion: 2 } },
        { nombre: "Parques con Deporte", texto: "Canchas y aparatos para hacer ejercicio.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 12 }, efecto: { ambiente: 6, salud: 5 } },
      ] },
    { id: "ruido", nivel: 1, titulo: "Mucho ruido en las noches", icono: "🔊", sector: "salud",
      texto: "Fiestas y bares no dejan dormir a los vecinos.",
      leyes: [
        { nombre: "Ley del Silencio", texto: "Después de las 11 de la noche, volumen bajo.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { salud: 9, economia: -1 } },
        { nombre: "Multas por Ruido", texto: "Multa a los lugares muy ruidosos.", propone: ["dip"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { salud: 7, economia: 1 } },
        { nombre: "Bares Lejos de Casas", texto: "Los bares nuevos solo en zonas de comercio.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 10 }, efecto: { salud: 8, seguridad: 2 } },
      ] },
    { id: "perros", nivel: 1, titulo: "Perros en la calle", icono: "🐕", sector: "salud",
      texto: "Hay muchos perros sin dueño y algunos muerden.",
      leyes: [
        { nombre: "Ley de Adopción", texto: "Refugios y campañas para adoptar perros.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 14 }, efecto: { salud: 9, seguridad: 2 } },
        { nombre: "Esterilización Gratis", texto: "Operar gratis a perros y gatos.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 12 }, efecto: { salud: 8 } },
        { nombre: "Dueños Responsables", texto: "Multa a quien abandone a su mascota.", propone: ["dip"], tipo: "normal", costo: { dip: 4, sen: 2, pres: 5 }, efecto: { salud: 6, economia: 1 } },
      ] },

    // ---------- NIVEL 2 · MEDIO ----------
    { id: "hospitales", nivel: 2, titulo: "Hospitales llenos", icono: "🏥", sector: "salud",
      texto: "En urgencias la gente espera horas.",
      leyes: [
        { nombre: "Más Dinero para Hospitales", texto: "Más doctores, camas y medicinas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 10, sen: 4, pres: 25 }, efecto: { salud: 16, economia: -4 } },
        { nombre: "Clínicas de Barrio", texto: "Clínicas chicas en cada colonia.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 15 }, efecto: { salud: 10, transporte: 2 } },
        { nombre: "Impuesto a Refrescos", texto: "Los refrescos pagan impuesto y eso paga salud.", propone: ["pres", "dip"], tipo: "diputados", costo: { dip: 9, sen: 3, pres: 10 }, efecto: { salud: 12, economia: 3 } },
      ] },
    { id: "rio", nivel: 2, titulo: "Río contaminado", icono: "🏭", sector: "ambiente",
      texto: "Una fábrica tira basura al río.",
      leyes: [
        { nombre: "Multas a Fábricas", texto: "Las fábricas que contaminen pagan mucho.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 15 }, efecto: { ambiente: 16, economia: -3 } },
        { nombre: "Plantas para Limpiar Agua", texto: "El gobierno construye plantas de agua limpia.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 30 }, efecto: { ambiente: 14, salud: 4 } },
        { nombre: "Limpieza del Río", texto: "Voluntarios y escuelas limpian el río.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 8 }, efecto: { ambiente: 8, educacion: 3 } },
      ] },
    { id: "tratado", nivel: 2, titulo: "Trato con otro país", icono: "🤝", sector: "economia",
      texto: "Otro país quiere comprarnos y vendernos más cosas.",
      leyes: [
        { nombre: "Aprobar el Tratado", texto: "Los tratados con otros países solo los aprueba el Senado.", propone: ["sen"], tipo: "senado", costo: { dip: 0, sen: 6, pres: 0 }, efecto: { economia: 18, transporte: 3 } },
        { nombre: "Apoyo para Vender Fuera", texto: "Ayuda a negocios chicos para vender a otros países.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 20 }, efecto: { economia: 12 } },
        { nombre: "Cuidar lo Hecho Aquí", texto: "Impuesto a productos de fuera.", propone: ["dip"], tipo: "diputados", costo: { dip: 7, sen: 2, pres: 5 }, efecto: { economia: 9, ambiente: -2 } },
      ] },
    { id: "transporte", nivel: 2, titulo: "Camión muy caro", icono: "🚌", sector: "transporte",
      texto: "Subió el pasaje y mucha gente ya no puede pagarlo.",
      leyes: [
        { nombre: "Ayuda para el Pasaje", texto: "El gobierno paga una parte del pasaje.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 28 }, efecto: { transporte: 16, economia: -3 } },
        { nombre: "Ciclovías", texto: "Carriles seguros para ir en bici.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 12 }, efecto: { transporte: 9, ambiente: 5, salud: 2 } },
        { nombre: "Pase de Estudiante", texto: "Los estudiantes viajan gratis.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 14 }, efecto: { transporte: 8, educacion: 6 } },
      ] },
    { id: "escuelas", nivel: 2, titulo: "Escuelas en mal estado", icono: "🏫", sector: "educacion",
      texto: "Techos con goteras y salones sin bancas.",
      leyes: [
        { nombre: "Impuesto para Escuelas", texto: "Las empresas grandes pagan un poco más para arreglar escuelas.", propone: ["pres", "dip"], tipo: "diputados", costo: { dip: 11, sen: 4, pres: 10 }, efecto: { educacion: 17, economia: -4 } },
        { nombre: "Escuelas Dignas", texto: "Dinero directo para reparar escuelas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 26 }, efecto: { educacion: 14 } },
        { nombre: "Empresas Padrino", texto: "Empresas arreglan escuelas a cambio de anuncios.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 6 }, efecto: { educacion: 8, economia: 2 } },
      ] },
    { id: "robos", nivel: 2, titulo: "Muchos robos", icono: "🦹", sector: "seguridad",
      texto: "Subieron los asaltos en el centro.",
      leyes: [
        { nombre: "Policía en tu Colonia", texto: "Más policías caminando en las calles.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 24 }, efecto: { seguridad: 15, economia: -2 } },
        { nombre: "Calles con Luz", texto: "Más lámparas en las calles de noche.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 6, sen: 2, pres: 16 }, efecto: { seguridad: 9, transporte: 3 } },
        { nombre: "Nuevo Jefe de la Guardia Nacional", texto: "El Senado aprueba al nuevo jefe y su plan.", propone: ["sen"], tipo: "senado", costo: { dip: 0, sen: 6, pres: 0 }, efecto: { seguridad: 14 } },
      ] },
    { id: "desempleo", nivel: 2, titulo: "Gente sin trabajo", icono: "📉", sector: "economia",
      texto: "Cerraron dos fábricas y cientos se quedaron sin trabajo.",
      leyes: [
        { nombre: "Empleo Temporal", texto: "El gobierno da trabajo mientras encuentran otro.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 28 }, efecto: { economia: 15, seguridad: 2 } },
        { nombre: "Préstamos para Negocios", texto: "Préstamos baratos para abrir un negocio.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 18 }, efecto: { economia: 11 } },
        { nombre: "Menos Impuestos a Negocios Chicos", texto: "Los negocios chicos pagan menos impuestos.", propone: ["pres", "dip"], tipo: "diputados", costo: { dip: 10, sen: 3, pres: 8 }, efecto: { economia: 13, educacion: -2 } },
      ] },
    { id: "maestros", nivel: 2, titulo: "Faltan maestros", icono: "👩‍🏫", sector: "educacion",
      texto: "Hay grupos de 50 alumnos y los maestros ganan poco.",
      leyes: [
        { nombre: "Mejor Sueldo a Maestros", texto: "Subir el sueldo de los maestros.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 9, sen: 3, pres: 28 }, efecto: { educacion: 16, economia: -3 } },
        { nombre: "Becas para Futuros Maestros", texto: "Becas para quien estudia para ser maestro.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 7, sen: 3, pres: 16 }, efecto: { educacion: 11 } },
        { nombre: "Universitarios que Enseñan", texto: "Estudiantes de universidad dan clases.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 5, sen: 2, pres: 6 }, efecto: { educacion: 8, economia: 1 } },
      ] },

    // ---------- NIVEL 3 · GRAVE ----------
    { id: "gobernador", nivel: 3, titulo: "Un estado sin gobierno", icono: "🚨", sector: "seguridad",
      texto: "El gobernador de un estado vecino desapareció y hay desorden.",
      leyes: [
        { nombre: "Poner un Gobernador Temporal", texto: "El Senado declara que no hay gobierno y pone uno temporal.", propone: ["sen"], tipo: "senado", costo: { dip: 0, sen: 9, pres: 0 }, efecto: { seguridad: 24 } },
        { nombre: "Policías Trabajando Juntos", texto: "Policías de la ciudad y del estado se coordinan.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 28 }, efecto: { seguridad: 18, economia: -3 } },
        { nombre: "Refugios para Familias", texto: "Casa y comida para quien huye del desorden.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 20 }, efecto: { seguridad: 10, salud: 6 } },
      ] },
    { id: "epidemia", nivel: 3, titulo: "Brote de gripe", icono: "🤒", sector: "salud",
      texto: "Una gripe muy fuerte se contagia rápido en las escuelas.",
      leyes: [
        { nombre: "Vacunas Gratis", texto: "Vacunas gratis en escuelas y clínicas.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 32 }, efecto: { salud: 22, educacion: 3 } },
        { nombre: "Clases en Línea", texto: "Clases desde casa mientras pasa el brote.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 8, sen: 3, pres: 14 }, efecto: { salud: 13, educacion: -4 } },
        { nombre: "Convenio de Vacunas con Otro País", texto: "Los convenios con otros países solo los aprueba el Senado.", propone: ["sen"], tipo: "senado", costo: { dip: 0, sen: 8, pres: 0 }, efecto: { salud: 18 } },
      ] },
    { id: "inundacion", nivel: 3, titulo: "Inundación", icono: "🌊", sector: "transporte",
      texto: "Llovió muchísimo y varias colonias quedaron bajo el agua.",
      leyes: [
        { nombre: "Fondo para Desastres", texto: "Dinero rápido para limpiar y reparar.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 12, sen: 4, pres: 34 }, efecto: { transporte: 20, salud: 4, economia: -4 } },
        { nombre: "Drenaje Nuevo", texto: "Tubos más grandes para que el agua se vaya.", propone: ["dip", "sen"], tipo: "normal", costo: { dip: 10, sen: 3, pres: 24 }, efecto: { transporte: 15, ambiente: 4 } },
        { nombre: "Dejar Entrar Ayuda de Otro País", texto: "El Senado deja que soldados de otro país vengan a ayudar.", propone: ["sen"], tipo: "senado", costo: { dip: 0, sen: 8, pres: 0 }, efecto: { transporte: 16, seguridad: 3 } },
      ] },
    { id: "crisis", nivel: 3, titulo: "Crisis de dinero", icono: "💸", sector: "economia",
      texto: "Todo subió de precio y a la gente ya no le alcanza.",
      leyes: [
        { nombre: "Precios Justos", texto: "Precio máximo para la comida básica.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 11, sen: 4, pres: 26 }, efecto: { economia: 18, salud: 3 } },
        { nombre: "Menos Impuestos a Familias", texto: "Las familias pagan menos impuestos un tiempo.", propone: ["pres", "dip"], tipo: "diputados", costo: { dip: 13, sen: 4, pres: 12 }, efecto: { economia: 20, educacion: -3 } },
        { nombre: "Apoyo a Familias", texto: "Un apoyo de dinero cada mes a las familias.", propone: ["pres", "dip", "sen"], tipo: "normal", costo: { dip: 10, sen: 4, pres: 36 }, efecto: { economia: 16, salud: 4, educacion: 2 } },
      ] },
  ],
};
