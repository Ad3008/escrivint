/* Dades de l'obra: textos en català i castellà, perfils fictis i pel·lícules.
   Es pengen de l'objecte global ESC perquè la resta d'scripts hi puguin accedir. */
const ESC = {};

(function () {
  const T = {
    ca: {
      hint: 'Escriu un missatge per començar', placeholder: 'Escriu un missatge...', send: 'Enviar missatge',
      count: 'Missatges enviats: {n}',
      infoBtn: 'Informació sobre el projecte', setBtn: 'Accessibilitat i idioma',
      nameTitle: 'Com et dius?', nameText: 'Benvingut/da. Hi ha converses que t’esperen. Digues-nos el teu nom i comencem.', nameLabel: 'El teu nom', namePh: 'Escriu el teu nom', nameBtn: 'Continuar',
      contTitle: 'Vols continuar escrivint?', contText: 'Ja has enviat {n} missatges. Les converses segueixen actives i t’esperen.', yes: 'Sí, continuar', no: 'No, parar',
      refTitle: 'Una pregunta', refText: 'Si deixessis d’escriure, algú notaria la teva absència?', refStop: 'Deixar d’escriure', refRestart: 'Tornar a començar',
      restart: 'Reiniciar l’experiència',
      final: 'Tantes vegades has preguntat com estaven els altres. Qui t’ho ha preguntat a tu? Mereixes algú que també et busqui, sense haver-li de recordar que existeixes.',
      infoTitle: 'Sobre Escrivint…',
      info1: 'Escrivint… és una obra de net art que simula una aplicació de missatgeria. Tu escrius, les converses responen i la pantalla s’omple. Tu decideixes quan parar.',
      info2: 'No cal saber què passarà. Descobreix-ho escrivint. Només es guarda el teu nom mentre dura la visita, no s’envia enlloc i tot desapareix en reiniciar.',
      info3: 'Alba Montoya, Adrià Gabaldón i Duna Ibars · Pràctica 2 · Net Art',
      close: 'Tancar', setTitle: 'Accessibilitat i idioma', lang: 'Idioma', size: 'Mida del text', s1: 'Normal', s2: 'Gran', s3: 'Molt gran',
      sound: 'So', volume: 'Volum de les notificacions', mute: 'Silenciar notificacions', tts: 'Llegir en veu alta', calm: 'Reduir el moviment',
      sugs: ['Ei, com estàs?', 'Què tal ha anat el dia?', 'Necessites res?', 'Vols que parlem?', 'Estic aquí si em necessites', 'Què tal el cap de setmana?', 'Tot bé per aquí, i tu?', 'Em dius com ha anat?', 'Gràcies per avisar!', 'Ja t’escric més tard', 'Com ha anat la reunió?', 'Et va bé que ens veiem?'],
      tiers: [
        ['Ei {nom}! Quin gust llegir-te', 'Justament pensava en tu', 'Has vist {peli}? Hi hem d’anar', 'Estic fent una cosa, t’escric més tard', 'Hola! Tinc un dia boig', 'Ostres, quant de temps!'],
        ['Pots parlar un moment?', 'Et passo una nota de veu, escolta-la!', 'Has vist el que he penjat?', '{nom}, necessito un consell', 'Aquesta nit sopem tots, vens?', 'Ja he vist {peli}, és molt bona'],
        ['Hi ets? Et necessito per una cosa', '12 missatges nous', '{nom}, em contestes?', 'Pots ajudar-me amb una cosa petita?', 'T’he trucat dues vegades', 'Mira el grup, tothom ho comenta'],
        ['{nom}!!', 'Nou missatge', 'Respon, si us plau', 'Ets l’única persona que em respon', 'Un moment només', '+99 notificacions', 'Escolta’m, {nom}']
      ]
    },
    es: {
      hint: 'Escribe un mensaje para empezar', placeholder: 'Escribe un mensaje...', send: 'Enviar mensaje',
      count: 'Mensajes enviados: {n}',
      infoBtn: 'Información sobre el proyecto', setBtn: 'Accesibilidad e idioma',
      nameTitle: '¿Cómo te llamas?', nameText: 'Bienvenido/a. Hay conversaciones esperándote. Dinos tu nombre y empezamos.', nameLabel: 'Tu nombre', namePh: 'Escribe tu nombre', nameBtn: 'Continuar',
      contTitle: '¿Quieres seguir escribiendo?', contText: 'Ya has enviado {n} mensajes. Las conversaciones siguen activas y te esperan.', yes: 'Sí, continuar', no: 'No, parar',
      refTitle: 'Una pregunta', refText: 'Si dejaras de escribir, ¿alguien notaría tu ausencia?', refStop: 'Dejar de escribir', refRestart: 'Volver a empezar',
      restart: 'Reiniciar la experiencia',
      final: 'Tantas veces has preguntado cómo estaban los demás. ¿Quién te lo ha preguntado a ti? Mereces a alguien que también te busque, sin tener que recordarle que existes.',
      infoTitle: 'Sobre Escrivint…',
      info1: 'Escrivint… es una obra de net art que simula una aplicación de mensajería. Tú escribes, las conversaciones responden y la pantalla se llena. Tú decides cuándo parar.',
      info2: 'No hace falta saber qué pasará. Descúbrelo escribiendo. Solo se guarda tu nombre mientras dura la visita, no se envía a ningún sitio y todo desaparece al reiniciar.',
      info3: 'Alba Montoya, Adrià Gabaldón y Duna Ibars · Práctica 2 · Net Art',
      close: 'Cerrar', setTitle: 'Accesibilidad e idioma', lang: 'Idioma', size: 'Tamaño del texto', s1: 'Normal', s2: 'Grande', s3: 'Muy grande',
      sound: 'Sonido', volume: 'Volumen de las notificaciones', mute: 'Silenciar notificaciones', tts: 'Leer en voz alta', calm: 'Reducir el movimiento',
      sugs: ['Ey, ¿cómo estás?', '¿Qué tal ha ido el día?', '¿Necesitas algo?', '¿Quieres que hablemos?', 'Estoy aquí si me necesitas', '¿Qué tal el fin de semana?', 'Todo bien por aquí, ¿y tú?', '¿Me cuentas cómo ha ido?', '¡Gracias por avisar!', 'Te escribo más tarde', '¿Cómo fue la reunión?', '¿Te va bien que nos veamos?'],
      tiers: [
        ['¡Ey {nom}! Qué gusto leerte', 'Justo estaba pensando en ti', '¿Has visto {peli}? Tenemos que ir', 'Estoy con algo, te escribo luego', '¡Hola! Tengo un día de locos', '¡Madre mía, cuánto tiempo!'],
        ['¿Puedes hablar un momento?', 'Te paso una nota de voz, ¡escúchala!', '¿Has visto lo que he subido?', '{nom}, necesito un consejo', 'Esta noche cenamos todos, ¿vienes?', 'Ya he visto {peli}, es muy buena'],
        ['¿Estás? Te necesito para una cosa', '12 mensajes nuevos', '{nom}, ¿me contestas?', '¿Me ayudas con una cosita?', 'Te he llamado dos veces', 'Mira el grupo, todos lo comentan'],
        ['¡¡{nom}!!', 'Mensaje nuevo', 'Responde, por favor', 'Eres la única persona que me responde', 'Un momento solo', '+99 notificaciones', 'Escúchame, {nom}']
      ]
    }
  };
  const PROFILES = [['Marta', 210], ['Pau', 30], ['Laia', 330], ['Jordi', 150], ['Núria', 280], ['Àlex', 60], ['Clara', 180], ['Biel', 100], ['Mama', 350], ['Grup Classe', 250], ['Feina · Grup', 20]];
  const FILMS = ['Zootrópolis 2', 'Wicked: For Good', 'Avatar: Foc i cendres', 'Sinners', 'Superman', 'Los pecadores'];

  ESC.T = T;
  ESC.PROFILES = PROFILES;
  ESC.FILMS = FILMS;

  /* Opcional: clau gratuïta de TMDB (https://www.themoviedb.org/settings/api).
     Si la poses, la web consulta les pel·lícules en cartellera i en fa servir una als missatges.
     Si la deixes buida, s'utilitza la llista FILMS de dalt. */
  ESC.TMDB_API_KEY = '';
})();

export default ESC;
