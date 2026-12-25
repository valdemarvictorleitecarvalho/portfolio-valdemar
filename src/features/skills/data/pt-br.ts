import type { SkillsText } from '../model/skills-text';

/** Words of the skills map in Portuguese. */
export const ptBr: SkillsText = {
  heading: 'Mapa de habilidades',
  ems: 11.4,
  lead: 'Cada linha é algo que construí e cada parada é uma ferramenta que ela usa. Escolha uma linha para seguir.',
  choose: 'Linha',
  lines: {
    vsentinel: {
      name: 'VSentinel',
      about: 'O backend e a infraestrutura de uma plataforma de code review com IA.',
    },
    ockhamlink: { name: 'OckhamLink', about: 'Um encurtador de URLs, da tela até duas nuvens.' },
    dataPortal: { name: 'Data Portal', about: 'O frontend do portal de dados da VTEX, com o agente de IA.' },
    tiabete: { name: 'TiaBete', about: 'Um app de diabetes para web, Android e iOS.' },
    onlineStore: {
      name: 'Loja virtual',
      about:
        'Trabalho de disciplina, feito com quatro colegas: a API de uma loja virtual, em três serviços no Kubernetes.',
    },
    sdui: { name: 'Server-driven UI', about: 'Serviços na VTEX que mudam a interface sem uma nova versão.' },
  },
  project: 'Ver o projeto',
  also: 'também em {lines}',
  more: 'Fora do mapa, também já trabalhei com Java, Python, SQL, Spring Boot, MySQL e MongoDB.',
};
