import type { ProjectText } from '../../model/project';

/** Words of the card in English. */
export default {
  summary:
    'A URL shortener on two clouds: the site on AWS S3, the API on Google Cloud Run, with keyless deploys through GitHub Actions.',
  screens: {
    short: 'A long address turned into a short link, with its QR code.',
    resolve: 'The panel that shows where a short link leads before opening it.',
  },
} satisfies ProjectText;
