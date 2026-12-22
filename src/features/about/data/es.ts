import type { AboutText } from '../model/about-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: AboutText = {
  title: 'Cómo se hizo este sitio',
  lead: 'Una regla organiza todo aquí: empieza como dibujo y se vuelve real cuando lo miras. El resto es un sitio estático que intenta ser liviano.',
  face: {
    heading: 'El rostro',
    text: 'Es una foto, pero la foto no está en el sitio. Un programa la lee antes de la publicación, quita la pared por su color y guarda solo cuán claro es cada punto. El navegador recibe algunos kilobytes de números y escribe un carácter para cada uno.',
    control: 'Caracteres por línea',
    value: '{columns} caracteres por línea',
  },
  parts: [
    {
      heading: 'Los dibujos',
      text: 'El dibujo de cada pantalla también sale de un programa. Encuentra los bordes de una captura y cambia cada línea de texto por un trazo, así que el dibujo siempre coincide con la pantalla real que está debajo. Las apps de las pantallas son reales, y sus datos son inventados.',
    },
    {
      heading: 'El código',
      text: 'React y TypeScript, con las páginas escritas en HTML antes de que alguien las visite. No hay biblioteca de animación ni 3D: la órbita es perspectiva en CSS, y un solo ciclo mueve todo mientras está en la pantalla. Cada parte es una carpeta que solo habla con las otras por un archivo.',
    },
    {
      heading: 'Los agentes',
      text: 'Agentes de IA escribieron la mayor parte del código. Yo tomé las decisiones, escribí las reglas que siguen y revisé el resultado, una parte a la vez, cada una con sus pruebas. El plan y las decisiones están en el repositorio.',
    },
  ],
  numbers: {
    heading: 'Medido, no prometido',
    text: 'Lighthouse en un teléfono simulado con conexión lenta, el {date}.',
    names: {
      performance: 'Rendimiento',
      accessibility: 'Accesibilidad',
      bestPractices: 'Buenas prácticas',
      seo: 'SEO',
      script: 'JavaScript de la primera página',
      tests: 'Pruebas automatizadas',
    },
  },
  read: {
    heading: 'Para leer más',
    text: 'Todo es público.',
    links: {
      code: 'Código',
      spec: 'Especificación',
      decisions: 'Decisiones',
      research: 'Investigación de diseño',
    },
  },
};
