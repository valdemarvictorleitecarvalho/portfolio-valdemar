import type { DemoTexts } from '../model/demo-text';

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
