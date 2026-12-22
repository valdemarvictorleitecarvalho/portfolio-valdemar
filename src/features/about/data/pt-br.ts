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
      heading: 'Os desenhos',
      text: 'O desenho de cada tela também sai de um programa. Ele encontra as bordas de uma captura e troca cada linha de texto por um traço, então o desenho sempre combina com a tela real que está embaixo. Os apps das telas são reais, e os dados deles são inventados.',
    },
    {
      heading: 'O código',
      text: 'React e TypeScript, com as páginas escritas em HTML antes de alguém visitar. Não há biblioteca de animação nem 3D: a órbita é perspectiva em CSS, e um único laço move tudo enquanto está na tela. Cada parte é uma pasta que só fala com as outras por um arquivo.',
    },
    {
      heading: 'Os agentes',
      text: 'Agentes de IA escreveram a maior parte do código. Eu tomei as decisões, escrevi as regras que eles seguem e revisei o resultado, uma fatia por vez, cada uma com seus testes. O plano e as decisões estão no repositório.',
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
