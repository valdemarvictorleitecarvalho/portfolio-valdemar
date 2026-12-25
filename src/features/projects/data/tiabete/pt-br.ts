import type { ProjectText } from '../../model/project';

/** Words of the card in Portuguese. */
export default {
  summary:
    'Um app de controle do diabetes, semifinalista entre 447 projetos no Campus Mobile e testado com 143 usuários. Liderei o time e desenhei o produto.',
  screens: {
    home: 'Glicose dentro da meta, botões para registrar refeição ou insulina e receitas que combinam com a despensa.',
    recipe: 'Uma receita com carboidratos, proteínas, lipídios, fibras e calorias.',
    chat: 'O assistente respondendo se pode comer banana antes do treino.',
    community: 'O espaço da comunidade, com relatos de quem convive com o diabetes.',
  },
} satisfies ProjectText;
