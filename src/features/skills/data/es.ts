import type { SkillsText } from '../model/skills-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: SkillsText = {
  heading: 'Mapa de habilidades',
  ems: 11.4,
  lead: 'Cada línea es algo que construí y cada parada es una herramienta que usa. Elige una línea para seguirla.',
  choose: 'Línea',
  lines: {
    vsentinel: {
      name: 'VSentinel',
      about: 'El backend y la infraestructura de una plataforma de revisión de código con IA.',
    },
    ockhamlink: { name: 'OckhamLink', about: 'Un acortador de URL, desde la pantalla hasta dos nubes.' },
    dataPortal: {
      name: 'Data Portal',
      about: 'El frontend del portal de datos de VTEX, con su agente de IA.',
    },
    tiabete: { name: 'TiaBete', about: 'Una app de diabetes para web, Android e iOS.' },
    onlineStore: {
      name: 'Tienda en línea',
      about:
        'Trabajo de curso, hecho con cuatro compañeros: la API de una tienda en línea, en tres servicios en Kubernetes.',
    },
    sdui: {
      name: 'Server-driven UI',
      about: 'Servicios en VTEX que cambian la interfaz sin una nueva versión.',
    },
  },
  project: 'Ver el proyecto',
  also: 'también en {lines}',
  more: 'Fuera del mapa, también trabajé con Java, Python, SQL, Spring Boot, MySQL y MongoDB.',
};
