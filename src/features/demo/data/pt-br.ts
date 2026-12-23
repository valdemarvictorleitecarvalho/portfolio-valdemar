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
  },
};
