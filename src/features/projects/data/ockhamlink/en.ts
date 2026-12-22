import type { ProjectText } from '../../model/project';

export default {
  summary:
    'A URL shortener on two clouds: the site on AWS S3, the API on Google Cloud Run. The API deploys from GitHub without a stored key.',
  screenAlt: 'OckhamLink home, with a field to shorten a long address and a panel to resolve a short one.',
} satisfies ProjectText;
