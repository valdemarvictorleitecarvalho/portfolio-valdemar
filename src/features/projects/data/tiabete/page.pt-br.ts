import type { PageText } from '../../model/page';

export default {
  role: 'Tech lead, engenheiro full-stack e designer do produto',
  period: 'janeiro e fevereiro de 2026',
  problem:
    'Quem tem diabetes precisa acompanhar a glicose, contar os carboidratos de cada refeição e anotar cada dose de insulina. O TiaBete junta isso em um app só, com receitas para o que já está na despensa e uma comunidade para conversar.',
  how: 'É um app web em React que também vai para Android e iOS com o Capacitor. O Supabase cuida do login e dos dados. Duas coisas rodam fora do celular: a leitura do sensor e as respostas às perguntas.',
  nodes: {
    app: 'App',
    reader: 'Leitor',
    sensor: 'Sensor',
    database: 'Supabase',
    assistant: 'Assistente',
  },
  scenarios: {
    reading: {
      name: 'O sensor responde',
      steps: [
        'O início abre com a última leitura e pede uma nova.',
        'Uma função no servidor entra no serviço do sensor, na região da conta.',
        'As leituras voltam, e a função guarda só a mais nova.',
        'O app compara com as metas da pessoa: baixa, alta ou dentro da meta.',
        'O banco compara as receitas com a despensa e manda as que combinam.',
      ],
    },
    silence: {
      name: 'O sensor não responde',
      steps: [
        'O app pede uma nova leitura.',
        'O serviço do sensor não responde.',
        'O app procura a última leitura que a pessoa anotou à mão.',
        'O início mostra essa, em vez de um erro.',
      ],
    },
    question: {
      name: 'Uma pergunta ao assistente',
      steps: [
        'A pergunta vai para um serviço separado.',
        'A resposta usa palavras simples. Ela não dá diagnóstico nem pede dados pessoais.',
      ],
    },
  },
  decisions: [
    {
      title: 'A relação vem do médico',
      text: 'Quantos gramas de carboidrato uma unidade de insulina cobre é uma decisão médica. O app pede o número que o médico passou, um para cada refeição se precisar, e nunca sugere um.',
      cost: 'Uma pergunta a mais antes do primeiro uso.',
    },
    {
      title: 'Uma leitura mais antiga em vez de um erro',
      text: 'O início sempre tenta mostrar algo: a última leitura salva no celular, depois o sensor, depois o que foi anotado à mão.',
      cost: 'O número pode ter até cinco minutos, porque o sensor não é consultado de novo antes disso.',
    },
    {
      title: 'A despensa é comparada no banco',
      text: 'A combinação entre receitas e despensa é uma função do banco de dados. O celular só baixa as receitas que vai mostrar.',
      cost: 'Uma regra do produto mora em SQL, longe do resto do código.',
    },
  ],
  result:
    'Foi semifinalista do Campus Mobile, um programa da Claro e da Universidade de São Paulo: um dos 102 projetos escolhidos entre 447. Também foi testado com 143 usuários.',
  credit: 'A API do assistente foi escrita por Joaogomesbrandao.',
  screens: {
    meal: 'O registro de uma refeição, com busca e uma lista de alimentos para adicionar.',
    records: 'O registro de um dia, com a glicose média, a variação e um gráfico.',
    places: 'Farmácias, clínicas e nutricionistas por perto, alguns com desconto.',
  },
} satisfies PageText;
