import type { ProjectText } from '../../model/project';

/** Words of the card in Portuguese. */
export default {
  summary:
    'Uma plataforma de code review com IA que roda ferramentas como CodeRabbit, Copilot e Gemini na mesma mudança. Liderei um time de 4 engenheiros no backend: NestJS, arquitetura hexagonal e 98% de cobertura de testes.',
  screens: {
    compare: 'Ferramentas de review com IA lado a lado, com gráficos de avaliação e tempo de execução.',
    review:
      'Uma mudança de código com o comentário de uma IA embaixo, e a lista de problemas que uma pessoa pode marcar.',
    run: 'Repositórios e ferramentas de IA para escolher antes de rodar um teste.',
  },
} satisfies ProjectText;
