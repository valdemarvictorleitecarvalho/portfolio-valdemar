import type { PageText } from '../../model/page';

/** Machine-drafted, waiting for a fluent speaker. */
export default {
  role: 'Ingeniero full-stack y diseñador del producto',
  period: 'abril y mayo de 2026',
  problem:
    'Una dirección larga no cabe en un cartel, y un enlace corto esconde adónde lleva. OckhamLink resuelve los dos lados: corta la dirección y, antes de que alguien haga clic, muestra lo que había en ella. El nombre viene de la navaja de Ockham, que le quita a una explicación todo lo que sobra.',
  how: 'El sitio es una app en React, publicada como archivos en AWS. La API está hecha en NestJS y corre en un contenedor en Google Cloud. Redis guarda los enlaces y el contador que les da nombre.',
  nodes: { site: 'Sitio', api: 'API', redis: 'Redis', github: 'GitHub', qr: 'Código QR' },
  scenarios: {
    shorten: {
      name: 'Acortar una dirección',
      steps: [
        'El sitio manda la dirección. La API solo acepta una completa, con http o https.',
        'La API pregunta si alguien ya acortó esa dirección.',
        'Nadie. Redis suma uno al contador y devuelve el número.',
        'El número se vuelve un código de seis caracteres, y el enlace se guarda en los dos sentidos.',
        'El código vuelve al sitio, que arma el enlace corto.',
        'El navegador pide el código QR del enlace a un servicio externo.',
      ],
    },
    unknown: {
      name: 'Un código que no existe',
      steps: [
        'Alguien abre un enlace corto, y el sitio manda solo el código.',
        'La API busca la dirección de ese código.',
        'No hay nada guardado con él.',
        'El sitio avisa que el enlace no existe, sin volver a intentar.',
      ],
    },
    deploy: {
      name: 'Publicar un cambio',
      steps: [
        'Si el cambio es en la API, GitHub prueba quién es con un token que dura poco y publica un contenedor nuevo.',
        'Si es en el sitio, los archivos nuevos van a S3. Cada parte sale por su cuenta.',
      ],
    },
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
