import type { ExperienceText } from '../model/experience-text';

/** Words of the experience section in Portuguese. */
export const ptBr: ExperienceText = {
  heading: 'Experiência',
  ems: 6.62,
  lead: 'Desenhada em escala. Arraste a linha vermelha pelos meses. O que ainda está por vir tem menos letras.',
  month: 'Mês',
  nothing: 'antes de tudo isso',
  names: {
    vtex: 'VTEX Lab',
    teaching: 'Monitoria',
    degree: 'Ciência da Computação, UFCG',
    tiabete: 'TiaBete',
    ockhamlink: 'OckhamLink',
  },
  roles: [
    {
      track: 'vtex',
      place: 'VTEX Lab',
      title: 'Tech lead e engenheiro de software full-stack, na parceria de pesquisa entre a VTEX e a UFCG',
      period: 'março de 2025 até hoje',
      points: [
        'Liderei um time de 4 engenheiros no backend do VSentinel, com NestJS, arquitetura hexagonal e testes antes do código. Ele tem 98% de cobertura de testes.',
        'Construí com o time o frontend do Data Portal, onde 1.109 usuários em 250 grupos encontram e governam os dados da VTEX, e integrei o agente de IA.',
        'Liderei os serviços de server-driven UI, em NestJS e GraphQL. A interface muda sem uma nova versão do cliente.',
        'Montei a infraestrutura na AWS como código, com Pulumi, e o CI/CD. Um deploy leva 2 minutos.',
        'Escrevi 9 RFCs sobre arquitetura, modelagem de dados, contratos de API e custos. A nuvem custa menos de US$ 60 por mês.',
      ],
    },
    {
      track: 'teaching',
      place: 'Universidade Federal de Campina Grande',
      title: 'Monitor',
      period: 'fevereiro de 2024 a abril de 2025',
      points: [
        'Estruturas de dados: conduzi laboratórios semanais e revisei os exercícios em Java de 47 alunos.',
        'Programação orientada a objetos: orientei 106 alunos em design de código em Java.',
        'Acessibilidade e inclusão: apoio individual a um estudante no espectro autista.',
      ],
    },
    {
      track: 'degree',
      place: 'Universidade Federal de Campina Grande',
      title: 'Bacharelado em Ciência da Computação, com ênfase em engenharia de software',
      period: 'julho de 2023 a dezembro de 2027',
      ahead: 'previsto',
      points: [],
    },
  ],
};
