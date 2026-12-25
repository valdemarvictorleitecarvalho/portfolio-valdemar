import type { ProjectText } from '../../model/project';

/** Words of the card in Portuguese. */
export default {
  summary:
    'Um encurtador de URLs em duas nuvens: o site na AWS S3, a API no Google Cloud Run, com deploy sem chaves pelo GitHub Actions.',
  screens: {
    short: 'Um endereço longo transformado em link curto, com o QR code.',
    resolve: 'O painel que mostra para onde um link curto leva antes de abrir.',
  },
} satisfies ProjectText;
