// Eventos con decisión, premios de peticiones y textos del diario.
// Evento: quien = rol que decide. si / no = lista de resultados posibles; se sortea uno según p (%).
// Resultado: texto, efecto (sectores; "todos" = a cada uno), monedas,
//   despues: { dias, texto, efecto, monedas } = algo que llega días después,
//   largo: { dias, texto, efecto } = efecto que se repite cada día durante varios días,
//   sigue: { id, dias } = la historia continúa con otro evento (si dicen No, la historia se acaba).
// cadena: true = solo sale como continuación de otro evento.
// Las probabilidades no se ven en el juego: la gente decide sin saber qué va a salir.
DATOS.eventos = [
  { id: "logo", quien: "pres", icono: "🥤", titulo: "Parque con logo",
    texto: "Una empresa de refrescos ofrece arreglar todos los parques… si los pintan de rojo y ponen su logo gigante.",
    si: [
      { p: 60, texto: "Los parques quedaron bonitos (y muy rojos).", efecto: { ambiente: 6, economia: 2 },
        despues: { dias: 3, texto: "En redes se burlan del «Parque Refresquito» y la gente toma más refresco.", efecto: { salud: -3 } } },
      { p: 40, texto: "La empresa pintó la mitad y se fue. Los parques quedaron a medias.", efecto: { ambiente: 2 },
        despues: { dias: 2, texto: "Los juegos pintados a medias se oxidaron.", efecto: { ambiente: -3 } } }],
    no: [
      { p: 70, texto: "Los parques siguen igual de descuidados.", efecto: { ambiente: -1 } },
      { p: 30, texto: "¡Sorpresa! Una empresa de jugos naturales se ofreció a arreglarlos sin logo.", efecto: { ambiente: 4 } }] },

  { id: "ronquidos", quien: "dip", icono: "😴", titulo: "El diputado dormilón",
    texto: "Un diputado se durmió en plena sesión y sus ronquidos salieron en vivo en la tele. ¿Le descuentan el día?",
    si: [
      { p: 60, texto: "La gente aplaude, pero varios diputados se enojan y no van a votar hoy.", efecto: { todos: 1 }, monedas: { dip: -4 } },
      { p: 40, texto: "Los diputados se ofendieron y hacen huelga de brazos caídos.", monedas: { dip: -8 } }],
    no: [
      { p: 50, texto: "Ya hay memes del «diputado ronquidos» por todos lados.", efecto: { todos: -1 } },
      { p: 50, texto: "Lo invitaron a un programa de la tele, se rió de sí mismo y a la gente se le olvidó." }] },

  { id: "medicos", quien: "dip", icono: "🩺", titulo: "Médicos en huelga",
    texto: "Los médicos de los hospitales públicos amenazan con huelga si no les suben el sueldo.",
    si: [
      { p: 75, texto: "Les suben el sueldo y siguen trabajando.", efecto: { salud: 6 }, monedas: { dip: -6 } },
      { p: 25, texto: "Les suben el sueldo… y ahora las enfermeras piden lo mismo.", efecto: { salud: 6 }, monedas: { dip: -6 },
        despues: { dias: 2, texto: "Las enfermeras también consiguieron aumento.", monedas: { dip: -5 } } }],
    no: [
      { p: 60, texto: "Los médicos están muy molestos.", efecto: { salud: -3 },
        despues: { dias: 2, texto: "Los médicos hicieron un paro de un día. Las clínicas cerraron.", efecto: { salud: -4 } } },
      { p: 40, texto: "Los médicos se aguantan, pero algunos se van a hospitales privados.",
        largo: { dias: 4, texto: "Faltan médicos en los hospitales", efecto: { salud: -1 } } }] },

  { id: "concierto", quien: "pres", icono: "🎤", titulo: "Concierto gratis",
    texto: "Un cantante famoso quiere dar un concierto gratis en el centro. Pide que el gobierno pague la seguridad.",
    si: [
      { p: 50, texto: "¡Fue un éxito! Aunque hubo algunos empujones.", efecto: { todos: 2, seguridad: -2 }, monedas: { pres: -10 } },
      { p: 30, texto: "Llovió y casi nadie fue. Igual hubo que pagar la seguridad.", monedas: { pres: -10 } },
      { p: 20, texto: "El cantante se enamoró de la ciudad y ahora la menciona en sus canciones.", efecto: { todos: 1 }, monedas: { pres: -10 },
        largo: { dias: 5, texto: "Llegan turistas por la canción", efecto: { economia: 1 } } }],
    no: [
      { p: 80, texto: "No pasa nada… pero en redes les dicen aburridos." },
      { p: 20, texto: "El concierto se hizo en la ciudad de al lado y medio mundo se fue para allá.", efecto: { economia: -2 } }] },

  { id: "aguacate", quien: "sen", icono: "🥑", titulo: "Venta de aguacates",
    texto: "Otro país quiere comprarnos muchísimos aguacates. Es buen negocio, pero aquí van a subir de precio.",
    si: [
      { p: 65, texto: "Entra mucho dinero a la ciudad.", efecto: { economia: 7 },
        despues: { dias: 3, texto: "Ya no alcanza para el guacamole y la gente come peor.", efecto: { salud: -3 } } },
      { p: 35, texto: "Entra mucho dinero y los aguacateros contratan más gente.", efecto: { economia: 5 },
        largo: { dias: 5, texto: "Más empleos en las huertas", efecto: { economia: 1 } } }],
    no: [
      { p: 60, texto: "Los productores de aguacate están decepcionados.", efecto: { economia: -2 } },
      { p: 40, texto: "Con aguacates baratos, todos comen más sano.", efecto: { salud: 2 } }] },

  { id: "bosque", quien: "sen", icono: "🌲", titulo: "Bosque o centro comercial",
    texto: "Una constructora pide permiso para cortar un bosque y hacer un centro comercial enorme.",
    si: [
      { p: 100, texto: "Hay nuevos empleos, pero ya no hay bosque.", efecto: { economia: 6, ambiente: -6 },
        largo: { dias: 5, texto: "Sin el bosque, el aire está peor", efecto: { ambiente: -1 } } }],
    no: [
      { p: 100, texto: "El bosque se queda. Los vecinos lo celebran.", efecto: { ambiente: 2 } }] },

  { id: "becas", quien: "dip", icono: "🎒", titulo: "Becas para prepa",
    texto: "Estudiantes de prepa piden becas para no dejar la escuela.",
    si: [
      { p: 70, texto: "Miles de chavos siguen estudiando.", efecto: { educacion: 7 }, monedas: { dip: -5 } },
      { p: 30, texto: "Los becados siguen estudiando y luego consiguen buenos trabajos.", efecto: { educacion: 4 }, monedas: { dip: -5 },
        largo: { dias: 6, texto: "Los becados ya trabajan", efecto: { economia: 1 } } }],
    no: [
      { p: 50, texto: "Los estudiantes hacen una marcha.", efecto: { educacion: -2 },
        despues: { dias: 3, texto: "Algunos chavos dejaron la escuela para trabajar.", efecto: { educacion: -3 } } },
      { p: 50, texto: "Una empresa les dio becas a los estudiantes. Se salvaron.", efecto: { educacion: 1 } }] },

  { id: "bache", quien: "pres", icono: "🎂", titulo: "El bache famoso",
    texto: "Un bache es tan grande que la gente le puso nombre y le hace fiestas de cumpleaños. ¿Lo tapan?",
    si: [
      { p: 60, texto: "Adiós, «Don Bache». Los coches pasan tranquilos.", efecto: { transporte: 4 }, monedas: { pres: -6 } },
      { p: 40, texto: "Lo taparon, pero la gente le hizo funeral a Don Bache y está triste.", efecto: { transporte: 4, todos: -1 }, monedas: { pres: -6 } }],
    no: [
      { p: 50, texto: "Llegan turistas a tomarse fotos con el bache… y se le caen las llantas a un camión.", efecto: { economia: 2, transporte: -3 } },
      { p: 50, texto: "Un camión cayó en el bache y salió en las noticias de todo el país.", efecto: { transporte: -4, seguridad: -1 } }] },

  { id: "patines", quien: "pres", icono: "🛴", titulo: "Policías en patín",
    texto: "Un asesor propone que la policía ande en patines eléctricos. ¿Lo prueban?",
    si: [
      { p: 40, texto: "Los policías llegan más rápido a todos lados.", efecto: { seguridad: 4 }, monedas: { pres: -8 } },
      { p: 60, texto: "Compraron los patines. A ver qué tal…", monedas: { pres: -8 },
        despues: { dias: 2, texto: "Un policía se cayó del patín en pleno noticiero. Nadie los toma en serio.", efecto: { seguridad: -3 } } }],
    no: [
      { p: 100, texto: "Siguen en patrulla, como siempre." }] },

  { id: "fraude", quien: "dip", icono: "🕵️", titulo: "Obra carísima",
    texto: "Un periodista descubre que un puente costó el triple de lo que debía. ¿Abren una investigación?",
    si: [
      { p: 100, texto: "Empieza la investigación. Va para largo…", monedas: { dip: -4 }, sigue: { id: "fraude2", dias: 2 } }],
    no: [
      { p: 70, texto: "Nadie investiga nada.",
        despues: { dias: 2, texto: "El escándalo creció: hay marchas en el centro.", efecto: { seguridad: -4, economia: -2 } } },
      { p: 30, texto: "Nadie investiga y, por ahora, nadie se enteró." }] },
  { id: "fraude2", cadena: true, quien: "dip", icono: "🕵️", titulo: "La investigación del puente",
    texto: "La investigación encontró al culpable: es amigo de un diputado muy importante. ¿Siguen hasta el final?",
    si: [
      { p: 60, texto: "¡A la cárcel! Regresan el dinero del puente.", efecto: { economia: 4, seguridad: 3 }, monedas: { pres: 10 } },
      { p: 40, texto: "Lo meten a la cárcel, pero su amigo diputado convence a otros de no votar unos días.", efecto: { seguridad: 3 }, monedas: { dip: -10 } }],
    no: [
      { p: 100, texto: "Se cierra el caso. La gente dice que se taparon entre ellos.", efecto: { todos: -2 } }] },

  { id: "vecino", quien: "sen", icono: "🤝", titulo: "Un país pide ayuda",
    texto: "Un país vecino tuvo un terremoto y pide ayuda. El Senado decide si se manda.",
    si: [
      { p: 70, texto: "Se mandan rescatistas y víveres.", monedas: { sen: -3, pres: -8 },
        despues: { dias: 4, texto: "El país vecino agradece la ayuda con un buen trato comercial.", efecto: { economia: 6, todos: 1 } } },
      { p: 30, texto: "Se mandan rescatistas y víveres.", monedas: { sen: -3, pres: -8 },
        despues: { dias: 4, texto: "El país vecino ni dio las gracias. Bueno, se hizo lo correcto.", efecto: { todos: 1 } } }],
    no: [
      { p: 60, texto: "Nadie dice nada… pero se nota.", efecto: { todos: -1 } },
      { p: 40, texto: "Otros países mandaron ayuda. Nadie se fijó en nosotros." }] },

  { id: "taco", quien: "dip", icono: "🌮", titulo: "Día del Taco",
    texto: "Proponen un día feriado nuevo: el Día Nacional del Taco.",
    si: [
      { p: 50, texto: "¡Fiesta en toda la ciudad! Pero ese día nadie trabaja.", efecto: { todos: 2, economia: -4 } },
      { p: 50, texto: "¡Fiesta! Y los taqueros vendieron como nunca.", efecto: { todos: 2, economia: 1 } }],
    no: [
      { p: 100, texto: "Los taqueros están tristes." }] },

  { id: "fabrica", quien: "sen", icono: "🏭", titulo: "Fábrica con humo",
    texto: "Una fábrica tira humo negro todo el día. Si la cierran, 500 personas se quedan sin trabajo.",
    si: [
      { p: 100, texto: "Se cierra la fábrica. El aire está más limpio.", efecto: { ambiente: 6, salud: 2, economia: -5 } }],
    no: [
      { p: 60, texto: "La fábrica sigue y el humo también.", efecto: { ambiente: -3 },
        despues: { dias: 3, texto: "Muchos niños tienen tos por el humo de la fábrica.", efecto: { salud: -3 } } },
      { p: 40, texto: "La fábrica promete poner filtros… algún día.", efecto: { ambiente: -1 },
        largo: { dias: 4, texto: "El humo de la fábrica sigue", efecto: { ambiente: -1 } } }] },

  { id: "internet", quien: "dip", icono: "📶", titulo: "Internet gratis",
    texto: "Proponen internet gratis en todas las plazas y bibliotecas.",
    si: [
      { p: 70, texto: "Los estudiantes ya pueden hacer la tarea en la plaza.", efecto: { educacion: 4, economia: 2 }, monedas: { dip: -5 } },
      { p: 30, texto: "La red se cae a cada rato y casi nadie la usa.", monedas: { dip: -5 } }],
    no: [
      { p: 100, texto: "Todo sigue igual.", efecto: { educacion: -1 } }] },

  { id: "perritos", quien: "pres", icono: "🐶", titulo: "Perros en la oficina",
    texto: "Los trabajadores del gobierno piden poder llevar a sus perros a la oficina.",
    si: [
      { p: 45, texto: "Todos trabajan más contentos.", efecto: { todos: 1 } },
      { p: 30, texto: "Los perros duermen todo el día. Nada cambió." },
      { p: 25, texto: "Ya llegaron los perros. A ver qué pasa…",
        despues: { dias: 2, texto: "Un perro se comió unos papeles importantes y mordió a un visitante.", efecto: { salud: -2 }, monedas: { pres: -4 } } }],
    no: [
      { p: 100, texto: "Los perros se quedan en casa." }] },

  { id: "youtuber", quien: "dip", icono: "📹", titulo: "Video en la Cámara",
    texto: "Un youtuber muy famoso quiere grabar un video dentro de la Cámara de Diputados.",
    si: [
      { p: 50, texto: "Millones de chavos aprenden cómo se hacen las leyes.", efecto: { educacion: 3 },
        despues: { dias: 2, texto: "En el video salió un diputado jugando en el cel en plena sesión.", efecto: { todos: -1 } } },
      { p: 30, texto: "El video se volvió material para las clases.", efecto: { educacion: 2 },
        largo: { dias: 4, texto: "Las escuelas usan el video", efecto: { educacion: 1 } } },
      { p: 20, texto: "El youtuber les hizo bromas pesadas a los diputados.", efecto: { todos: -1 }, monedas: { dip: -4 } }],
    no: [
      { p: 60, texto: "El youtuber hace un video quejándose del gobierno.", efecto: { todos: -1 } },
      { p: 40, texto: "El youtuber se fue a grabar a otro lado." }] },

  { id: "nocturno", quien: "sen", icono: "🌙", titulo: "Camiones de noche",
    texto: "Proponen que haya camiones toda la noche para la gente que trabaja tarde.",
    si: [
      { p: 70, texto: "La gente llega segura a su casa.", efecto: { transporte: 5, seguridad: 2 }, monedas: { sen: -2, pres: -6 } },
      { p: 30, texto: "Casi nadie se sube de noche. Los camiones andan vacíos.", efecto: { transporte: 1 }, monedas: { sen: -2, pres: -6 } }],
    no: [
      { p: 100, texto: "Los que trabajan de noche siguen caminando.", efecto: { transporte: -2 } }] },

  { id: "extradicion", quien: "pres", icono: "🚔", titulo: "Banda de ladrones",
    texto: "Atraparon a una banda que robaba bancos. Otro país pide que se los entreguen porque allá también robaron.",
    si: [
      { p: 80, texto: "Se los llevan. La ciudad se ahorra la cárcel.", efecto: { seguridad: 3 }, monedas: { pres: 5 } },
      { p: 20, texto: "En el camino al aeropuerto… se escaparon.", efecto: { seguridad: -4 } }],
    no: [
      { p: 70, texto: "Se quedan presos aquí. Cuesta, pero la gente se siente más segura.", efecto: { seguridad: 5 }, monedas: { pres: -6 } },
      { p: 30, texto: "Se quedan aquí… e intentaron escaparse de la cárcel.", efecto: { seguridad: -2 }, monedas: { pres: -6 } }] },

  // ---- Trampas: suenan bien pero siempre salen mal (o al revés) ----
  { id: "inversionista", quien: "pres", icono: "🎩", titulo: "Inversionista generoso",
    texto: "Un señor muy elegante promete invertir un millón en la ciudad. Solo pide que le adelanten un poco «para los trámites».",
    si: [
      { p: 100, texto: "Le dieron el dinero… y nunca regresó. Era un estafador.", efecto: { todos: -1 }, monedas: { pres: -15 } }],
    no: [
      { p: 100, texto: "Días después salió en las noticias: era un estafador buscado en 5 países. ¡Se salvaron!", efecto: { todos: 1 } }] },
  { id: "grafiteros", quien: "dip", icono: "🎨", titulo: "Grafiteros en el centro",
    texto: "Un grupo de grafiteros pide permiso para pintar las bardas del centro. Suena a vandalismo…",
    si: [
      { p: 100, texto: "¡Pintaron murales increíbles! La gente viene a tomarse fotos.", efecto: { ambiente: 3, economia: 2 },
        largo: { dias: 5, texto: "Turistas por los murales", efecto: { economia: 1 } } }],
    no: [
      { p: 100, texto: "Pintaron de todos modos, sin permiso… y quedó feo.", efecto: { seguridad: -2, ambiente: -1 } }] },
  { id: "robots", quien: "sen", icono: "🤖", titulo: "Robots policías",
    texto: "Una empresa ofrece robots policías GRATIS para probarlos en la ciudad. ¡Como en las películas!",
    si: [
      { p: 100, texto: "Llegaron los robots. Se ven muy modernos…", efecto: { seguridad: 1 },
        despues: { dias: 2, texto: "Los robots se descompusieron con la lluvia, uno persiguió a un perro hasta el río y la empresa cobró la reparación.", efecto: { seguridad: -3 }, monedas: { pres: -8 } } }],
    no: [
      { p: 100, texto: "Todo sigue igual. Otra ciudad aceptó los robots… y salió en las noticias por el desastre." }] },

  // ---- Historias que siguen varios días (si dicen No, se acaban) ----
  { id: "metro", quien: "pres", icono: "🚇", titulo: "¿Un metro?",
    texto: "Una empresa propone construir un metro. Primero hay que pagar un estudio.",
    si: [
      { p: 100, texto: "Empieza el estudio del metro…", monedas: { pres: -8 }, sigue: { id: "metro2", dias: 3 } }],
    no: [
      { p: 100, texto: "Nada de metro. La gente sigue en el tráfico." }] },
  { id: "metro2", cadena: true, quien: "sen", icono: "🚇", titulo: "El préstamo del metro",
    texto: "El estudio salió bien. Para construir el metro, el Senado tiene que aprobar un préstamo de otro país.",
    si: [
      { p: 70, texto: "¡Empiezan las obras! Mientras, hay tráfico por todos lados.", efecto: { transporte: -3 }, monedas: { sen: -3, pres: -8 }, sigue: { id: "metro3", dias: 3 } },
      { p: 30, texto: "El préstamo trae condiciones raras, pero empiezan las obras.", efecto: { transporte: -3, economia: -3 }, monedas: { sen: -3 }, sigue: { id: "metro3", dias: 3 } }],
    no: [
      { p: 100, texto: "Se cancela el metro. El estudio quedó guardado en un cajón.", efecto: { todos: -1 } }] },
  { id: "metro3", cadena: true, quien: "pres", icono: "🚇", titulo: "¡El metro está listo!",
    texto: "Terminaron el metro. ¿Hacen una gran inauguración?",
    si: [
      { p: 60, texto: "¡Gran fiesta y metro nuevo!", efecto: { transporte: 8, todos: 1 }, monedas: { pres: -6 },
        largo: { dias: 6, texto: "El metro ayuda a todos", efecto: { transporte: 1 } } },
      { p: 40, texto: "En la inauguración el metro se quedó atorado con el Presidente adentro. Hay memes por semanas.", efecto: { transporte: 8, todos: -1 }, monedas: { pres: -6 },
        largo: { dias: 6, texto: "El metro ayuda a todos", efecto: { transporte: 1 } } }],
    no: [
      { p: 100, texto: "Lo abren sin fiesta. Igual funciona.", efecto: { transporte: 8 },
        largo: { dias: 6, texto: "El metro ayuda a todos", efecto: { transporte: 1 } } }] },

  { id: "juegos", quien: "dip", icono: "🏅", titulo: "¿Sede de los juegos?",
    texto: "La ciudad puede pedir ser sede de unos juegos deportivos internacionales.",
    si: [
      { p: 100, texto: "Mandaron la solicitud. A esperar la respuesta…", monedas: { dip: -4 }, sigue: { id: "juegos2", dias: 3 } }],
    no: [
      { p: 100, texto: "No se mandó nada. Ni quién se entere." }] },
  { id: "juegos2", cadena: true, quien: "pres", icono: "🏟️", titulo: "¡Los escogieron!",
    texto: "¡La ciudad será sede de los juegos! Pero hay que construir un estadio carísimo.",
    si: [
      { p: 50, texto: "Se construye el estadio.", monedas: { pres: -15 },
        despues: { dias: 3, texto: "¡Los juegos fueron un éxito! Llegaron miles de turistas.", efecto: { economia: 8, todos: 2 } } },
      { p: 50, texto: "Se construye el estadio.", monedas: { pres: -15 },
        despues: { dias: 3, texto: "Los juegos salieron bien, pero el estadio quedó vacío y mantenerlo cuesta.", efecto: { economia: 3 } },
        largo: { dias: 7, texto: "Mantener el estadio vacío", efecto: { economia: -1 } } }],
    no: [
      { p: 100, texto: "Renunciaron a ser sede. Qué oso internacional.", efecto: { todos: -2 } }] },
];

// Premios de las peticiones de los ciudadanos.
DATOS.premios = [
  { texto: "👥 +8 Diputados", monedas: { dip: 8 } },
  { texto: "🎩 +4 Senadores", monedas: { sen: 4 } },
  { texto: "💵 +15 Dinero", monedas: { pres: 15 } },
  { texto: "+2 a toda la ciudad", efecto: { todos: 2 } },
];

// Frases del diario.
DATOS.diario = {
  bien: ["La gente lo comenta en la tiendita.", "Hasta salió en las noticias.", "Los vecinos están contentos.", "En redes les echan porras."],
  mal: ["La gente se queja en redes.", "En la tiendita dicen que el gobierno no hace nada.", "Los periódicos se burlan del gobierno."],
  chismes: [
    "Un perrito se hizo famoso por cruzar la calle en el paso peatonal.",
    "La señora de los tamales dice que este gobierno no está tan mal.",
    "Ganó el equipo de futbol de la ciudad. Todos están de buenas.",
    "Abrieron una nueva taquería y hay fila de una cuadra.",
    "Un niño le escribió una carta al Presidente pidiendo más parques.",
    "Hubo un arcoíris doble y todos le tomaron foto.",
    "La banda de la prepa ganó un concurso nacional.",
  ],
  chismesMal: [
    "Alguien pintó «¿Y las leyes?» en una barda del centro.",
    "Un señor se quejó en la tele de que todo está peor.",
    "La gente hace memes del gobierno en redes.",
    "Hay rumores de una marcha para el fin de semana.",
    "Un periódico dice que el Congreso «no sirve para nada».",
    "Se fue la luz en media ciudad y nadie sabe por qué.",
  ],
};

// Efectos secundarios de las leyes. Cada ley toma uno de la lista del sector que más ayuda.
// prob: % de que pase al publicar la ley. El juego lo avisa antes de elegirla.
DATOS.secundarios = {
  ambiente: [
    { texto: "Las empresas tienen que cumplir reglas nuevas y les cuesta más", prob: 45, efecto: { economia: -4 } },
    { texto: "Cierran caminos para proteger zonas verdes", prob: 35, efecto: { transporte: -4 } },
    { texto: "Una plaga se come lo que se plantó", prob: 25, efecto: { ambiente: -3, salud: -1 } },
    { texto: "Llegan turistas a ver la ciudad más verde", prob: 30, efecto: { economia: 3 } },
  ],
  economia: [
    { texto: "Más fábricas y más camiones: más humo", prob: 50, efecto: { ambiente: -5 } },
    { texto: "Todo sube de precio", prob: 40, efecto: { salud: -2, educacion: -2 } },
    { texto: "Los negocios contratan a chavos que dejan la escuela", prob: 30, efecto: { educacion: -4 } },
    { texto: "Con más trabajo, hay menos robos", prob: 30, efecto: { seguridad: 3 } },
  ],
  salud: [
    { texto: "Se gasta tanto en hospitales que falta para escuelas", prob: 45, efecto: { educacion: -4 } },
    { texto: "Las ambulancias nuevas tapan calles", prob: 35, efecto: { transporte: -4 } },
    { texto: "Las farmacias suben precios y los negocios se quejan", prob: 30, efecto: { economia: -4 } },
    { texto: "La gente sana trabaja mejor", prob: 30, efecto: { economia: 3 } },
  ],
  educacion: [
    { texto: "Las obras en las escuelas cierran calles", prob: 45, efecto: { transporte: -4 } },
    { texto: "Las escuelas gastan mucha luz y agua", prob: 35, efecto: { ambiente: -4 } },
    { texto: "Faltan trabajadores porque todos están estudiando", prob: 30, efecto: { economia: -4 } },
    { texto: "Los chavos en la escuela ya no andan en la calle", prob: 30, efecto: { seguridad: 3 } },
  ],
  seguridad: [
    { texto: "Hay tantos retenes que todos llegan tarde", prob: 45, efecto: { transporte: -4 } },
    { texto: "La gente siente que la vigilan demasiado", prob: 35, efecto: { educacion: -2, salud: -2 } },
    { texto: "Los negocios pagan más por seguridad", prob: 30, efecto: { economia: -4 } },
    { texto: "Los negocios ya abren hasta más tarde", prob: 30, efecto: { economia: 3 } },
  ],
  transporte: [
    { texto: "Las obras en las calles duran semanas", prob: 50, efecto: { economia: -4 } },
    { texto: "Más coches en las calles: más humo", prob: 40, efecto: { ambiente: -4 } },
    { texto: "Hay más accidentes con tanta velocidad", prob: 30, efecto: { salud: -4 } },
    { texto: "Menos tráfico, menos humo", prob: 30, efecto: { ambiente: 3 } },
  ],
};
