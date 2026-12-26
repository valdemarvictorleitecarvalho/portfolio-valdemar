import type { PageText } from '../../model/page';

/** Words of the page in Spanish. */
export default {
  curve: {
    day: {
      apart: 'Tres anotaciones sueltas',
      joined: 'En el mismo día',
      hours: 'Recorre el día',
      loose: 'A las {time}, la glucosa era {value} mg/dL. La comida y la dosis están anotadas en otro lugar.',
      after:
        'A las {time}, la glucosa era {value} mg/dL, después de {carbs} g de carbohidrato {meal} y {units} unidades de insulina.',
      before: 'A las {time}, la glucosa era {value} mg/dL, antes de la primera comida.',
      note: 'Un día inventado. Las líneas discontinuas son las metas que usa la app cuando la persona no define las suyas: 70 y 180 mg/dL.',
      unit: 'UI',
      meals: {
        breakfast: { mark: '{carbs} g en el desayuno', name: 'en el desayuno' },
        lunch: { mark: '{carbs} g en el almuerzo', name: 'en el almuerzo' },
        dinner: { mark: '{carbs} g en la cena', name: 'en la cena' },
      },
    },
    meter: {
      about: 'El inicio compara la lectura con las metas de cada persona. Cambia la lectura o las metas.',
      reading: 'La lectura',
      min: 'Meta mínima: {value}',
      max: 'Meta máxima: {value}',
      low: 'Baja',
      inside: 'Dentro de la meta',
      high: 'Alta',
    },
    toys: {
      one: 'Una para el día',
      byMeal: 'Por comida',
      covers: '1 unidad de insulina cubre:',
      grams: 'g de carbohidrato',
      allDay: 'Todo el día',
      mealNames: ['Desayuno', 'Almuerzo', 'Cena', 'Antes de dormir'],
      later: 'Abre la app {minutes} min después',
      off: 'Apagar el sensor',
      on: 'Encender el sensor',
      saved: 'Guardado en el teléfono',
      sensor: 'Sensor',
      written: 'Anotado a mano',
      pantry: 'Lo que hay en la despensa',
      bank: 'En la base de datos',
      phone: 'En el teléfono',
      count: '{has} de {of} ingredientes',
      nothing: 'Nada todavía.',
      note: 'Recetas inventadas. Como en la app, va al teléfono la receta que tiene alguno de los ingredientes, de la más completa a la menos.',
      ingredients: {
        egg: 'huevo',
        bread: 'pan integral',
        chicken: 'pollo',
        carrot: 'zanahoria',
        chickpea: 'garbanzo',
        avocado: 'aguacate',
        salmon: 'salmón',
      },
      recipes: {
        toast: 'Tostada integral con huevo',
        bowl: 'Bowl de pollo con verduras',
        salad: 'Ensalada de la huerta',
        salmon: 'Salmón con verduras',
      },
    },
    ruler: {
      label: 'Un trazo por cada uno de los {projects} proyectos. Se levantan los {chosen} semifinalistas.',
      projects: 'proyectos',
      chosen: 'elegidos',
    },
  },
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
        'La pregunta va a un servicio separado, que busca fragmentos sobre ella en guías de diabetes.',
        'La respuesta usa palabras simples y muestra los documentos consultados. El asistente tiene la instrucción de no diagnosticar, de rechazar pedidos de dosis de insulina y de no pedir datos personales.',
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
      text: 'El inicio siempre intenta mostrar algo: primero la última lectura guardada en el teléfono, después la que se midió por último, entre la del sensor y la anotada a mano.',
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
  credit: 'joaobrnd trabajó principalmente en el asistente.',
  screens: {
    meal: 'El registro de una comida, con búsqueda y una lista de alimentos para agregar.',
    records: 'El registro de un día, con la glucosa media, su variación y un gráfico.',
    places: 'Farmacias, clínicas y nutricionistas, algunos con descuento.',
  },
} satisfies PageText;
