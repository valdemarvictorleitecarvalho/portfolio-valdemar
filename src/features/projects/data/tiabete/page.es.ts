import type { PageText } from '../../model/page';

export default {
  role: 'Tech lead, ingeniero full-stack y diseñador del producto',
  period: 'enero y febrero de 2026',
  problem:
    'Quien tiene diabetes necesita seguir su glucosa, contar los carbohidratos de cada comida y anotar cada dosis de insulina. TiaBete reúne esto en una sola app, con recetas para lo que ya hay en la despensa y una comunidad para conversar.',
  how: 'Es una app web en React que también va a Android e iOS con Capacitor. Supabase se ocupa del inicio de sesión y de los datos. Dos cosas corren fuera del teléfono: la lectura del sensor y las respuestas a las preguntas.',
  nodes: {
    app: 'App',
    reader: 'Lector',
    sensor: 'Sensor',
    database: 'Supabase',
    assistant: 'Asistente',
  },
  scenarios: {
    reading: {
      name: 'El sensor responde',
      steps: [
        'El inicio se abre con la última lectura y pide una nueva.',
        'Una función en el servidor entra al servicio del sensor, en la región de la cuenta.',
        'Las lecturas vuelven, y la función guarda solo la más nueva.',
        'La app la compara con las metas de la persona: baja, alta o en la meta.',
        'La base de datos compara las recetas con la despensa y envía las que combinan.',
      ],
    },
    silence: {
      name: 'El sensor no responde',
      steps: [
        'La app pide una nueva lectura.',
        'El servicio del sensor no responde.',
        'La app busca la última lectura que la persona anotó a mano.',
        'El inicio muestra esa, en lugar de un error.',
      ],
    },
    question: {
      name: 'Una pregunta al asistente',
      steps: [
        'La pregunta va a un servicio separado.',
        'La respuesta usa palabras simples. No da diagnósticos ni pide datos personales.',
      ],
    },
  },
  decisions: [
    {
      title: 'La relación viene del médico',
      text: 'Cuántos gramos de carbohidratos cubre una unidad de insulina es una decisión médica. La app pide el número que dio el médico, uno para cada comida si hace falta, y nunca sugiere uno.',
      cost: 'Una pregunta más antes del primer uso.',
    },
    {
      title: 'Una lectura más antigua en lugar de un error',
      text: 'El inicio siempre intenta mostrar algo: la última lectura guardada en el teléfono, después el sensor, después lo que se anotó a mano.',
      cost: 'El número puede tener hasta cinco minutos, porque el sensor no se consulta de nuevo antes.',
    },
    {
      title: 'La despensa se compara en la base de datos',
      text: 'La combinación entre recetas y despensa es una función de la base de datos. El teléfono solo descarga las recetas que va a mostrar.',
      cost: 'Una regla del producto vive en SQL, lejos del resto del código.',
    },
  ],
  result:
    'Fue semifinalista de Campus Mobile, un programa de Claro y la Universidad de São Paulo: uno de los 102 proyectos elegidos entre 447. También se probó con 143 usuarios.',
  credit: 'La API del asistente la escribió Joaogomesbrandao.',
  screens: {
    meal: 'El registro de una comida, con búsqueda y una lista de alimentos para agregar.',
    records: 'El registro de un día, con la glucosa media, su variación y un gráfico.',
    places: 'Farmacias, clínicas y nutricionistas cerca, algunos con descuento.',
  },
} satisfies PageText;
