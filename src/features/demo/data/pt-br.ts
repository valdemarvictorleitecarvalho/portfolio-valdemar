import type { DemoTexts } from '../model/demo-text';

export const ptBr: DemoTexts = {
  controls: {
    label: 'Demonstração do {title}',
    pause: 'Pausar',
    play: 'Continuar',
    again: 'Ver de novo',
    take: 'Usar eu mesmo',
    watch: 'Voltar a assistir',
    use: 'Clique para usar',
    time: 'Momento da demonstração',
  },
  projects: {
    vsentinel: {
      steps: { choose: 'Escolher', run: 'Rodar', read: 'Ler', check: 'Conferir', compare: 'Comparar' },
      presses: {
        newTest: 'Abra um teste novo',
        repository: 'Escolha o repositório',
        first: 'Marque a primeira',
        second: 'Marque a segunda',
        third: 'Marque a terceira',
        run: 'Rode o teste',
        logic: 'Marque: erro de lógica',
        resource: 'Marque: recurso',
        compare: 'Abra a comparação',
      },
      notes: {
        test: 'Tudo começa com um teste.',
        repository: 'Um repositório com defeitos que já conhecemos.',
        tools: 'As ferramentas que vão revisar a mesma mudança.',
        wait: 'O backend abre um pull request para cada uma, e espera.',
        saved: 'A resposta chega e fica salva, com o tempo que levou.',
        person: 'Uma pessoa confere: o que ela encontrou de verdade?',
        metrics: 'As marcas de todos os testes viram as métricas.',
      },
    },
    tiabete: {
      steps: { glucose: 'Glicose', meal: 'Refeição', day: 'Dia', question: 'Dúvida' },
      presses: {
        meal: 'Registre o almoço',
        rice: 'Adicione o arroz',
        chicken: 'Adicione o frango',
        portion: 'Mais uma porção',
        register: 'Registre a refeição',
        assistant: 'Abra o assistente',
        send: 'Envie a pergunta',
      },
      notes: {
        reading: 'A última leitura do sensor: dentro da meta.',
        foods: 'Almoço. Cada alimento já vem com os números dele.',
        total: 'A conta é feita na hora.',
        day: 'A refeição entra na linha do dia.',
        answer: 'O assistente explica, sem dar diagnóstico.',
      },
    },
  },
};
