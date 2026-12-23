import type { PageText } from '../../model/page';

/** Machine-drafted, waiting for a fluent speaker. */
export default {
  role: 'Ingeniero de software en el frontend, en un equipo de VTEX Lab',
  period: 'mayo de 2025 a enero de 2026',
  problem:
    'Los datos de VTEX están en muchas tablas, y las herramientas para usarlos en muchos lugares. Quien necesitaba un número tenía que saber dónde vive y a quién pedirle acceso. Data Portal pone la búsqueda, el acceso y las herramientas en un mismo lugar.',
  how: 'Es una app en React con Shoreline, el sistema de diseño de VTEX. Una API conoce el catálogo y los grupos de acceso. Un agente de IA responde al lado de cualquier página, en partes, mientras escribe.',
  nodes: {
    portal: 'Portal',
    memory: 'Memoria',
    api: 'API',
    catalog: 'Catálogo',
    groups: 'Grupos',
    agent: 'Agente',
  },
  scenarios: {
    search: {
      name: 'Buscar una tabla',
      steps: [
        'La persona busca, y el portal mira primero lo que ya tiene guardado.',
        'No está. El pedido solo sale cuando deja de escribir.',
        'La API busca en el catálogo, por el nombre de la tabla o de quien la cuida.',
        'Vuelven veinte tablas por vez.',
        'El portal guarda esa página por veinte minutos y ya pide la siguiente.',
      ],
    },
    access: {
      name: 'Pedir acceso',
      steps: [
        'Antes del pedido, el portal ofrece preguntarle al agente qué grupos encajan con la persona.',
        'La respuesta llega en partes, y solo aparece lo que ya está entero.',
        'La persona pide el acceso: a un grupo o solo a esa tabla.',
        'El pedido queda pendiente.',
        'El portal olvida lo que sabía de la tabla, para mostrarlo al momento.',
      ],
    },
    stop: {
      name: 'Parar una respuesta',
      steps: [
        'La pregunta va al agente.',
        'La respuesta empieza a llegar.',
        'La persona aprieta parar. El resto ya no llega, y lo que apareció se queda.',
      ],
    },
  },
  decisions: [
    {
      title: 'Un grupo antes de una excepción',
      text: 'Quien pide acceso a una tabla recibe antes una sugerencia: tal vez un grupo ya dé ese acceso. El agente muestra los grupos que encajan con la persona. Así el acceso queda en grupos, que son más fáciles de gobernar que los pedidos sueltos.',
      cost: 'Un paso más para quien ya sabe lo que quiere. El pedido directo sigue al lado.',
    },
    {
      title: 'Solo texto entero en la pantalla',
      text: 'La respuesta del agente llega en pedazos, y un pedazo puede cortar un enlace o una lista por la mitad. El portal retiene lo que está incompleto y solo lo muestra cuando se cierra.',
      cost: 'El texto avanza en pasos, y no letra por letra.',
    },
    {
      title: 'Veinte minutos valen como ahora',
      text: 'Una lista de tablas cambia poco durante el día. El portal guarda cada página por veinte minutos y pide la siguiente mientras la persona lee, así que avanzar es inmediato.',
      cost: 'Una tabla nueva puede tardar veinte minutos en aparecer. Un pedido de acceso no espera: limpia lo que estaba guardado.',
    },
  ],
  result:
    'Es la plataforma de descubrimiento y gobernanza de datos de VTEX, para 1.109 usuarios en 250 grupos. El agente responde en lenguaje natural, al lado de cualquier página.',
  screens: {
    table: 'La página de una tabla, con su descripción, sus columnas y el botón para pedir acceso.',
  },
} satisfies PageText;
