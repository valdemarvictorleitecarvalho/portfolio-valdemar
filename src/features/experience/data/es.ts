import type { ExperienceText } from '../model/experience-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: ExperienceText = {
  heading: 'Experiencia',
  ems: 6.62,
  lead: 'Dibujada a escala. Arrastra la línea roja por los meses. Lo que todavía está por venir tiene menos letras.',
  month: 'Mes',
  nothing: 'antes de todo esto',
  names: {
    vtex: 'VTEX Lab',
    teaching: 'Ayudante de cátedra',
    degree: 'Ciencias de la Computación, UFCG',
    tiabete: 'TiaBete',
    ockhamlink: 'OckhamLink',
  },
  roles: [
    {
      track: 'vtex',
      place: 'VTEX Lab',
      title:
        'Tech lead e ingeniero de software full-stack, en la alianza de investigación entre VTEX y la UFCG',
      period: 'marzo de 2025 hasta hoy',
      points: [
        'Lideré un equipo de 4 ingenieros en el backend de VSentinel, con NestJS, arquitectura hexagonal y las pruebas antes del código. Tiene 98% de cobertura de pruebas.',
        'Construí con el equipo el frontend de Data Portal, donde 1.109 usuarios en 250 grupos encuentran y gobiernan los datos de VTEX, e integré su agente de IA.',
        'Lideré los servicios de server-driven UI, en NestJS y GraphQL. La interfaz cambia sin una nueva versión del cliente.',
        'Monté la infraestructura en AWS como código, con Pulumi, y el CI/CD. Un despliegue tarda 2 minutos.',
        'Escribí 9 RFC sobre arquitectura, modelado de datos, contratos de API y costos. La nube cuesta menos de US$ 60 al mes.',
      ],
    },
    {
      track: 'teaching',
      place: 'Universidad Federal de Campina Grande',
      title: 'Ayudante de cátedra',
      period: 'febrero de 2024 a abril de 2025',
      points: [
        'Estructuras de datos: dirigí laboratorios semanales y revisé los ejercicios en Java de 47 estudiantes.',
        'Programación orientada a objetos: orienté a 106 estudiantes en diseño de código en Java.',
        'Accesibilidad e inclusión: apoyo individual a un estudiante en el espectro autista.',
      ],
    },
    {
      track: 'degree',
      place: 'Universidad Federal de Campina Grande',
      title: 'Licenciatura en Ciencias de la Computación, con énfasis en ingeniería de software',
      period: 'julio de 2023 a diciembre de 2027',
      ahead: 'previsto',
      points: [],
    },
  ],
};
