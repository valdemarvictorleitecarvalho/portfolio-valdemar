import type { AboutText } from '../model/about-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: AboutText = {
  title: 'Cómo se hizo este sitio',
  ems: 12.8,
  lead: 'Una regla organiza todo aquí: empieza como dibujo y se vuelve real cuando lo miras. El resto es un sitio estático que intenta ser liviano.',
  hint: 'Desplázate o arrastra para desarmar la primera pantalla.',
  layers: {
    lens: {
      name: 'La lupa',
      text: 'En el rostro muestra {lens} caracteres por línea, en vez de {face}. En las pantallas de los proyectos muestra la app real.',
    },
    face: {
      name: 'El rostro',
      text: 'Es una foto, pero la foto no está en el sitio. Un programa la lee antes de la publicación, quita la pared por su color y guarda solo cuán claro es cada punto. El navegador recibe algunos kilobytes de números y escribe un carácter para cada uno.',
    },
    drawings: {
      name: 'Los dibujos',
      text: 'El dibujo de cada pantalla también sale de un programa. Toma dos fotos de la app, una con el texto y otra sin él. Lo que desaparece entre ellas es letra, y queda sólido. Todo lo demás se vuelve contorno. Las apps de las pantallas son reales, y sus datos son inventados.',
    },
    name: {
      name: 'El nombre',
      text: 'Solo el contorno. La lupa rellena las letras por donde pasa.',
    },
    code: {
      name: 'El código',
      text: 'React y TypeScript, con las páginas escritas en HTML antes de que alguien las visite. No hay biblioteca de animación ni 3D: la órbita es perspectiva en CSS, y un solo ciclo mueve todo mientras está en la pantalla. Cada parte es una carpeta que solo habla con las otras por un archivo.',
    },
  },
  resolution: { control: 'Caracteres por línea', value: '{columns} caracteres por línea' },
  numbers: {
    sentence:
      'Abre con {script} KB de JavaScript, pasa {tests} pruebas y tiene nota {score} en Lighthouse en un teléfono simulado.',
    atLeast: '{score} o más',
    measured: 'Rendimiento, accesibilidad, buenas prácticas y SEO, con conexión lenta, el {date}.',
  },
  agents: {
    heading: 'Ingeniería con agentes',
    text: 'Este sitio también muestra cómo trabajo con IA. Yo definí el problema, la arquitectura y las reglas, y agentes escribieron la mayor parte del código dentro de esos límites. Cada parte empezó en una especificación, pasó por pruebas en dos navegadores y por límites de rendimiento, y yo revisé el resultado. El agente escribe rápido, y yo solo acepto lo que pasa las pruebas y mi revisión. La especificación, el plan y las decisiones están en el repositorio.',
  },
  read: {
    sentence: 'Todo es público: {code}, {spec}, {decisions} y {research}.',
    links: {
      code: 'el código',
      spec: 'la especificación',
      decisions: 'las decisiones',
      research: 'la investigación de diseño',
    },
  },
};
