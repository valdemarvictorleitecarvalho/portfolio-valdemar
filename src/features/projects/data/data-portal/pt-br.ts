import type { ProjectText } from '../../model/project';

export default {
  summary:
    'Descoberta e governança de dados na VTEX, para 1.109 usuários em 250 grupos. Fiz o frontend em React e integrei o agente de IA.',
  screens: {
    agent: 'O agente de IA respondendo quais tabelas têm vendas diárias, ao lado dos atalhos do portal.',
    tables: 'A lista de tabelas de dados, com busca e descrições.',
    groups: 'A lista de grupos de acesso e quantas tabelas cada um tem.',
  },
} satisfies ProjectText;
