import type { DemoTexts } from '../model/demo-text';

/** Words of the demonstrations in Spanish. */
export const es: DemoTexts = {
  controls: {
    label: 'Demostración de {title}',
    pause: 'Pausar',
    play: 'Continuar',
    again: 'Ver de nuevo',
    take: 'Usarlo yo mismo',
    watch: 'Volver a mirar',
    use: 'Haz clic para usarlo',
    time: 'Momento de la demostración',
  },
  projects: {
    vsentinel: {
      steps: { choose: 'Elegir', run: 'Ejecutar', read: 'Leer', check: 'Revisar', compare: 'Comparar' },
      presses: {
        newTest: 'Abre una prueba nueva',
        repository: 'Elige el repositorio',
        first: 'Marca la primera',
        second: 'Marca la segunda',
        third: 'Marca la tercera',
        run: 'Ejecuta la prueba',
        logic: 'Marca: error de lógica',
        resource: 'Marca: recurso',
        compare: 'Abre la comparación',
      },
      notes: {
        test: 'Todo empieza con una prueba.',
        repository: 'Un repositorio con defectos que ya conocemos.',
        tools: 'Las herramientas que van a revisar el mismo cambio.',
        wait: 'El backend abre un pull request para cada una, y espera.',
        saved: 'La respuesta llega y queda guardada, con el tiempo que tardó.',
        person: 'Una persona revisa: ¿qué encontró de verdad?',
        metrics: 'Las marcas de todas las pruebas se vuelven las métricas.',
      },
    },
    ockhamlink: {
      steps: { paste: 'Pegar', cut: 'Cortar', link: 'Enlace', check: 'Revisar' },
      presses: {
        again: 'Empieza otro enlace',
        field: 'Pega la dirección',
        shorten: 'Corta la dirección',
        turn: 'Ve al otro lado',
        code: 'Pega el enlace corto',
        reveal: 'Muestra el destino',
        return: 'Vuelve',
      },
      notes: {
        short: 'Este enlace es corto. La dirección que guarda, no.',
        long: 'Pega la dirección entera, con todo lo que trae.',
        count: 'Redis suma uno al contador, y el número se vuelve el código.',
        left: 'Lo que queda: seis caracteres y un código QR.',
        hidden: 'Del otro lado, un enlace corto esconde adónde lleva.',
        reveal: 'La dirección aparece entera, antes del clic.',
      },
    },
    'data-portal': {
      steps: { search: 'Buscar', open: 'Abrir', request: 'Pedir', ask: 'Preguntar' },
      presses: {
        tables: 'Abre las tablas',
        search: 'Busca ventas',
        row: 'Abre la primera',
        request: 'Pide acceso',
        groups: 'Mira los grupos',
        back: 'Vuelve al inicio',
      },
      notes: {
        start: 'Una pregunta simple: ¿dónde están las ventas?',
        search: 'La búsqueda mira el nombre de la tabla y de quien la cuida.',
        table: 'Cada tabla explica lo que guarda, columna por columna.',
        group: 'Antes de la excepción, el portal sugiere un grupo.',
        agent: 'El agente responde con los grupos que encajan con la persona.',
      },
    },
    tiabete: {
      steps: { glucose: 'Glucosa', meal: 'Comida', day: 'Día', question: 'Duda' },
      presses: {
        meal: 'Registra el almuerzo',
        rice: 'Añade el arroz',
        chicken: 'Añade el pollo',
        portion: 'Una porción más',
        register: 'Registra la comida',
        assistant: 'Abre el asistente',
        send: 'Envía la pregunta',
      },
      notes: {
        reading: 'La última lectura del sensor: dentro de la meta.',
        foods: 'Almuerzo. Cada alimento ya viene con sus números.',
        total: 'La cuenta se hace al momento.',
        day: 'La comida entra en la línea del día.',
        answer: 'El asistente explica, sin dar un diagnóstico.',
      },
    },
  },
};
