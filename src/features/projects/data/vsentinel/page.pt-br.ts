import type { PageText } from '../../model/page';

/** Words of the page in Portuguese. */
export default {
  role: 'Tech lead do backend, em um time de 4 engenheiros',
  period: '2026, no VTEX Lab',
  problem:
    'Muitas ferramentas de IA se oferecem para revisar pull requests, e cada uma diz que é boa. O VSentinel mede quais encontram problemas de verdade, quanto tempo levam e quanto do que dizem é ruído.',
  how: 'É um experimento que pode ser repetido. São 12 repositórios, cada um com 8 defeitos conhecidos, um de cada categoria. Uma rodada abre um pull request para cada ferramenta e pede o review. Depois, uma pessoa marca quais defeitos ela encontrou, e as métricas saem daí.',
  nodes: {
    dashboard: 'Painel',
    rules: 'Regras',
    queue: 'Fila',
    github: 'GitHub',
    clock: 'Relógio',
    database: 'PostgreSQL',
  },
  scenarios: {
    run: {
      name: 'Uma rodada, do começo ao fim',
      steps: [
        'Uma pessoa escolhe repositórios e ferramentas, e começa uma rodada.',
        'Cada pull request vira um trabalho em uma fila, que respeita os limites do GitHub.',
        'A fila abre os pull requests e pede o review a cada ferramenta.',
        'Quando uma ferramenta responde, o GitHub manda uma mensagem.',
        'O review é salvo, com o tempo que levou.',
        'Uma pessoa marca quais dos defeitos conhecidos ele encontrou. Acurácia, recall e F1 saem daí.',
      ],
    },
    lost: {
      name: 'Quando uma mensagem se perde',
      steps: [
        'O pull request está aberto e o review já foi pedido.',
        'A ferramenta responde, mas a mensagem do GitHub nunca chega.',
        'A cada minuto, um trabalho procura os reviews que ainda faltam.',
        'Ele pergunta direto ao GitHub e encontra a resposta.',
        'O review é salvo pelo mesmo código de sempre. Se a mensagem chegar depois, não muda nada.',
      ],
    },
  },
  decisions: [
    {
      title: 'Uma porta para todas as ferramentas',
      text: 'Cada ferramenta de IA é um adaptador que sabe pedir um review. Nenhuma regra sabe com qual delas está falando, então uma nova não mexe nas regras.',
      cost: 'A porta só tem o que todas têm em comum. O que uma delas tem de especial fica de fora.',
    },
    {
      title: 'Primeiro a mensagem, atrás dela um relógio',
      text: 'O GitHub avisa quando um review chega, o que é rápido. Um trabalho que roda a cada minuto procura o que se perdeu, e os dois usam o mesmo código para salvar.',
      cost: 'Mais chamadas ao GitHub, e até um minuto de atraso quando uma mensagem se perde.',
    },
    {
      title: 'Silêncio também é resultado',
      text: 'Uma ferramenta que não responde em 15 minutos conta como sem resposta. Uma que nunca foi chamada conta separado, porque isso é configuração nossa e não comportamento dela.',
      cost: 'Uma resposta que demora mais do que isso parece silêncio.',
    },
    {
      title: 'Barato antes de sempre no ar',
      text: 'Pedir um review já é esperar, então alguns minutos fora do ar não estragam um experimento. Por isso escolhi um banco só, com cópias de segurança, e um cache pequeno, em vez de tudo em dobro. A nuvem fica abaixo de US$ 60 por mês.',
      cost: 'Se a máquina do banco cair, o VSentinel espera ela voltar.',
    },
  ],
  result:
    'O backend foi escrito com os testes primeiro e tem 98% de cobertura. Oito ferramentas de IA usam a mesma porta: Claude, CodeRabbit, Copilot, Gemini, Greptile, Qodo, Cursor Automations e Cursor Bugbot.',
  screens: {
    reviews: 'A lista de reviews para avaliar, com filtros por repositório, revisor e linguagem.',
  },
  review: {
    sheet: 'Um pull request',
    repository: 'repositório 1 de 12',
    tool: 'Ferramenta',
    commented: 'Ferramenta {tool} comentou',
    passed: 'passou',
    noise: 'à toa',
    score: 'A ferramenta {tool} achou {found} dos {all} defeitos. Reclamações à toa: {noise}.',
    sample: 'Código e resultados de exemplo.',
    rivals: 'Ferramentas medidas',
    test: 'TESTE',
    categories: {
      textual: 'Texto',
      language: 'Linguagem',
      check: 'Verificação',
      format: 'Formatação',
      organization: 'Organização',
      library: 'Bibliotecas',
      logic: 'Lógica',
      resource: 'Recursos',
    },
  },
} satisfies PageText;
