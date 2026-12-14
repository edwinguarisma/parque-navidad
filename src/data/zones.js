/* =========================================================================
   Datos del sitio: ficha turística, 12 zonas reales, cámaras y recorrido.
   Fuente: PLANO GENERAL · Parque La Navidad, imagen satelital, fotos y videos.
   ========================================================================= */

export const SITE = {
  name: "Parque La Navidad",
  city: "Puerto Ordaz · Ciudad Guayana",
  state: "Estado Bolívar, Venezuela",
  claim: "El corazón navideño de Guayana",
  intro:
    "Explora en 3D el Parque La Navidad de Puerto Ordaz tal como se vive cada diciembre: camina por sus senderos iluminados desde la Entrada Principal y el Árbol de Aluminio de Alejandro Otero hasta la Pista del Trencito, la Escultura del Troll y el mirador de El Molino.",
  ficha: {
    nombre: "Parque La Navidad (CVG Venalum)",
    ubicacion:
      "Entre la Avenida Las Américas (Carrera Macagua), la Avenida Guayana y la calle Cuchivero, frente a la Plaza de las Banderas (CVG), Puerto Ordaz, Municipio Caroní, Ciudad Guayana, Estado Bolívar.",
    importancia:
      "Es el principal espacio público recreativo y navideño de Puerto Ordaz y un pulmón vegetal urbano gracias a su Bosque Central. Integra patrimonio artístico e industrial —como el Árbol de Aluminio de Alejandro Otero, el Molino holandés y el Troll obsequiado por Noruega a CVG Venalum— con instalaciones lumínicas, parques infantiles y feria de emprendedores.",
    actividades: [
      "Recorrer el sendero peatonal iluminado con cerquitas navideñas y postes envueltos en luces cálidas.",
      "Admirar el Monumento Árbol de Navidad (Árbol de Aluminio de Alejandro Otero) en el extremo sur.",
      "Visitar el Kiosco de Jengibre, la Zona Fotográfica Navideña y el pabellón de Entrada Principal.",
      "Disfrutar en familia de la Pista del Trencito, el Arco de Año Nuevo y los parques infantiles Sur y Norte.",
      "Conocer la Escultura del Troll noruego y subir al mirador de El Molino de Viento y su sendero este.",
    ],
    recomendaciones: [
      "Horario habitual: lunes a jueves de 7:00 a.m. a 9:30 p.m.; viernes a domingo hasta las 11:30 p.m.",
      "Transita siempre por las caminerías pavimentadas y cuida los jardines y el Bosque Central.",
      "Supervisa a los niños en el Trencito, los parques infantiles y las barras de ejercicio.",
      "No se permite el ingreso de mascotas, fumar ni ingerir bebidas alcohólicas dentro del recinto.",
      "Utiliza las papeleras «Encéstalo Aquí» para mantener limpio el parque.",
      "Acuerda un punto de encuentro familiar en horas de alta afluencia nocturna.",
    ],
    comoLlegar:
      "Por la Avenida Las Américas (Carrera Macagua) frente a la Plaza de las Banderas de la CVG para ingresar por la Entrada Principal o el Acceso Oeste, o desde la Avenida Guayana utilizando el estacionamiento diagonal junto a El Molino.",
  },
};

/**
 * 12 estaciones en el orden real del recorrido peatonal del Plano General.
 * Norte = -Z, Sur = +Z, Este = +X, Oeste = -X.
 */
export const ZONES = [
  {
    id: "entrada",
    num: 1,
    name: "Entrada Principal y Paseo de las Luces",
    short: "Entrada Principal",
    color: "#f0c063",
    pos: [-31, 36],
    walkSpot: [-38, 38, -1.2],
    camera: { pos: [-44, 6.2, 43], target: [-29, 2.8, 35] },
    photo: "assets/fotos/01-entrada.jpg",
    tagline: "Bienvenida entre luces cálidas y cerquitas navideñas",
    description:
      "El acceso principal sobre la Avenida Las Américas recibe al visitante con el gran cartel de bienvenida en estructura metálica, el pabellón techado de techo azul, setos podados y la emblemática cerca roja y verde coronada con mangueras LED en ondas.",
    info: {
      ubicacion: "Sector suroeste del parque, frente a la Avenida Las Américas.",
      importancia:
        "Es la puerta principal del recinto y el nodo que distribuye los senderos hacia el Paseo Sur del Árbol, el circuito del Troll y el corredor norte del Trencito.",
      actividades: [
        "Fotografiarse junto al cartel de Bienvenidos al Parque La Navidad.",
        "Iniciar la caminata por los senderos de concreto con franjas de ladrillo.",
        "Descansar en el pabellón techado y observar el encendido nocturno.",
      ],
      recomendaciones: [
        "Ingresa por el paso peatonal señalizado desde la avenida.",
        "Establece este pabellón como punto de encuentro con tu grupo.",
      ],
    },
  },
  {
    id: "kiosco",
    num: 2,
    name: "Kiosco Gastronómico de Jengibre",
    short: "Kiosco Jengibre",
    color: "#d99a62",
    pos: [-23, 50],
    walkSpot: [-27, 45, -2.5],
    camera: { pos: [-31, 4.3, 43], target: [-21, 2.3, 51] },
    photo: "assets/fotos/04-kiosco.jpg",
    tagline: "Casita dulce y sabores tradicionales de diciembre",
    description:
      "Sobre una plataforma azul junto a la plazoleta enladrillada destaca la cabaña marrón decorada como galleta de jengibre, con techo cubierto de nieve, bastones de caramelo, mural de muñecos de jengibre y mesas rojas y verdes al aire libre.",
    info: {
      ubicacion: "Paseo sur, inmediatamente al sur del pabellón de Entrada Principal.",
      importancia:
        "Reúne la oferta gastronómica navideña y ofrece un área abierta de descanso con vista directa hacia la Zona Fotográfica y el Árbol Monumental.",
      actividades: [
        "Degustar dulces criollos, bebidas calientes, helados y pasapalos decembrinos.",
        "Compartir en familia en las mesas exteriores de la plazoleta.",
        "Fotografiar el mural lateral de la familia de galletas de jengibre.",
      ],
      recomendaciones: [
        "Deposita vasos y servilletas en las cestas «Encéstalo Aquí».",
        "Lleva cambio o pago móvil para agilizar la atención en horas pico.",
      ],
    },
  },
  {
    id: "fotos",
    num: 3,
    name: "Zona Fotográfica Navideña",
    short: "Zona de Fotos",
    color: "#e26b6b",
    pos: [-18, 63],
    walkSpot: [-23, 59, -2.3],
    camera: { pos: [-27, 4.5, 57], target: [-17, 2.5, 64] },
    photo: "assets/fotos/05-zona-foto.jpg",
    tagline: "La postal familiar de Feliz Navidad",
    description:
      "Escenario elevado con telón rojo adornado con coronas navideñas, pinos iluminados, letrero cursivo dorado de «Feliz Navidad», cajas de regalo multicolores, brazo reflector blanco y las figuras de Santa y la Sra. Claus saludando junto al seto.",
    info: {
      ubicacion: "Tramo medio del paseo sur, entre el Kiosco de Jengibre y el Árbol Monumental.",
      importancia:
        "Es la parada fotográfica predilecta de las familias guayanesas y preserva la estética festiva tradicional para los más pequeños.",
      actividades: [
        "Tomarse fotografías familiares frente al letrero luminoso de Feliz Navidad.",
        "Posar junto a las figuras de Santa Claus, la Sra. Claus y los duendes.",
        "Disfrutar del corredor iluminado con estrellas colgantes en los árboles.",
      ],
      recomendaciones: [
        "Respeta el turno de fila para que todas las familias puedan fotografiarse.",
        "Evita apoyarte sobre los regalos decorativos y las figuras del set.",
      ],
    },
  },
  {
    id: "arbol",
    num: 4,
    name: "Monumento Árbol de Navidad (Alejandro Otero)",
    short: "Árbol Monumental",
    color: "#fff0c2",
    pos: [-12, 85],
    walkSpot: [-14, 73, -3.0],
    camera: { pos: [-17, 6.2, 68], target: [-12, 9.2, 85] },
    photo: "assets/fotos/03-arbol.jpg",
    tagline: "Escultura cinética de aluminio iluminada en el extremo sur",
    description:
      "Hito escultórico del extremo sur del parque: una estructura cónica escalonada de paneles verticales de aluminio plateado elevada sobre pedestal metálico central, abrazada por anillos horizontales de luz cálida intensa y resguardada por su cerquita roja y verde.",
    info: {
      ubicacion: "Extremo sur del parque, frente al cruce de Av. Las Américas y calle Cuchivero (cerca de Plaza de las Banderas CVG).",
      importancia:
        "Obra emblemática vinculada al maestro Alejandro Otero y a la identidad del aluminio de Guayana; constituye el ícono monumental que da nombre y horizonte al parque.",
      actividades: [
        "Contemplar el juego de reflejos metálicos y anillos lumínicos desde la avenida peatonal.",
        "Capturar fotografías nocturnas con las estrellas colgantes y regalos luminosos del paseo.",
        "Continuar el sendero hacia el circuito del Parque Infantil Sur.",
      ],
      recomendaciones: [
        "No cruces la cerquita perimetral roja y verde que protege la escultura.",
        "Aprecia la obra a media distancia para encuadrar todos sus anillos de luz.",
      ],
    },
  },
  {
    id: "parque-sur",
    num: 5,
    name: "Parque Infantil Sur (Juegos de Niños)",
    short: "Parque Sur",
    color: "#e68a4f",
    pos: [11, 53],
    walkSpot: [17, 57, 1.0],
    camera: { pos: [23, 5.2, 61], target: [10, 2.0, 52] },
    photo: "assets/fotos/hero-arbol.jpg",
    tagline: "Toboganes, columpios y sube y baja al sur del bosque",
    description:
      "Amplio arenero delimitado por brocales rojos y verdes en el sector sureste del recorrido, equipado con toboganes metálicos rojos, casita infantil, columpios, sube y baja y bancas bajo árboles decorados con estrellas luminosas.",
    info: {
      ubicacion: "Sector sureste del parque, entre el Monumento Árbol de Navidad y la Escultura del Troll.",
      importancia:
        "Ofrece recreación infantil segura cerca de la Entrada Principal y articula el circuito peatonal sur alrededor de las áreas verdes.",
      actividades: [
        "Jugar en los toboganes, sube y baja, trepadores y columpios.",
        "Descansar en las bancas perimetrales con vista hacia el Árbol y el Molino lejano.",
      ],
      recomendaciones: [
        "Mantén supervisión adulta constante sobre los niños pequeños.",
        "Verifica la temperatura de los toboganes metálicos durante horas soleadas.",
      ],
    },
  },
  {
    id: "troll",
    num: 6,
    name: "Escultura del Troll (Noruega)",
    short: "Troll Noruego",
    color: "#7ad69e",
    pos: [2, 26],
    walkSpot: [-3, 30, -1.0],
    camera: { pos: [-7, 3.8, 33], target: [2, 2.2, 26] },
    photo: "assets/fotos/12-troll.jpg",
    tagline: "El regalo nórdico a los niños de Venezuela",
    description:
      "Sobre una losa azul techada a dos aguas con láminas rojas descansa el simpático Troll nórdico iluminado con luz esmeralda, obsequiado en los años 80 durante la construcción de la V Línea de CVG Venalum con tecnología noruega Hydro Aluminium.",
    info: {
      ubicacion: "Borde sur del Bosque Central, al noreste de la Entrada Principal.",
      importancia:
        "Testimonio histórico y cultural de la hermandad entre Noruega y Ciudad Guayana en el desarrollo de la industria venezolana del aluminio.",
      actividades: [
        "Leer la reseña histórica en el cartel rojo colgante de CVG Venalum.",
        "Observar la escultura del Troll bajo su característica iluminación verde.",
        "Recorrer el sendero sombreado junto a las jardineras de agaves y palmas.",
      ],
      recomendaciones: [
        "Respeta la baranda perimetral con el aviso «Prohibido el paso».",
        "No arrojes objetos ni te apoyes sobre la tarima de exhibición.",
      ],
    },
  },
  {
    id: "tren",
    num: 7,
    name: "Pista del Trencito y Arco de Año Nuevo",
    short: "Pista del Trencito",
    color: "#c0392b",
    pos: [-36, 2],
    walkSpot: [-32, 10, 0.2],
    camera: { pos: [-26, 6.2, 14], target: [-36, 3.0, 0] },
    photo: "assets/fotos/06-tren.jpg",
    tagline: "Circuito ferroviario infantil bajo la estrella de 2027",
    description:
      "Óvalo alargado pintado de azul cielo paralelo al paseo oeste, cercado con estacas rojas y verdes con luz LED. Cuenta con caseta verde y roja de cenefa blanca ondulada, túnel rojo, locomotora con vagones familiares, chupetas gigantes y el arco metálico «Feliz Año Nuevo 2027».",
    info: {
      ubicacion: "Corredor oeste del parque, al norte de la Entrada Principal y al sur de los Baños.",
      importancia:
        "Es una de las atracciones mecánicas más queridas por los niños desde hace décadas y punto icónico por su gran arco estelar de Año Nuevo.",
      actividades: [
        "Observar y pasear en el trencito infantil a lo largo de su pista azul.",
        "Fotografiar el arco plateado con la estrella VA y el mensaje de Feliz Año Nuevo.",
        "Disfrutar del paseo bordeado de luces, golosinas gigantes y puestos cercanos.",
      ],
      recomendaciones: [
        "Permanece detrás de la cerca roja y verde mientras el tren esté en marcha.",
        "Los niños deben viajar sentados y acompañados según indicaciones del operador.",
      ],
    },
  },
  {
    id: "banos",
    num: 8,
    name: "Baños Públicos y Servicios",
    short: "Baños / Servicios",
    color: "#6f8f7a",
    pos: [-40, -22],
    walkSpot: [-36, -17, 0.35],
    camera: { pos: [-31, 4.2, -15], target: [-40, 1.9, -22] },
    photo: "assets/fotos/07-banos.jpg",
    tagline: "Módulo de servicios familiares en el eje central-oeste",
    description:
      "Edificación de servicio pintada en verde oscuro superior y rojo inferior con alero blanco inclinado, tres puertas rojas señalizadas, luminaria exterior y tanque cilíndrico azul en el techo, ubicada estratégicamente a mitad del recorrido.",
    info: {
      ubicacion: "Corredor oeste, justo al norte de la Pista del Trencito y cerca del Acceso Oeste.",
      importancia:
        "Brinda comodidad sanitaria gratuita a las familias, permitiendo estadías prolongadas durante las jornadas vespertinas y nocturnas.",
      actividades: [
        "Uso de servicios sanitarios y lavamanos públicos.",
        "Punto de orientación entre el sector navideño sur y las áreas deportivas del norte.",
      ],
      recomendaciones: [
        "Cuida las instalaciones y cierra bien las llaves de agua.",
        "Acompaña siempre a los niños pequeños al ingresar.",
      ],
    },
  },
  {
    id: "entrada-secundaria",
    num: 9,
    name: "Entrada Secundaria (Acceso Oeste) y Reglamentos",
    short: "Entrada Oeste",
    color: "#9bb7d4",
    pos: [-51, -34],
    walkSpot: [-46, -32, 1.2],
    camera: { pos: [-42, 4.0, -29], target: [-51, 2.2, -34] },
    photo: "assets/fotos/08-entrada-secundaria.jpg",
    tagline: "Acceso peatonal norte y normas de convivencia",
    description:
      "Puerta lateral sobre la Avenida Las Américas acompañada por la valla oficial de Reglamentos de CVG Venalum bajo la sombra de frondosos árboles, ideal para acceder directamente a los parques infantiles del norte y al Molino.",
    info: {
      ubicacion: "Borde oeste-noroeste del parque, conectando con la Avenida Las Américas.",
      importancia:
        "Descongestiona el acceso principal y recuerda a los visitantes las normas de convivencia, horarios y conservación ambiental.",
      actividades: [
        "Consultar el cartel oficial de horarios y reglamentos del parque.",
        "Ingresar o salir rápidamente hacia el sector norte de juegos y mirador.",
      ],
      recomendaciones: [
        "Lee las normas junto a tu familia al iniciar el paseo.",
        "Recuerda que patines y bicicletas solo están permitidos para menores de 12 años.",
      ],
    },
  },
  {
    id: "juegos",
    num: 10,
    name: "Parque Infantil Norte (Parque de Madera)",
    short: "Parque Norte",
    color: "#7fb069",
    pos: [-48, -52],
    walkSpot: [-43, -47, 0.45],
    camera: { pos: [-37, 4.8, -45], target: [-48, 2.5, -52] },
    photo: "assets/fotos/09-parque-madera.jpg",
    tagline: "Torres de madera, puente colgante y toboganes verdes",
    description:
      "Conjunto recreativo rústico sobre amplio arenero con brocal rojo: dos torres de madera con techos verdes a dos aguas, pasarela con baranda de listones, escaleras inclinadas, toboganes tubulares verdes y columpio doble tipo góndola de CVG Venalum.",
    info: {
      ubicacion: "Sector noroeste, siguiendo el sendero curvo al norte de la Entrada Secundaria.",
      importancia:
        "Combina materiales cálidos de madera con sombra natural, ofreciendo juegos de motricidad y aventura para niños en edad escolar.",
      actividades: [
        "Cruzar el puente de madera entre las dos cabañas elevadas.",
        "Deslizarse por los toboganes verdes y mecerse en la góndola familiar.",
      ],
      recomendaciones: [
        "Sube por las escaleras de madera con calzado cerrado y sin empujar.",
        "Evita saltar desde la pasarela superior hacia el arenero.",
      ],
    },
  },
  {
    id: "columpios",
    num: 11,
    name: "Zona de Columpios y Calistenia",
    short: "Columpios",
    color: "#d7a24b",
    pos: [-35, -72],
    walkSpot: [-31, -66, 0.3],
    camera: { pos: [-24, 4.8, -64], target: [-35, 2.2, -72] },
    photo: "assets/fotos/10-columpios.jpg",
    tagline: "Trepador en onda, barras deportivas y columpios",
    description:
      "Explanada de arena rojiza donde destacan la singular estructura trepadora verde en doble onda con arcos altos centrales, el pórtico negro de barras de calistenia y pasamanos, y baterías de columpios con vista directa hacia El Molino.",
    info: {
      ubicacion: "Meseta norte, entre el Parque Infantil Norte, el Molino y el retorno del Sendero Este.",
      importancia:
        "Amplía el uso del parque hacia jóvenes y deportistas gracias a sus equipos de calistenia, equilibrio y fuerza al aire libre.",
      actividades: [
        "Entrenar en el pórtico negro de barras paralelas y pasamanos.",
        "Escalar el pasamanos curvo en forma de M/onda sobre arena.",
        "Disfrutar de los columpios al atardecer.",
      ],
      recomendaciones: [
        "Realiza calentamiento previo antes de ejercitarte en las barras altas.",
        "Respeta el espacio de caída libre alrededor de los columpios.",
      ],
    },
  },
  {
    id: "molino",
    num: 12,
    name: "El Molino (Mirador) y Sendero Este",
    short: "El Molino",
    color: "#c0673f",
    pos: [-16, -92],
    walkSpot: [-19, -79, -0.2],
    camera: { pos: [-23, 7.6, -72], target: [-16, 8.2, -92] },
    photo: "assets/fotos/11-molino.jpg",
    tagline: "Ícono arquitectónico holandés y mirador norte del parque",
    description:
      "Sobre la colina norte junto a la Avenida Guayana se alza el célebre Molino octogonal: planta baja blanca con heladería y mesitas de madera sobre terraza azul, cuerpo inclinado revestido en tejas terracota con nervaduras blancas, cúpula negra con emblema luminoso «VA» y cuatro aspas reticuladas iluminadas. Desde aquí parte el escénico sendero peatonal del mirador este.",
    info: {
      ubicacion: "Extremo norte del parque, frente al estacionamiento de la Avenida Guayana.",
      importancia:
        "Es el monumento arquitectónico más famoso y visible de todo el Parque La Navidad, punto culminante del recorrido y mirador panorámico de Puerto Ordaz.",
      actividades: [
        "Admirar el giro de sus cuatro aspas iluminadas con puntas de luz azul y ámbar.",
        "Compartir un helado o café en las mesitas cuadradas de madera frente a su base blanca.",
        "Recorrer el bucle del Sendero Peatonal Este para contemplar el Bosque Central y la ciudad.",
      ],
      recomendaciones: [
        "Mantente en la terraza azul y las caminerías; no intentes escalar las aspas.",
        "Aprovecha el atardecer en la explanada del mirador para obtener las mejores vistas.",
      ],
    },
  },
];

export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const TOUR_ORDER = ZONES.map((z) => z.id);

export const CAMERA_MODES = {
  third: { label: "3ª Persona", key: "1", hint: "WASD moverse · Ratón mirar · Shift correr · Espacio saltar" },
  walk: { label: "1ª Persona", key: "2", hint: "WASD caminar · Ratón mirar · Shift correr · E interactuar" },
  tour: { label: "Recorrido Guiado", key: "3", hint: "Paseo cinemático por los senderos · Espacio pausar · Ratón mirar" },
  aerial: { label: "Vista Aérea", key: "4", hint: "Arrastra para orbitar · Rueda para acercar" },
  focus: { label: "Enfoque", key: "5", hint: "Órbita cercana sobre la estación seleccionada" },
};
