import type { PageText } from '../../model/page';

/** Machine-drafted, waiting for a fluent speaker. */
export default {
  role: 'Ingeniero full-stack y diseñador del producto',
  period: 'abril y mayo de 2026',
  problem:
    'Una dirección larga no cabe en un cartel, y un enlace corto esconde adónde lleva. OckhamLink resuelve los dos lados: corta la dirección y, antes de que alguien haga clic, muestra lo que había en ella. El nombre viene de la navaja de Ockham, que le quita a una explicación todo lo que sobra.',
  how: 'El sitio es una app en React, publicada como archivos en AWS. La API está hecha en NestJS y corre en un contenedor en Google Cloud. Redis guarda los enlaces y el contador que les da nombre.',
  cut: {
    excess: {
      problem: 'https://ejemplo.com/articulos/2026/el-',
      how: 'https://ejemplo.com/docs/?ref=',
      decisions: 'https://ejemplo.com/wiki/quizas/las-',
      result: 'https://ejemplo.com/releases/?el=',
      screens: 'https://ejemplo.com/assets/img/',
    },
    blade: 'Pasa la navaja',
    long: 'La dirección larga',
    reveal: 'Ver adónde lleva',
    hide: 'Ocultar otra vez',
    address: 'Una dirección larga',
    shorten: 'Cortar',
    both: 'Dos al mismo tiempo',
    missing: 'Abrir un código que no existe',
    counter: 'El contador está en {count}.',
    memory: 'Lo que guarda Redis',
    open: 'Toca una línea para abrir el enlace.',
    note: 'La misma lógica de la API y la misma biblioteca, Sqids, con la memoria de esta página en lugar de Redis.',
    refused: 'La API solo acepta una dirección completa, como una que empieza con https.',
    asked: '¿Alguien ya acortó esta dirección?',
    existed: 'Ya existía. El contador no avanza.',
    counted: 'Nadie. Redis suma uno y devuelve el número.',
    named: 'El número se vuelve un código de seis caracteres.',
    stored: 'El enlace queda guardado en los dos sentidos.',
    together: 'Llegan dos pedidos juntos. Redis atiende uno a la vez.',
    separate: 'Cada uno salió con su número y con su código.',
    requested: 'Alguien abre el enlace corto, y el sitio envía solo el código.',
    found: 'Ahí es adonde lleva el enlace.',
    lost: 'No hay nada guardado con ese código. El sitio avisa que el enlace no existe.',
    clouds: [
      'Si el cambio es en el sitio, los archivos nuevos van a S3.',
      'Si es en la API, GitHub demuestra quién es con un token que dura poco, y publica un contenedor nuevo.',
    ],
    wipe: 'Cuánto de cada pantalla se ve',
    sides: ['Acortar, de un lado.', 'Comprobar antes de abrir, del otro.'],
  },
  decisions: [
    {
      title: 'Un contador en vez de un sorteo',
      text: 'Un código al azar puede repetirse, y alguien tendría que comprobarlo antes de guardar. Aquí Redis suma uno a un contador, en una sola operación, y Sqids transforma el número en un código corto. Dos pedidos al mismo tiempo nunca reciben el mismo.',
      cost: 'Los códigos siguen un orden, así que un enlace corto no sirve para guardar un secreto.',
    },
    {
      title: 'El enlace guardado en los dos sentidos',
      text: 'Cada enlace se guarda del código a la dirección y de la dirección al código. Abrir un enlace es una sola lectura, y quien acorta la misma dirección recibe el código que ya existía.',
      cost: 'El doble de espacio, y dos escrituras separadas. Si una falla, la misma dirección puede recibir un segundo código.',
    },
    {
      title: 'Cada parte en la nube que le sirve',
      text: 'El sitio es solo archivos, así que vive en S3. La API tiene que ejecutar código, así que es un contenedor en Cloud Run, que arranca cuando alguien llama.',
      cost: 'Dos nubes para configurar y vigilar, y la API tiene que saber desde qué dirección llama el sitio.',
    },
  ],
  result:
    'El sitio y la API tienen pruebas, y SonarCloud revisa cada cambio. La app se publicó en las dos nubes y hoy está apagada, para no generar costo. El código sigue abierto, y la demostración de arriba usa las pantallas reales.',
  screens: {
    home: 'La primera pantalla, con el campo para pegar una dirección larga.',
  },
} satisfies PageText;
