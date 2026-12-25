import type { ProjectText } from '../../model/project';

/** Words of the card in Spanish. */
export default {
  summary:
    'Un acortador de URLs en dos nubes: el sitio en AWS S3, la API en Google Cloud Run, con despliegue sin claves por GitHub Actions.',
  screens: {
    short: 'Una dirección larga convertida en un enlace corto, con su código QR.',
    resolve: 'El panel que muestra adónde lleva un enlace corto antes de abrirlo.',
  },
} satisfies ProjectText;
