import type { DemoTexts } from '../model/demo-text';

/** Words of the demonstrations in Portuguese. */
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
    ockhamlink: {
      steps: { paste: 'Colar', cut: 'Cortar', link: 'Link', check: 'Conferir' },
      presses: {
        again: 'Comece outro link',
        field: 'Cole o endereço',
        shorten: 'Corte o endereço',
        turn: 'Vá para o outro lado',
        code: 'Cole o link curto',
        reveal: 'Mostre o destino',
        return: 'Volte',
      },
      notes: {
        short: 'Este link é curto. O endereço que ele guarda, não.',
        long: 'Cole o endereço inteiro, com tudo o que vem nele.',
        count: 'O Redis soma um ao contador, e o número vira o código.',
        left: 'O que sobra: seis caracteres e um QR code.',
        hidden: 'Do outro lado, um link curto esconde para onde leva.',
        reveal: 'O endereço aparece inteiro, antes do clique.',
      },
    },
    'data-portal': {
      steps: { search: 'Procurar', open: 'Abrir', request: 'Pedir', ask: 'Perguntar' },
      presses: {
        tables: 'Abra as tabelas',
        search: 'Procure por vendas',
        row: 'Abra a primeira',
        request: 'Peça acesso',
        groups: 'Veja os grupos',
        back: 'Volte ao início',
      },
      notes: {
        start: 'Uma pergunta simples: onde estão as vendas?',
        search: 'A busca olha o nome da tabela e de quem cuida dela.',
        table: 'Cada tabela explica o que guarda, coluna por coluna.',
        group: 'Antes da exceção, o portal sugere um grupo.',
        agent: 'O agente responde com os grupos que combinam com a pessoa.',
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
