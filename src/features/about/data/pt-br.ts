import type { AboutText } from '../model/about-text';

export const ptBr: AboutText = {
  title: 'Como este site foi feito',
  lead: 'Uma regra organiza tudo aqui: começa como desenho e vira real quando você olha. O resto é um site estático que tenta ser leve.',
  face: {
    heading: 'O rosto',
    text: 'É uma foto, mas a foto não está no site. Um programa lê a imagem antes da publicação, tira a parede pela cor e guarda só o quanto cada ponto é claro. O navegador recebe alguns kilobytes de números e escreve um caractere para cada um.',
    control: 'Caracteres por linha',
    value: '{columns} caracteres por linha',
  },
  parts: [
    {
      heading: 'Engenharia com agentes',
      text: 'Este site também mostra como eu trabalho com IA. Eu defini o problema, a arquitetura e as regras, e agentes escreveram a maior parte do código dentro desses limites. Cada fatia começou em uma especificação, passou por testes em dois navegadores e por limites de desempenho, e eu revisei o resultado. O agente escreve rápido, e eu só aceito o que passa nos testes e na minha revisão. A especificação, o plano e as decisões estão no repositório.',
    },
    {
      heading: 'Os desenhos',
      text: 'O desenho de cada tela também sai de um programa. Ele tira duas fotos do app, uma com o texto e outra sem. O que some entre elas é letra, e continua sólido. Todo o resto vira contorno. Os apps das telas são reais, e os dados deles são inventados.',
    },
    {
      heading: 'O código',
      text: 'React e TypeScript, com as páginas escritas em HTML antes de alguém visitar. Não há biblioteca de animação nem 3D: a órbita é perspectiva em CSS, e um único laço move tudo enquanto está na tela. Cada parte é uma pasta que só fala com as outras por um arquivo.',
    },
  ],
  numbers: {
    heading: 'Medido, não prometido',
    text: 'Lighthouse em um celular simulado com conexão lenta, em {date}.',
    names: {
      performance: 'Desempenho',
      accessibility: 'Acessibilidade',
      bestPractices: 'Boas práticas',
      seo: 'SEO',
      script: 'JavaScript da primeira página',
      tests: 'Testes automatizados',
    },
  },
  read: {
    heading: 'Para ler mais',
    text: 'Tudo é público.',
    links: { code: 'Código', spec: 'Especificação', decisions: 'Decisões', research: 'Pesquisa de design' },
  },
};
