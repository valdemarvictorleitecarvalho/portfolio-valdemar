import type { PageText } from '../../model/page';

export default {
  role: 'Engenheiro de software no frontend, em um time do VTEX Lab',
  period: 'maio de 2025 a janeiro de 2026',
  problem:
    'Os dados da VTEX estão em muitas tabelas, e as ferramentas para usá-los em muitos lugares. Quem precisava de um número tinha que saber onde ele mora e a quem pedir acesso. O Data Portal põe a busca, o acesso e as ferramentas no mesmo lugar.',
  how: 'É um app em React com o Shoreline, o design system da VTEX. Uma API conhece o catálogo e os grupos de acesso. Um agente de IA responde ao lado de qualquer página, em partes, enquanto escreve.',
  nodes: {
    portal: 'Portal',
    memory: 'Memória',
    api: 'API',
    catalog: 'Catálogo',
    groups: 'Grupos',
    agent: 'Agente',
  },
  scenarios: {
    search: {
      name: 'Procurar uma tabela',
      steps: [
        'A pessoa procura, e o portal olha primeiro o que já tem guardado.',
        'Não tem. O pedido só sai quando ela para de digitar.',
        'A API procura no catálogo, pelo nome da tabela ou de quem cuida dela.',
        'Voltam vinte tabelas por vez.',
        'O portal guarda essa página por vinte minutos e já busca a próxima.',
      ],
    },
    access: {
      name: 'Pedir acesso',
      steps: [
        'Antes do pedido, o portal oferece perguntar ao agente quais grupos combinam com a pessoa.',
        'A resposta chega em partes, e só aparece o que já está inteiro.',
        'A pessoa pede o acesso: a um grupo ou só àquela tabela.',
        'O pedido fica pendente.',
        'O portal esquece o que sabia da tabela, para mostrar isso na hora.',
      ],
    },
    stop: {
      name: 'Parar uma resposta',
      steps: [
        'A pergunta vai para o agente.',
        'A resposta começa a chegar.',
        'A pessoa aperta parar. O resto não chega mais, e o que já apareceu fica.',
      ],
    },
  },
  decisions: [
    {
      title: 'Um grupo antes de uma exceção',
      text: 'Quem pede acesso a uma tabela recebe antes uma sugestão: talvez um grupo já dê esse acesso. O agente mostra os grupos que combinam com a pessoa. Assim, o acesso fica em grupos, que são mais fáceis de governar do que pedidos soltos.',
      cost: 'Um passo a mais para quem já sabe o que quer. O pedido direto continua ao lado.',
    },
    {
      title: 'Só texto inteiro na tela',
      text: 'A resposta do agente chega em pedaços, e um pedaço pode cortar um link ou uma lista ao meio. O portal segura o que está incompleto e só mostra quando fecha.',
      cost: 'O texto anda em passos, e não letra por letra.',
    },
    {
      title: 'Vinte minutos valem como agora',
      text: 'Uma lista de tabelas muda pouco durante o dia. O portal guarda cada página por vinte minutos e busca a seguinte enquanto a pessoa lê, então avançar é imediato.',
      cost: 'Uma tabela nova pode levar vinte minutos para aparecer. Um pedido de acesso não espera: ele limpa o que estava guardado.',
    },
  ],
  result:
    'É a plataforma de descoberta e governança de dados da VTEX, para 1.109 usuários em 250 grupos. O agente responde em linguagem natural, ao lado de qualquer página.',
  screens: {
    table: 'A página de uma tabela, com a descrição, as colunas e o botão para pedir acesso.',
  },
} satisfies PageText;
