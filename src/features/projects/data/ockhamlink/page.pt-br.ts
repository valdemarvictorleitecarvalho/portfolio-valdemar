import type { PageText } from '../../model/page';

export default {
  role: 'Engenheiro full-stack e designer do produto',
  period: 'abril e maio de 2026',
  problem:
    'Um endereço longo não cabe em um cartaz, e um link curto esconde para onde leva. O OckhamLink resolve os dois lados: corta o endereço e, antes de alguém clicar, mostra o que havia nele. O nome vem da navalha de Ockham, que tira de uma explicação tudo o que sobra.',
  how: 'O site é um app em React, publicado como arquivos na AWS. A API é em NestJS e roda em um contêiner no Google Cloud. O Redis guarda os links e o contador que dá nome a eles.',
  nodes: { site: 'Site', api: 'API', redis: 'Redis', github: 'GitHub', qr: 'QR code' },
  scenarios: {
    shorten: {
      name: 'Encurtar um endereço',
      steps: [
        'O site manda o endereço. A API só aceita um completo, com http ou https.',
        'A API pergunta se alguém já encurtou esse endereço.',
        'Ninguém. O Redis soma um ao contador e devolve o número.',
        'O número vira um código de seis caracteres, e o link é gravado nos dois sentidos.',
        'O código volta para o site, que monta o link curto.',
        'O navegador pede o QR code do link a um serviço externo.',
      ],
    },
    unknown: {
      name: 'Um código que não existe',
      steps: [
        'Alguém abre um link curto, e o site manda só o código.',
        'A API procura o endereço desse código.',
        'Não há nada guardado com ele.',
        'O site avisa que o link não existe, sem tentar de novo.',
      ],
    },
    deploy: {
      name: 'Publicar uma mudança',
      steps: [
        'Se a mudança é na API, o GitHub prova quem é com um token que dura pouco, e publica um contêiner novo.',
        'Se é no site, os arquivos novos vão para o S3. Cada parte sai sozinha.',
      ],
    },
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
