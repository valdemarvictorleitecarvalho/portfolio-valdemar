import type { PageText } from '../../model/page';

/** Words of the page in Portuguese. */
export default {
  role: 'Engenheiro full-stack e designer do produto',
  period: 'abril e maio de 2026',
  problem:
    'Um endereço longo não cabe em um cartaz, e um link curto esconde para onde leva. O OckhamLink resolve os dois lados: corta o endereço e, antes de alguém clicar, mostra o que havia nele. O nome vem da navalha de Ockham, que tira de uma explicação tudo o que sobra.',
  how: 'O site é um app em React, publicado como arquivos na AWS. A API é em NestJS e roda em um contêiner no Google Cloud. O Redis guarda os links e o contador que dá nome a eles.',
  cut: {
    excess: {
      problem: 'https://exemplo.com/artigos/2026/o-',
      how: 'https://exemplo.com/docs/?ref=',
      decisions: 'https://exemplo.com/wiki/talvez/as-',
      result: 'https://exemplo.com/releases/?o=',
      screens: 'https://exemplo.com/assets/img/',
    },
    blade: 'Passe a navalha',
    long: 'O endereço longo',
    reveal: 'Ver para onde leva',
    hide: 'Esconder de novo',
    address: 'Um endereço longo',
    shorten: 'Cortar',
    both: 'Dois ao mesmo tempo',
    missing: 'Abrir um código que não existe',
    counter: 'O contador está em {count}.',
    memory: 'O que o Redis guarda',
    open: 'Toque em uma linha para abrir o link.',
    note: 'A mesma lógica da API e a mesma biblioteca, Sqids, com a memória desta página no lugar do Redis.',
    refused: 'A API só aceita um endereço completo, como um que começa com https.',
    asked: 'Alguém já encurtou esse endereço?',
    existed: 'Já existia. O contador não anda.',
    counted: 'Ninguém. O Redis soma um e devolve o número.',
    named: 'O número vira um código de seis caracteres.',
    stored: 'O link fica gravado nos dois sentidos.',
    together: 'Dois pedidos chegam juntos. O Redis atende um de cada vez.',
    separate: 'Cada um saiu com o seu número, e com o seu código.',
    requested: 'Alguém abre o link curto, e o site manda só o código.',
    found: 'É para lá que o link leva.',
    lost: 'Não há nada guardado com esse código. O site avisa que o link não existe.',
    clouds: [
      'Se a mudança é no site, os arquivos novos vão para o S3.',
      'Se é na API, o GitHub prova quem é com um token que dura pouco, e publica um contêiner novo.',
    ],
    wipe: 'Quanto de cada tela aparece',
    sides: ['Encurtar, de um lado.', 'Conferir antes de abrir, do outro.'],
  },
  decisions: [
    {
      title: 'Um contador em vez de sorteio',
      text: 'Um código sorteado pode repetir, e alguém teria que conferir antes de gravar. Aqui o Redis soma um a um contador, em uma operação só, e o Sqids transforma o número em um código curto. Dois pedidos ao mesmo tempo nunca recebem o mesmo.',
      cost: 'Os códigos seguem uma ordem, então um link curto não serve para guardar segredo.',
    },
    {
      title: 'O link gravado nos dois sentidos',
      text: 'Cada link é gravado do código para o endereço e do endereço para o código. Abrir um link é uma leitura só, e quem encurta o mesmo endereço recebe o código que já existia.',
      cost: 'O dobro de espaço, e duas gravações separadas. Se uma falhar, o mesmo endereço pode ganhar um segundo código.',
    },
    {
      title: 'Cada parte na nuvem que serve para ela',
      text: 'O site é só arquivo, então fica no S3. A API precisa rodar código, então é um contêiner no Cloud Run, que liga quando alguém chama.',
      cost: 'Duas nuvens para configurar e acompanhar, e a API precisa saber de qual endereço o site chama.',
    },
  ],
  result:
    'O site e a API têm testes, e o SonarCloud confere cada mudança. O app foi publicado nas duas nuvens e hoje está desligado, para não gerar custo. O código continua aberto, e a demonstração acima usa as telas reais.',
  screens: {
    home: 'A primeira tela, com o campo para colar um endereço longo.',
  },
} satisfies PageText;
