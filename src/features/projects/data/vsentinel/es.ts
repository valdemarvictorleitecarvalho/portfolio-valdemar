import type { ProjectText } from '../../model/project';

/** Words of the card in Spanish. */
export default {
  summary:
    'Una plataforma de revisión de código con IA que ejecuta herramientas como CodeRabbit, Copilot y Gemini en el mismo cambio. Lideré un equipo de 4 ingenieros en el backend: NestJS, arquitectura hexagonal y 98% de cobertura de pruebas.',
  screens: {
    compare: 'Herramientas de revisión con IA lado a lado, con gráficos de evaluación y tiempo de ejecución.',
    review:
      'Un cambio de código con el comentario de una IA debajo, y la lista de problemas que una persona puede marcar.',
    run: 'Repositorios y herramientas de IA para elegir antes de ejecutar una prueba.',
  },
} satisfies ProjectText;
