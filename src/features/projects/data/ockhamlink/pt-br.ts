import type { ProjectText } from '../../model/project';

export default {
  summary:
    'Um encurtador de URLs em duas nuvens: o site na AWS S3, a API no Google Cloud Run. O deploy da API sai do GitHub sem nenhuma chave guardada.',
  screenAlt:
    'Página inicial do OckhamLink, com um campo para encurtar um endereço e um painel para descobrir o destino de um link curto.',
} satisfies ProjectText;
