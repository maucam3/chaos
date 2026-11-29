// Problemáticas, leyes y metas. Se pueden editar aquí.
const DATOS = {
 "sectores": {
  "salud": {
   "nombre": "Salud",
   "icono": "🏥"
  },
  "educacion": {
   "nombre": "Educación",
   "icono": "🏫"
  },
  "seguridad": {
   "nombre": "Seguridad",
   "icono": "🚓"
  },
  "economia": {
   "nombre": "Economía",
   "icono": "💰"
  },
  "ambiente": {
   "nombre": "Medio ambiente",
   "icono": "🌳"
  },
  "transporte": {
   "nombre": "Transporte",
   "icono": "🚌"
  }
 },
 "problemas": [
  {
   "id": "hospitales",
   "titulo": "Hospitales saturados",
   "icono": "🏥",
   "sector": "salud",
   "golpe": 12,
   "texto": "Las salas de urgencias no se dan abasto y la gente espera horas.",
   "leyes": [
    {
     "nombre": "Ley de Financiamiento a la Salud",
     "descripcion": "Más dinero para hospitales públicos.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 10,
      "sen": 4,
      "pres": 25
     },
     "efecto": {
      "salud": 16,
      "economia": -4
     }
    },
    {
     "nombre": "Ley de Clínicas de Barrio",
     "descripcion": "Clínicas pequeñas en cada colonia para descongestionar.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 7,
      "sen": 3,
      "pres": 15
     },
     "efecto": {
      "salud": 10,
      "transporte": 2
     }
    },
    {
     "nombre": "Impuesto a Bebidas Azucaradas",
     "descripcion": "Un impuesto que paga campañas de salud. Por ser impuesto, empieza en Diputados (Art. 72-H).",
     "presentan": [
      "pres",
      "dip"
     ],
     "origen": "diputados",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 10
     },
     "efecto": {
      "salud": 12,
      "economia": 3
     }
    }
   ]
  },
  {
   "id": "rio",
   "titulo": "Contaminación del río",
   "icono": "🏭",
   "sector": "ambiente",
   "golpe": 12,
   "texto": "Una fábrica tira desechos al río y los peces están muriendo.",
   "leyes": [
    {
     "nombre": "Ley de Residuos Industriales",
     "descripcion": "Multas fuertes a fábricas que contaminen.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 15
     },
     "efecto": {
      "ambiente": 16,
      "economia": -3
     }
    },
    {
     "nombre": "Ley de Plantas de Tratamiento",
     "descripcion": "El gobierno construye plantas para limpiar el agua.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 30
     },
     "efecto": {
      "ambiente": 14,
      "salud": 4
     }
    },
    {
     "nombre": "Ley de Ríos Limpios Ciudadana",
     "descripcion": "Voluntarios y escuelas limpian el río cada mes.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 5,
      "sen": 2,
      "pres": 8
     },
     "efecto": {
      "ambiente": 8,
      "educacion": 3
     }
    }
   ]
  },
  {
   "id": "tratado",
   "titulo": "Tratado comercial con otro país",
   "icono": "🤝",
   "sector": "economia",
   "golpe": 10,
   "texto": "Un país vecino ofrece un tratado para vender y comprar más productos, pero hay que aprobarlo.",
   "leyes": [
    {
     "nombre": "Aprobar el Tratado Comercial",
     "descripcion": "Solo el Senado aprueba tratados internacionales (Art. 76-I). No pasa por Diputados ni por el Presidente.",
     "presentan": [
      "sen"
     ],
     "origen": "senado76",
     "costo": {
      "dip": 0,
      "sen": 6,
      "pres": 0
     },
     "efecto": {
      "economia": 18,
      "transporte": 3
     }
    },
    {
     "nombre": "Ley de Apoyo a Exportadores",
     "descripcion": "Apoyos a pequeños negocios para vender fuera.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 20
     },
     "efecto": {
      "economia": 12
     }
    },
    {
     "nombre": "Ley de Protección al Productor Local",
     "descripcion": "Se protege a los productores de la ciudad con aranceles.",
     "presentan": [
      "dip"
     ],
     "origen": "diputados",
     "costo": {
      "dip": 7,
      "sen": 2,
      "pres": 5
     },
     "efecto": {
      "economia": 9,
      "ambiente": -2
     }
    }
   ]
  },
  {
   "id": "gobernador",
   "titulo": "Un estado sin gobierno",
   "icono": "🚨",
   "sector": "seguridad",
   "golpe": 14,
   "texto": "El gobernador de un estado vecino desapareció y hay desorden que llega a la ciudad.",
   "leyes": [
    {
     "nombre": "Declarar desaparición de poderes",
     "descripcion": "El Senado declara que no hay poderes y nombra a un gobernador provisional (Art. 76-V).",
     "presentan": [
      "sen"
     ],
     "origen": "senado76",
     "costo": {
      "dip": 0,
      "sen": 7,
      "pres": 0
     },
     "efecto": {
      "seguridad": 18
     }
    },
    {
     "nombre": "Ley de Coordinación de Seguridad",
     "descripcion": "Policías de la ciudad y del estado trabajan juntos.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 20
     },
     "efecto": {
      "seguridad": 12,
      "economia": -2
     }
    },
    {
     "nombre": "Ley de Apoyo a Desplazados",
     "descripcion": "Refugios y comida para quienes huyen del desorden.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 6,
      "sen": 2,
      "pres": 15
     },
     "efecto": {
      "seguridad": 6,
      "salud": 4
     }
    }
   ]
  },
  {
   "id": "transporte",
   "titulo": "Transporte público caro",
   "icono": "🚌",
   "sector": "transporte",
   "golpe": 12,
   "texto": "Subió el pasaje y mucha gente ya no puede ir al trabajo o a la escuela.",
   "leyes": [
    {
     "nombre": "Ley de Subsidio al Transporte",
     "descripcion": "El gobierno paga parte del pasaje.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 28
     },
     "efecto": {
      "transporte": 16,
      "economia": -3
     }
    },
    {
     "nombre": "Ley de Ciclovías",
     "descripcion": "Carriles seguros para bicicleta en toda la ciudad.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 7,
      "sen": 3,
      "pres": 12
     },
     "efecto": {
      "transporte": 9,
      "ambiente": 5,
      "salud": 2
     }
    },
    {
     "nombre": "Ley de Pase Estudiantil",
     "descripcion": "Transporte gratis para estudiantes.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 6,
      "sen": 2,
      "pres": 14
     },
     "efecto": {
      "transporte": 8,
      "educacion": 6
     }
    }
   ]
  },
  {
   "id": "escuelas",
   "titulo": "Escuelas en mal estado",
   "icono": "🏫",
   "sector": "educacion",
   "golpe": 12,
   "texto": "Techos con goteras y salones sin bancas. Los alumnos no pueden estudiar bien.",
   "leyes": [
    {
     "nombre": "Reforma Fiscal para Escuelas",
     "descripcion": "Un pequeño impuesto a grandes empresas para arreglar escuelas. Es impuesto: empieza en Diputados (Art. 72-H).",
     "presentan": [
      "pres",
      "dip"
     ],
     "origen": "diputados",
     "costo": {
      "dip": 11,
      "sen": 4,
      "pres": 10
     },
     "efecto": {
      "educacion": 17,
      "economia": -4
     }
    },
    {
     "nombre": "Ley de Escuelas Dignas",
     "descripcion": "Presupuesto directo para reparar escuelas.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 26
     },
     "efecto": {
      "educacion": 14
     }
    },
    {
     "nombre": "Ley de Padrinos Escolares",
     "descripcion": "Empresas adoptan escuelas a cambio de publicidad.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 5,
      "sen": 2,
      "pres": 6
     },
     "efecto": {
      "educacion": 8,
      "economia": 2
     }
    }
   ]
  },
  {
   "id": "robos",
   "titulo": "Ola de robos",
   "icono": "🦹",
   "sector": "seguridad",
   "golpe": 12,
   "texto": "Han subido los asaltos en el centro y la gente tiene miedo de salir.",
   "leyes": [
    {
     "nombre": "Ley de Policía de Proximidad",
     "descripcion": "Más policías caminando en las colonias.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 24
     },
     "efecto": {
      "seguridad": 15,
      "economia": -2
     }
    },
    {
     "nombre": "Ley de Alumbrado Público",
     "descripcion": "Calles bien iluminadas por la noche.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 6,
      "sen": 2,
      "pres": 16
     },
     "efecto": {
      "seguridad": 9,
      "transporte": 3
     }
    },
    {
     "nombre": "Ratificar nuevo jefe de la Guardia Nacional",
     "descripcion": "El Senado ratifica el nombramiento y aprueba su estrategia (Art. 76-II y XI).",
     "presentan": [
      "sen"
     ],
     "origen": "senado76",
     "costo": {
      "dip": 0,
      "sen": 6,
      "pres": 0
     },
     "efecto": {
      "seguridad": 14
     }
    }
   ]
  },
  {
   "id": "desempleo",
   "titulo": "Desempleo en aumento",
   "icono": "📉",
   "sector": "economia",
   "golpe": 12,
   "texto": "Cerraron dos fábricas y cientos de personas se quedaron sin trabajo.",
   "leyes": [
    {
     "nombre": "Ley de Empleo Temporal",
     "descripcion": "Trabajos pagados por el gobierno mientras encuentran otro.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 28
     },
     "efecto": {
      "economia": 15,
      "seguridad": 2
     }
    },
    {
     "nombre": "Ley de Impulso a Emprendedores",
     "descripcion": "Créditos baratos para abrir negocios.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 7,
      "sen": 3,
      "pres": 18
     },
     "efecto": {
      "economia": 11
     }
    },
    {
     "nombre": "Reducción de Impuestos a Pymes",
     "descripcion": "Menos impuestos a negocios pequeños. Es impuesto: empieza en Diputados (Art. 72-H).",
     "presentan": [
      "pres",
      "dip"
     ],
     "origen": "diputados",
     "costo": {
      "dip": 10,
      "sen": 3,
      "pres": 8
     },
     "efecto": {
      "economia": 13,
      "educacion": -2
     }
    }
   ]
  },
  {
   "id": "basura",
   "titulo": "Basura en las calles",
   "icono": "🗑️",
   "sector": "ambiente",
   "golpe": 10,
   "texto": "El camión de la basura ya no pasa y hay montones en las esquinas.",
   "leyes": [
    {
     "nombre": "Ley de Reciclaje Obligatorio",
     "descripcion": "Separar basura en casa y empresas.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 10
     },
     "efecto": {
      "ambiente": 13,
      "salud": 2
     }
    },
    {
     "nombre": "Ley de Recolección Diaria",
     "descripcion": "Más camiones y recolección todos los días.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 7,
      "sen": 3,
      "pres": 24
     },
     "efecto": {
      "ambiente": 11,
      "salud": 4
     }
    },
    {
     "nombre": "Ley de Multas por Tirar Basura",
     "descripcion": "Multas a quien tire basura en la calle.",
     "presentan": [
      "dip"
     ],
     "origen": "libre",
     "costo": {
      "dip": 5,
      "sen": 2,
      "pres": 5
     },
     "efecto": {
      "ambiente": 7,
      "economia": 1
     }
    }
   ]
  },
  {
   "id": "epidemia",
   "titulo": "Brote de gripe",
   "icono": "🤒",
   "sector": "salud",
   "golpe": 14,
   "texto": "Un virus de gripe se está contagiando muy rápido en las escuelas.",
   "leyes": [
    {
     "nombre": "Ley de Vacunación Gratuita",
     "descripcion": "Vacunas gratis en escuelas y centros de salud.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 26
     },
     "efecto": {
      "salud": 16,
      "educacion": 2
     }
    },
    {
     "nombre": "Ley de Clases a Distancia",
     "descripcion": "Clases en línea mientras pasa el brote.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 6,
      "sen": 2,
      "pres": 12
     },
     "efecto": {
      "salud": 9,
      "educacion": -3
     }
    },
    {
     "nombre": "Aprobar convenio internacional de vacunas",
     "descripcion": "Un convenio con otro país para recibir vacunas. Los convenios internacionales los aprueba solo el Senado (Art. 76-I).",
     "presentan": [
      "sen"
     ],
     "origen": "senado76",
     "costo": {
      "dip": 0,
      "sen": 5,
      "pres": 0
     },
     "efecto": {
      "salud": 12
     }
    }
   ]
  },
  {
   "id": "baches",
   "titulo": "Calles llenas de baches",
   "icono": "🕳️",
   "sector": "transporte",
   "golpe": 10,
   "texto": "Los baches rompen llantas y el tráfico es eterno.",
   "leyes": [
    {
     "nombre": "Ley de Obras Viales",
     "descripcion": "Repavimentar las avenidas principales.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 8,
      "sen": 3,
      "pres": 26
     },
     "efecto": {
      "transporte": 15,
      "economia": 2
     }
    },
    {
     "nombre": "Ley de Bacheo Ciudadano",
     "descripcion": "Una app para reportar baches y arreglarlos rápido.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 5,
      "sen": 2,
      "pres": 10
     },
     "efecto": {
      "transporte": 8
     }
    },
    {
     "nombre": "Impuesto a la Tenencia Vehicular",
     "descripcion": "Los autos pagan un impuesto para arreglar calles. Es impuesto: empieza en Diputados (Art. 72-H).",
     "presentan": [
      "pres",
      "dip"
     ],
     "origen": "diputados",
     "costo": {
      "dip": 10,
      "sen": 3,
      "pres": 8
     },
     "efecto": {
      "transporte": 14,
      "economia": -3
     }
    }
   ]
  },
  {
   "id": "maestros",
   "titulo": "Faltan maestros",
   "icono": "👩‍🏫",
   "sector": "educacion",
   "golpe": 12,
   "texto": "Hay grupos de 50 alumnos y muchos maestros renunciaron por el bajo sueldo.",
   "leyes": [
    {
     "nombre": "Ley de Salario Digno Docente",
     "descripcion": "Subir el sueldo de los maestros.",
     "presentan": [
      "pres",
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 9,
      "sen": 3,
      "pres": 28
     },
     "efecto": {
      "educacion": 16,
      "economia": -3
     }
    },
    {
     "nombre": "Ley de Becas para Normalistas",
     "descripcion": "Becas para quienes estudian para ser maestros.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 7,
      "sen": 3,
      "pres": 16
     },
     "efecto": {
      "educacion": 11
     }
    },
    {
     "nombre": "Ley de Tutores Universitarios",
     "descripcion": "Universitarios dan clases como servicio social.",
     "presentan": [
      "dip",
      "sen"
     ],
     "origen": "libre",
     "costo": {
      "dip": 5,
      "sen": 2,
      "pres": 6
     },
     "efecto": {
      "educacion": 8,
      "economia": 1
     }
    }
   ]
  }
 ],
 "metas": {
  "pres": [
   {
    "id": "eco70",
    "texto": "Que Economía termine en 70 o más.",
    "tipo": "sector",
    "sector": "economia",
    "valor": 70
   },
   {
    "id": "veto",
    "texto": "Usar el veto al menos 1 vez y que aun así la ciudad no entre en crisis.",
    "tipo": "vetos",
    "valor": 1
   }
  ],
  "dip": [
   {
    "id": "guardar",
    "texto": "Terminar la partida con 25 diputados o más guardados.",
    "tipo": "monedas",
    "moneda": "dip",
    "valor": 25
   },
   {
    "id": "salud70",
    "texto": "Que Salud termine en 70 o más.",
    "tipo": "sector",
    "sector": "salud",
    "valor": 70
   }
  ],
  "sen": [
   {
    "id": "art76",
    "texto": "Aprobar al menos 2 acciones exclusivas del Senado (Art. 76).",
    "tipo": "art76",
    "valor": 2
   },
   {
    "id": "edu70",
    "texto": "Que Educación termine en 70 o más.",
    "tipo": "sector",
    "sector": "educacion",
    "valor": 70
   }
  ]
 }
};
