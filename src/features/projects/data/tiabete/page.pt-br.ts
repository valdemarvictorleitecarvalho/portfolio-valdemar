import type { PageText } from '../../model/page';

/** Words of the page in Portuguese. */
export default {
  curve: {
    day: {
      apart: 'Três anotações soltas',
      joined: 'No mesmo dia',
      hours: 'Percorra o dia',
      loose: 'Às {time}, a glicose era {value} mg/dL. A refeição e a dose estão anotadas em outro lugar.',
      after:
        'Às {time}, a glicose era {value} mg/dL, depois de {carbs} g de carboidrato {meal} e {units} unidades de insulina.',
      before: 'Às {time}, a glicose era {value} mg/dL, antes da primeira refeição.',
      note: 'Um dia inventado. As linhas tracejadas são as metas que o app usa quando a pessoa não define as suas: 70 e 180 mg/dL.',
      unit: 'UI',
      meals: {
        breakfast: { mark: '{carbs} g no café', name: 'no café' },
        lunch: { mark: '{carbs} g no almoço', name: 'no almoço' },
        dinner: { mark: '{carbs} g no jantar', name: 'no jantar' },
      },
    },
    meter: {
      about: 'O início compara a leitura com as metas de cada pessoa. Mude a leitura ou as metas.',
      reading: 'A leitura',
      min: 'Meta mínima: {value}',
      max: 'Meta máxima: {value}',
      low: 'Baixa',
      inside: 'Dentro da meta',
      high: 'Alta',
    },
    toys: {
      one: 'Um para o dia',
      byMeal: 'Por refeição',
      covers: '1 unidade de insulina cobre:',
      grams: 'g de carboidrato',
      allDay: 'O dia todo',
      mealNames: ['Café da manhã', 'Almoço', 'Jantar', 'Ceia'],
      later: 'Abra o app {minutes} min depois',
      off: 'Desligar o sensor',
      on: 'Ligar o sensor',
      saved: 'Salvo no celular',
      sensor: 'Sensor',
      written: 'Anotado à mão',
      pantry: 'O que tem na despensa',
      bank: 'No banco',
      phone: 'No celular',
      count: '{has} de {of} ingredientes',
      nothing: 'Nada ainda.',
      note: 'Receitas inventadas. Como no app, vai para o celular a receita que tem algum dos ingredientes, da mais completa para a menos.',
      ingredients: {
        egg: 'ovo',
        bread: 'pão integral',
        chicken: 'frango',
        carrot: 'cenoura',
        chickpea: 'grão-de-bico',
        avocado: 'abacate',
        salmon: 'salmão',
      },
      recipes: {
        toast: 'Torrada integral com ovo',
        bowl: 'Bowl de frango com legumes',
        salad: 'Salada da horta',
        salmon: 'Salmão com legumes',
      },
    },
    ruler: {
      label: 'Um traço para cada um dos {projects} projetos. Os {chosen} semifinalistas se levantam.',
      projects: 'projetos',
      chosen: 'escolhidos',
    },
  },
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
        'A pergunta vai para um serviço separado, que procura trechos sobre ela em diretrizes de diabetes.',
        'A resposta usa palavras simples e mostra os documentos consultados. O assistente é instruído a não dar diagnóstico, a recusar pedidos de dose de insulina e a não pedir dados pessoais.',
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
      text: 'O início sempre tenta mostrar algo: primeiro a última leitura salva no celular, depois a que foi medida por último, entre a do sensor e a anotada à mão.',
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
  credit: 'joaobrnd trabalhou principalmente no assistente.',
  screens: {
    meal: 'O registro de uma refeição, com busca e uma lista de alimentos para adicionar.',
    records: 'O registro de um dia, com a glicose média, a variação e um gráfico.',
    places: 'Farmácias, clínicas e nutricionistas, alguns com desconto.',
  },
} satisfies PageText;
