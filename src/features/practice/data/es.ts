import type { PracticeText } from '../model/practice-text';

/** Machine-drafted, waiting for a fluent speaker. */
export const es: PracticeText = {
  heading: 'Cómo trabajo',
  ems: 7.58,
  lead: 'Sigue un cambio, desde la primera prueba hasta el merge. Todo aquí se ejecuta en tu navegador.',
  test: {
    title: 'La prueba va primero',
    text: 'Escribo la prueba antes que el código y la veo fallar. Si nunca falló, no sé qué protege. El backend de VSentinel se hizo así y tiene 98% de cobertura de pruebas.',
    actions: {
      written: 'Ejecutar la prueba',
      failed: 'Escribir el código',
      coded: 'Ejecutar otra vez',
      passed: 'Empezar de nuevo',
    },
    notes: {
      written: 'La función todavía está vacía.',
      failed: 'Bien. Ahora sé qué protege la prueba.',
      coded: 'Una línea, solo lo que pide la prueba.',
      passed: '1 prueba pasó.',
    },
  },
  port: {
    title: 'Las reglas quedan en el centro',
    text: 'Esto es arquitectura hexagonal. La regla sabe que necesita un revisor, pero nunca sabe cuál. En VSentinel, cada herramienta de IA se conecta al mismo puerto, así que una nueva no cambia ninguna regla.',
    choose: 'Conecta un revisor',
    fake: 'El falso, de la prueba',
    rule: 'regla',
    plugged: '{tool} está en el puerto. La regla no cambió.',
  },
  autofix: {
    title: 'Quien aprueba es el código',
    text: 'En VTEX estoy construyendo dk-pr-auto-fix, una GitHub App que corrige comentarios pequeños de revisión sin salir del pull request. El modelo escribe un plan. Reglas en código deciden si puede ejecutarse, así que un texto dentro del pull request no puede aprobarse a sí mismo. Lo que es riesgoso, como seguridad y dependencias, ni siquiera llega al modelo.',
    status:
      'En curso. Hoy recibe eventos reales de GitHub, reconoce los comandos, ignora los repetidos y responde. Los planes y las correcciones vienen después, y funcionarán así.',
    you: 'Tú',
    comment: 'Comenta en el pull request',
    send: 'Comentar',
    trick: 'Intentar engañarlo',
    seen: 'auto-fix vio tu comentario',
    review: 'startReview no tiene documentación. Explica qué hace y qué no espera.',
    replies: {
      plan: '1 de 2 sugerencias tiene un plan.',
      applied: 'Apliqué {plan} en un commit. Las pruebas se ejecutan otra vez, como en cualquier cambio.',
      refused: 'Rechazado. El plan cambia {file}, un archivo del que el comentario no habla.',
      planFirst: 'Todavía no hay un plan. Comenta /autofix plan primero.',
      unknownPlan: 'No conozco ese plan. El de este pull request es {plan}.',
      already: 'Ya está hecho. No queda nada por corregir aquí.',
      help: 'Entiendo /autofix plan y /autofix fix {plan}.',
    },
    plan: {
      does: 'Decir que solo pide la revisión y no espera la respuesta.',
      left: 'Queda para ti:',
      reason: 'package.json, porque la corrección cambia dependencias.',
    },
    restart: 'Empezar de nuevo',
  },
  merge: {
    title: 'El último clic es de una persona',
    text: 'Las herramientas escriben, prueban y revisan conmigo. Quien hace el merge lo leyó y responde por él.',
    hold: 'Mantén presionado para hacer el merge',
    action: 'Hacer el merge',
    done: 'Está en main.',
    proof: 'Este sitio se hizo así, con agentes',
  },
};
