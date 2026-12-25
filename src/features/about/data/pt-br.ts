import type { AboutText } from '../model/about-text';

/** Words of the page about this site in Portuguese. */
export const ptBr: AboutText = {
  title: 'Como este site foi feito',
  ems: 12.84,
  lead: 'Uma regra organiza tudo aqui: começa como desenho e vira real quando você olha. O resto é um site estático que tenta ser leve.',
  hint: 'Role ou arraste para desmontar a primeira tela.',
  layers: {
    lens: {
      name: 'A lupa',
      text: 'No rosto, ela mostra {lens} caracteres por linha, em vez de {face}. Nas telas dos projetos, mostra o app real.',
    },
    face: {
      name: 'O rosto',
      text: 'É uma foto, mas a foto não está no site. Um programa lê a imagem antes da publicação, tira a parede pela cor e guarda só o quanto cada ponto é claro. O navegador recebe alguns kilobytes de números e escreve um caractere para cada um.',
    },
    drawings: {
      name: 'Os desenhos',
      text: 'O desenho de cada tela também sai de um programa. Ele tira duas fotos do app, uma com o texto e outra sem. O que some entre elas é letra, e continua sólido. Todo o resto vira contorno. Os apps das telas são reais, e os dados deles são inventados.',
    },
    name: {
      name: 'O nome',
      text: 'Só o contorno. A lupa preenche as letras por onde passa.',
    },
    code: {
      name: 'O código',
      text: 'React e TypeScript, com as páginas escritas em HTML antes de alguém visitar. Não há biblioteca de animação nem 3D: a órbita é perspectiva em CSS, e um único laço move tudo enquanto está na tela. Cada parte é uma pasta que só fala com as outras por um arquivo.',
    },
  },
  resolution: { control: 'Caracteres por linha', value: '{columns} caracteres por linha' },
  numbers: {
    sentence:
      'Abre com {script} KB de JavaScript, passa em {tests} testes e tem nota {score} no Lighthouse em um celular simulado.',
    atLeast: '{score} ou mais',
    measured: 'Desempenho, acessibilidade, boas práticas e SEO, com conexão lenta, em {date}.',
  },
  agents: {
    heading: 'Engenharia com agentes',
    text: 'Este site também mostra como eu trabalho com IA. Eu defini o problema, a arquitetura e as regras, e agentes escreveram a maior parte do código dentro desses limites. Cada fatia começou em uma especificação, passou por testes em dois navegadores e por limites de desempenho, e eu revisei o resultado. O agente escreve rápido, e eu só aceito o que passa nos testes e na minha revisão. A especificação, o plano e as decisões estão no repositório.',
  },
  read: {
    sentence: 'Tudo é público: {code}, {spec}, {decisions} e {research}.',
    links: {
      code: 'o código',
      spec: 'a especificação',
      decisions: 'as decisões',
      research: 'a pesquisa de design',
    },
  },
};
