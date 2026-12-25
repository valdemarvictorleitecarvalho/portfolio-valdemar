import type { PageText } from '../../model/page';

/** Words of the page in Spanish. */
export default {
  role: 'Tech lead del backend, en un equipo de 4 ingenieros',
  period: '2026, en VTEX Lab',
  problem:
    'Muchas herramientas de IA se ofrecen para revisar pull requests, y cada una dice que es buena. VSentinel mide cuáles encuentran problemas de verdad, cuánto tardan y cuánto de lo que dicen es ruido.',
  how: 'Es un experimento que se puede repetir. Hay 12 repositorios, cada uno con 8 defectos conocidos, uno de cada categoría. Una ejecución abre un pull request para cada herramienta y pide la revisión. Después, una persona marca qué defectos encontró, y las métricas salen de ahí.',
  nodes: {
    dashboard: 'Panel',
    rules: 'Reglas',
    queue: 'Cola',
    github: 'GitHub',
    clock: 'Reloj',
    database: 'PostgreSQL',
  },
  scenarios: {
    run: {
      name: 'Una ejecución, de principio a fin',
      steps: [
        'Una persona elige repositorios y herramientas, y empieza una ejecución.',
        'Cada pull request se convierte en un trabajo en una cola, que respeta los límites de GitHub.',
        'La cola abre los pull requests y pide la revisión a cada herramienta.',
        'Cuando una herramienta responde, GitHub envía un mensaje.',
        'La revisión se guarda, con el tiempo que tardó.',
        'Una persona marca cuáles de los defectos conocidos encontró. Exactitud, recall y F1 salen de ahí.',
      ],
    },
    lost: {
      name: 'Cuando un mensaje se pierde',
      steps: [
        'El pull request está abierto y la revisión ya fue pedida.',
        'La herramienta responde, pero el mensaje de GitHub nunca llega.',
        'Cada minuto, un trabajo busca las revisiones que todavía faltan.',
        'Le pregunta directamente a GitHub y encuentra la respuesta.',
        'La revisión se guarda con el mismo código de siempre. Si el mensaje llega después, no cambia nada.',
      ],
    },
  },
  decisions: [
    {
      title: 'Un puerto para todas las herramientas',
      text: 'Cada herramienta de IA es un adaptador que sabe pedir una revisión. Ninguna regla sabe con cuál está hablando, así que una nueva no toca las reglas.',
      cost: 'El puerto solo tiene lo que todas comparten. Lo especial de una de ellas queda fuera.',
    },
    {
      title: 'Primero el mensaje, detrás un reloj',
      text: 'GitHub avisa cuando llega una revisión, y eso es rápido. Un trabajo que corre cada minuto busca lo que se perdió, y los dos usan el mismo código para guardar.',
      cost: 'Más llamadas a GitHub, y hasta un minuto de demora cuando un mensaje se pierde.',
    },
    {
      title: 'El silencio también es un resultado',
      text: 'Una herramienta que no responde en 15 minutos cuenta como sin respuesta. Una que nunca fue llamada cuenta aparte, porque eso es configuración nuestra y no comportamiento de ella.',
      cost: 'Una respuesta que tarda más que eso parece silencio.',
    },
    {
      title: 'Barato antes que siempre disponible',
      text: 'Pedir una revisión ya es esperar, así que unos minutos fuera de línea no arruinan un experimento. Por eso elegí una sola base de datos, con copias de seguridad, y un caché pequeño, en vez de todo por duplicado. La nube cuesta menos de US$ 60 al mes.',
      cost: 'Si la máquina de la base de datos se cae, VSentinel espera a que vuelva.',
    },
  ],
  result:
    'El backend se escribió con las pruebas primero y tiene 98% de cobertura. Ocho herramientas de IA usan el mismo puerto: Claude, CodeRabbit, Copilot, Gemini, Greptile, Qodo, Cursor Automations y Cursor Bugbot.',
  screens: {
    reviews: 'La lista de revisiones por evaluar, con filtros por repositorio, revisor y lenguaje.',
  },
  review: {
    sheet: 'Un pull request',
    repository: 'repositorio 1 de 12',
    tool: 'Herramienta',
    commented: 'La herramienta {tool} comentó',
    passed: 'pasó',
    noise: 'falsa alarma',
    score: 'La herramienta {tool} encontró {found} de {all} defectos. Falsas alarmas: {noise}.',
    sample: 'Código y resultados de ejemplo.',
    rivals: 'Herramientas medidas',
    test: 'PRUEBA',
    categories: {
      textual: 'Texto',
      language: 'Lenguaje',
      check: 'Validación',
      format: 'Formato',
      organization: 'Organización',
      library: 'Bibliotecas',
      logic: 'Lógica',
      resource: 'Recursos',
    },
  },
} satisfies PageText;
