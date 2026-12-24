import type { PracticeText } from '../model/practice-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: PracticeText = {
  heading: 'Cómo trabajo',
  ems: 7.58,
  lead: 'El camino que recorre un cambio conmigo, desde el problema hasta main, tanto cuando trabajo solo como cuando lidero un equipo.',
  route: 'Etapas de un cambio',
  team: 'con el equipo',
  steps: {
    test: {
      name: 'Probar la idea',
      title: 'Pruebo las ideas arriesgadas antes de construirlas',
      paragraphs: [
        'En VTEX Lab estoy construyendo dk-pr-auto-fix, una GitHub App que corrige comentarios pequeños de code review sin que el dev tenga que salir del pull request.',
        'Antes de escribir el servicio, planeé seis pruebas de concepto, cada una con una hipótesis, una prueba y un criterio de decisión.',
        'También llevo la idea a quien conoce el tema. En TiaBete, la validé con un médico endocrinólogo, y la app fue probada por 143 usuarios.',
      ],
    },
    write: {
      name: 'Escribir',
      title: 'Registro la decisión y lo que quedó fuera',
      paragraphs: [
        'Ya escribí 6 RFCs sobre diseño de sistemas, modelo de datos, contratos de API y costo de nube.',
        'Estas son cuatro decisiones de la RFC de dk-pr-auto-fix, que escribí con un colega. La alternativa rechazada aparece tachada.',
      ],
    },
    architect: {
      name: 'Diseñar',
      title: 'Elijo la arquitectura según el problema',
      paragraphs: [
        'Ya trabajé con MVC, feature-first y hexagonal. Elige una para ver cómo se organizan las piezas en ella.',
      ],
    },
    refactor: {
      name: 'Refactorizar',
      title: 'Dibujé la refactorización para convencer al equipo',
      paragraphs: [
        'Data Portal tenía que estar listo para el VTEX Day de 2025, uno de los mayores eventos de comercio digital de América Latina. Lo entregamos, pero el código se degradó rápido.',
        'No todos estaban de acuerdo en parar para refactorizar. Entonces dibujé cómo quedarían los módulos y qué ganaríamos, el equipo aceptó, y refactorizamos.',
        'La idea vino de la sopa de piedra, de El Programador Pragmático: cuando las personas ven una parte del resultado, empiezan a ayudar.',
      ],
    },
    agree: {
      name: 'Acordar',
      title: 'Acuerdo el contrato de API antes del código',
      paragraphs: [
        'En Data Portal trabajé con el equipo de diseño de VTEX, usando Shoreline, y con el equipo de backend, con quienes acordábamos el contrato de API.',
        'Llevé esa práctica a VSentinel, donde escribí el contrato y lo negocié en los comentarios con el frontend del lab. Con el contrato acordado, el frontend avanzó con mocks mientras se hacía el backend.',
      ],
    },
    split: {
      name: 'Dividir',
      title: 'Divido el trabajo para que nadie estorbe a nadie',
      paragraphs: [
        'dk-pr-auto-fix tiene 66 tareas en dos pistas. Cada una tiene objetivo, pasos, dependencias, estimación y lo que debe pasar para estar lista, y de ahí va al kanban.',
        'También escribí el onboarding de quien entra al lab, con un curso intensivo de backend y ejercicios.',
      ],
    },
    build: {
      name: 'Construir',
      title: 'Trabajo con agentes y también programo a mano',
      paragraphs: [
        'Tengo mis propias skills para spec, plan, TDD y verificación. En cada parte del plan decido si la escribo yo, si el agente solo me orienta (la skill de mentor) o si él la implementa.',
      ],
    },
    review: {
      name: 'Revisar',
      title: 'En la revisión, ejecuto la rama',
      paragraphs: [
        'Bajo la rama y la pruebo en mi máquina, buscando acoplamiento, violaciones de arquitectura y secretos filtrados.',
        'Antes de eso, Husky ya ejecutó lint y pruebas antes de abrir el PR, y el CI lo ejecuta todo otra vez, con SonarCloud buscando code smells.',
        'Los commits siguen Conventional Commits y el PR va con una descripción de qué cambió y por qué.',
      ],
    },
    ship: {
      name: 'Publicar',
      title: 'Publico solo lo que la aplicación necesita para funcionar',
      paragraphs: [
        'Uso Docker con multi-stage build, Pulumi para la infraestructura en AWS (ECS Fargate, RDS y ElastiCache) y Cloud Run en GCP, donde el despliegue desde GitHub Actions no necesita claves guardadas en el CI.',
      ],
    },
  },
  bet: {
    choose: 'Elige una apuesta',
    hypothesis: 'Mi hipótesis es que',
    test: 'Para probarlo, voy a',
    decides: 'Lo que decide:',
    items: [
      {
        name: 'Tiempo de respuesta',
        hypothesis: 'el dev ve la reacción 👀 en menos de 5 segundos',
        test: 'medir el tiempo entre el comentario y la reacción',
        decides: '95% de los casos por debajo de 5 s',
      },
      {
        name: 'Ataque por el texto del PR',
        hypothesis: 'quien abre el PR no puede aprobar nada escribiendo instrucciones en el código',
        test: 'plantar ataques a propósito',
        decides: 'ningún plan puede salir de sus límites',
      },
      {
        name: 'Push en medio',
        hypothesis: 'el bot nunca sobrescribe el push de otra persona',
        test: 'hacer un push mientras corrige',
        decides: 'que GitHub rechace el commit sin escribir nada',
      },
    ],
    note: 'Tres de las seis pruebas de concepto de dk-pr-auto-fix. La validación está en curso.',
  },
  decisions: {
    refused: 'Rechazado:',
    items: [
      {
        chosen: 'Arquitectura hexagonal',
        rejected: 'MVC en capas',
        why: 'Así las reglas se prueban sin depender de GitHub ni del modelo.',
      },
      {
        chosen: 'Cola en PostgreSQL',
        rejected: 'Redis con BullMQ',
        why: 'Aprovecha la base que ya existe, así que hay una pieza menos que mantener.',
      },
      {
        chosen: 'Aprueban reglas en código',
        rejected: 'Preguntar al modelo',
        why: 'El modelo solo describe el cambio, y quien decide si puede ejecutarse es el código.',
      },
      {
        chosen: 'Un servicio',
        rejected: 'Uno para cada tema',
        why: 'Con el volumen actual, un despliegue y una base alcanzan.',
      },
    ],
  },
  architecture: {
    choose: 'Elige una arquitectura',
    styles: {
      mvc: {
        name: 'MVC',
        pieces: ['controller', 'service', 'repository', 'model', 'view', 'base'],
        where:
          'Java con Spring Boot en mis primeros servicios, y NestJS en el proyecto de e-commerce de la materia de DevOps de la universidad.',
      },
      features: {
        name: 'Feature-first',
        pieces: ['búsqueda', 'tablas', 'grupos', 'shared', 'login', 'app'],
        where: 'Cada funcionalidad en su carpeta. Así organicé Data Portal y TiaBete.',
      },
      hexagonal: {
        name: 'Hexagonal',
        pieces: ['regla', 'puerto', 'HTTP', 'GitHub', 'base', 'modelo de IA'],
        where: 'La regla queda en el centro y no sabe quién está fuera. Es la base de VSentinel.',
      },
    },
  },
  refactor: {
    pieces: ['página', 'estado', 'efectos', 'servicio', 'tipos', 'rutas'],
    slider: 'Refactorizar',
    before: 'Con prisa',
    after: 'Después del dibujo',
    note: 'Dibujado de nuevo para este sitio, porque el Excalidraw original se perdió.',
  },
  contract: {
    front: 'Frontend',
    back: 'Backend',
    points: [
      {
        said: '`injected-issues` en lugar de `issues`',
        answer: 'Para no confundirlas con las issues de GitHub. Aceptado.',
        accepted: true,
      },
      { said: 'camelCase en todos los DTOs', answer: 'Aceptado.', accepted: true },
      {
        said: 'Paginación en todos los GET',
        answer: 'No todo pasa: la lista de revisores quedó sin ella.',
        accepted: false,
      },
    ],
    note: 'Tres puntos que propuse en el contrato de VSentinel, en marzo de 2026.',
  },
  tasks: {
    picture: 'Tareas de dk-pr-auto-fix y lo que espera cada una',
    hint: 'Toca una tarea para ver de qué depende.',
    waits: '{task} empieza después de {others}.',
    free: '{task} no espera a nadie.',
    github: 'pista de GitHub',
    platform: 'pista de plataforma',
    milestones: 'Del primer al séptimo hito',
    rhythm:
      'Tenemos weekly cada semana y retrospectiva cada quince días, y mantengo a los managers al tanto con frecuencia. En el acta de la weekly anoto dónde nos trabamos, por qué, qué hacer para que no se repita y cuál es la meta.',
  },
  tracks: {
    choose: 'Quién escribe',
    names: {
      hand: '{count} a mano',
      mentor: '{count} con el agente solo enseñando',
      delegated: '{count} delegadas',
    },
    chain: 'Primero la spec y el plan, después la prueba que falla, y solo entonces el código.',
    proof:
      'Son 38 partes en los planes de dk-pr-auto-fix hasta ahora. Con este TDD, el backend de VSentinel llegó a 98% de cobertura.',
  },
  review: {
    findings: [
      'El dominio está importando la base de datos, lo que rompe la arquitectura.',
      'Un token escrito en el código. Tiene que salir de aquí y cambiarse.',
      'Esta función aprueba todo, y ninguna prueba lo cubre.',
    ],
    start: 'Revisar',
    next: 'Siguiente',
    again: 'Empezar de nuevo',
    gates: ['pre-commit', 'pre-push', 'CI', 'SonarCloud', 'una persona'],
    broken: 'Enviar con una prueba rota',
    fixed: 'Enviar corregido',
    idle: 'Un commit pasa por cinco barreras.',
    stopped: 'Se detuvo en el pre-push, porque una prueba falló. El PR ni siquiera se abrió.',
    passed: 'Pruebas, lint y build pasaron en la máquina y en el CI. Ahora lo lee una persona.',
  },
  ship: {
    stages: [
      { name: 'deps', does: 'instala las dependencias' },
      { name: 'build', does: 'compila la aplicación' },
      { name: 'runtime', does: 'solo el resultado, sin root' },
    ],
    show: 'Ver lo que se publica',
    numbers: 'En VTEX Lab, el despliegue tarda 2 minutos y la nube cuesta menos de US$ 60 al mes.',
  },
  merge: {
    title: 'Quien hace el merge leyó el código y responde por él',
    hold: 'Mantén presionado para hacer el merge',
    action: 'Hacer el merge',
    done: 'Está en main. Lo que salga en la retrospectiva entra en la próxima ronda.',
    proof: 'Este sitio se hizo así, con agentes',
  },
};
