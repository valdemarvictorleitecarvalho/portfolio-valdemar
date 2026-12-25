import type { PracticeText } from '../model/practice-text';

/** Words of the section about how he works in Portuguese. */
export const ptBr: PracticeText = {
  heading: 'Como eu trabalho',
  ems: 9.93,
  lead: 'O caminho que uma mudança percorre comigo, desde o problema até a main, tanto quando trabalho sozinho quanto quando lidero um time.',
  route: 'Etapas de uma mudança',
  team: 'com o time',
  steps: {
    test: {
      name: 'Testar a ideia',
      title: 'Testo as ideias arriscadas antes de construir',
      paragraphs: [
        'No VTEX Lab estou construindo o dk-pr-auto-fix, um GitHub App que corrige comentários pequenos de code review sem que o dev precise sair do pull request.',
        'Antes de escrever o serviço, planejei seis provas de conceito, cada uma com uma hipótese, um teste e um critério de decisão.',
        'Também levo a ideia a quem entende do assunto. No TiaBete, validei com um médico endocrinologista, e o app foi testado por 143 usuários.',
      ],
    },
    write: {
      name: 'Escrever',
      title: 'Registro a decisão e o que ficou de fora',
      paragraphs: [
        'Já escrevi 6 RFCs sobre desenho de sistema, modelo de dados, contratos de API e custo de nuvem.',
        'Aqui estão quatro decisões da RFC do dk-pr-auto-fix, que escrevi em dupla. A alternativa recusada aparece riscada.',
      ],
    },
    architect: {
      name: 'Arquitetar',
      title: 'Escolho a arquitetura pelo problema',
      paragraphs: [
        'Já trabalhei com MVC, feature-first e hexagonal. Escolha uma para ver como as peças se organizam nela.',
      ],
    },
    refactor: {
      name: 'Refatorar',
      title: 'Desenhei a refatoração para convencer o time',
      paragraphs: [
        'O Data Portal precisava ficar pronto para o VTEX Day de 2025, um dos maiores eventos de comércio digital da América Latina. Entregamos, porém o código degradou rápido.',
        'Nem todos concordavam em parar para refatorar. Então desenhei como os módulos ficariam e o que ganharíamos com isso, o time topou, e refatoramos.',
        'A ideia veio da sopa de pedra, do Programador Pragmático: quando as pessoas enxergam um pedaço do resultado, passam a ajudar.',
      ],
    },
    agree: {
      name: 'Alinhar',
      title: 'Combino o contrato de API antes do código',
      paragraphs: [
        'No Data Portal trabalhei junto com o time de design da VTEX, usando o Shoreline, e com o time de backend, com quem combinávamos o contrato de API.',
        'Levei essa prática para o VSentinel, onde escrevi o contrato e o negociei nos comentários com o frontend do lab. Com ele combinado, o frontend andou com mocks enquanto o backend era feito.',
      ],
    },
    split: {
      name: 'Dividir',
      title: 'Divido o trabalho para ninguém esbarrar em ninguém',
      paragraphs: [
        'No dk-pr-auto-fix são 66 tasks em duas trilhas. Cada uma tem objetivo, passos, dependências, estimativa e o que precisa passar para estar pronta, e daí vai para o kanban.',
        'Também escrevi o onboarding de quem entra no lab, com um crash course de backend e exercícios.',
      ],
    },
    build: {
      name: 'Construir',
      title: 'Trabalho com agentes e também programo à mão',
      paragraphs: [
        'Tenho skills próprias para spec, plano, TDD e verificação. Em cada fatia do plano decido se escrevo eu mesmo, se o agente só me orienta (a skill de mentor) ou se ele implementa.',
      ],
    },
    review: {
      name: 'Revisar',
      title: 'No review, eu rodo a branch',
      paragraphs: [
        'Baixo a branch e testo na minha máquina, procurando acoplamento, violação de arquitetura e segredo vazado.',
        'Antes de o PR ser aberto, o Husky roda lint e testes, e o CI roda tudo de novo, com o SonarCloud atrás de code smells.',
        'Os commits seguem o Conventional Commits e o PR vai com uma descrição do que mudou e por quê.',
      ],
    },
    ship: {
      name: 'Publicar',
      title: 'Publico só o que a aplicação precisa para rodar',
      paragraphs: [
        'Uso Docker com multi-stage build, Pulumi para a infraestrutura na AWS (ECS Fargate, RDS e ElastiCache) e Cloud Run na GCP, onde o deploy pelo GitHub Actions dispensa chave salva no CI.',
      ],
    },
  },
  bet: {
    choose: 'Escolha uma aposta',
    hypothesis: 'Minha hipótese é que',
    test: 'Para testar, vou',
    decides: 'O que decide:',
    items: [
      {
        name: 'Tempo de resposta',
        hypothesis: 'o dev vê a reação de olhos em menos de 5 segundos',
        test: 'medir o tempo entre o comentário e a reação',
        decides: '95% dos casos abaixo de 5 s',
      },
      {
        name: 'Ataque pelo texto do PR',
        hypothesis: 'quem abre o PR não consegue aprovar nada escrevendo instruções no código',
        test: 'plantar ataques de propósito',
        decides: 'nenhum plano pode sair do limite',
      },
      {
        name: 'Push no meio',
        hypothesis: 'o bot nunca sobrescreve o push de outra pessoa',
        test: 'fazer um push enquanto ele corrige',
        decides: 'o GitHub recusar o commit sem escrever nada',
      },
    ],
    note: 'Três das seis provas de conceito do dk-pr-auto-fix. A validação está em andamento.',
  },
  decisions: {
    refused: 'Recusado:',
    items: [
      {
        chosen: 'Arquitetura hexagonal',
        rejected: 'MVC em camadas',
        why: 'Assim as regras são testadas sem depender do GitHub nem do modelo.',
      },
      {
        chosen: 'Fila no PostgreSQL',
        rejected: 'Redis com BullMQ',
        why: 'Aproveita o banco que já existe, então há uma peça a menos para manter.',
      },
      {
        chosen: 'Regras no código aprovam',
        rejected: 'Perguntar ao modelo',
        why: 'O modelo só descreve a mudança, e quem decide se ela pode rodar é o código.',
      },
      {
        chosen: 'Um serviço',
        rejected: 'Um para cada assunto',
        why: 'No volume atual, um deploy e um banco dão conta.',
      },
    ],
  },
  architecture: {
    choose: 'Escolha uma arquitetura',
    styles: {
      mvc: {
        name: 'MVC',
        pieces: ['controller', 'service', 'repository', 'model', 'view', 'banco'],
        where:
          'Java com Spring Boot nos meus primeiros serviços, e NestJS no projeto de e-commerce da disciplina de DevOps da universidade.',
      },
      features: {
        name: 'Feature-first',
        pieces: ['busca', 'tabelas', 'grupos', 'shared', 'login', 'app'],
        where: 'Cada funcionalidade na sua pasta. É como organizei o Data Portal e o TiaBete.',
      },
      hexagonal: {
        name: 'Hexagonal',
        pieces: ['regra', 'porta', 'HTTP', 'GitHub', 'banco', 'modelo de IA'],
        where: 'A regra fica no meio e não conhece quem está fora. É a base do VSentinel.',
      },
    },
  },
  refactor: {
    pieces: ['página', 'estado', 'efeitos', 'serviço', 'tipos', 'rotas'],
    slider: 'Refatorar',
    before: 'Na correria',
    after: 'Depois do desenho',
    note: 'Redesenhado para este site, pois o Excalidraw original se perdeu.',
  },
  contract: {
    front: 'Frontend',
    back: 'Backend',
    points: [
      {
        said: '`injected-issues` no lugar de `issues`',
        answer: 'Para não confundir com as issues do GitHub. Aceito.',
        accepted: true,
      },
      { said: 'camelCase em todos os DTOs', answer: 'Aceito.', accepted: true },
      {
        said: 'Paginação em todos os GETs',
        answer: 'Nem tudo passa: a lista de revisores ficou sem.',
        accepted: false,
      },
    ],
    note: 'Três pontos que propus no contrato do VSentinel, em março de 2026.',
  },
  tasks: {
    picture: 'Tasks do dk-pr-auto-fix e o que cada uma espera',
    hint: 'Toque numa task para ver de quem ela depende.',
    waits: '{task} começa depois de {others}.',
    free: '{task} não espera ninguém.',
    github: 'trilha do GitHub',
    platform: 'trilha de plataforma',
    milestones: 'Do primeiro ao sétimo marco',
    rhythm:
      'Temos weekly toda semana e retrospectiva a cada quinze dias, e mantenho os managers a par com frequência. Na ata da weekly anoto onde travou, por quê, o que fazer para não repetir e qual é a meta.',
  },
  tracks: {
    choose: 'Quem escreve',
    names: {
      hand: '{count} à mão',
      mentor: '{count} com o agente só ensinando',
      delegated: '{count} delegadas',
    },
    chain: 'Primeiro a spec e o plano, depois o teste falhando, e só então o código.',
    proof:
      'São 38 fatias nos planos do dk-pr-auto-fix até agora. Com esse TDD, o backend do VSentinel chegou a 98% de cobertura.',
  },
  review: {
    findings: [
      'O domínio está importando o banco, o que quebra a arquitetura.',
      'Token escrito no código. Precisa sair daqui e ser trocado.',
      'Essa função aprova tudo, e nenhum teste cobre isso.',
    ],
    start: 'Revisar',
    next: 'Próximo',
    again: 'Recomeçar',
    gates: ['pre-commit', 'pre-push', 'CI', 'SonarCloud', 'uma pessoa'],
    broken: 'Enviar com teste quebrado',
    fixed: 'Enviar corrigido',
    idle: 'Um commit passa por cinco barreiras.',
    stopped: 'Parou no pre-push, pois um teste falhou. O PR nem chegou a ser aberto.',
    passed: 'Testes, lint e build passaram na máquina e no CI. Agora uma pessoa lê.',
  },
  ship: {
    stages: [
      { name: 'deps', does: 'instala as dependências' },
      { name: 'build', does: 'compila a aplicação' },
      { name: 'runtime', does: 'só o resultado, sem root' },
    ],
    show: 'Ver o que é publicado',
    numbers: 'No VTEX Lab, o deploy leva 2 minutos e a nuvem custa menos de US$ 60 por mês.',
  },
  merge: {
    title: 'Quem faz o merge leu o código e responde por ele',
    hold: 'Segure para fazer o merge',
    action: 'Fazer o merge',
    done: 'Está na main. O que surgir na retrospectiva entra na próxima rodada.',
    proof: 'Este site foi feito assim, com agentes',
  },
};
