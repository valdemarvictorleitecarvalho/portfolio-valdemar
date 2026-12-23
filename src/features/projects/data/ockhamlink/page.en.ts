import type { PageText } from '../../model/page';

export default {
  role: 'Full-stack engineer and product designer',
  period: 'April and May 2026',
  problem:
    'A long address does not fit on a poster, and a short link hides where it leads. OckhamLink solves both sides: it cuts the address and, before anyone clicks, shows what was in it. The name comes from Ockham’s razor, which takes away from an explanation everything it does not need.',
  how: 'The site is a React app, published as files on AWS. The API is written in NestJS and runs in a container on Google Cloud. Redis keeps the links, and the counter that names them.',
  nodes: { site: 'Site', api: 'API', redis: 'Redis', github: 'GitHub', qr: 'QR code' },
  scenarios: {
    shorten: {
      name: 'Shortening an address',
      steps: [
        'The site sends the address. The API only takes a complete one, with http or https.',
        'The API asks whether someone already shortened this address.',
        'Nobody did. Redis adds one to the counter and gives back the number.',
        'The number becomes a code of six characters, and the link is saved in both directions.',
        'The code goes back to the site, which builds the short link.',
        'The browser asks an external service for the QR code of the link.',
      ],
    },
    unknown: {
      name: 'A code that does not exist',
      steps: [
        'Someone opens a short link, and the site sends only its code.',
        'The API looks for the address of that code.',
        'Nothing is saved with it.',
        'The site says that the link does not exist, without trying again.',
      ],
    },
    deploy: {
      name: 'Publishing a change',
      steps: [
        'If the change is in the API, GitHub proves who it is with a short-lived token and publishes a new container.',
        'If it is in the site, the new files go to S3. Each part ships on its own.',
      ],
    },
  },
  decisions: [
    {
      title: 'A counter instead of a draw',
      text: 'A random code can repeat, so someone would have to check before saving it. Here Redis adds one to a counter, in a single operation, and Sqids turns the number into a short code. Two requests at the same time never get the same one.',
      cost: 'The codes follow an order, so a short link is no place for a secret.',
    },
    {
      title: 'The link saved in both directions',
      text: 'Each link is saved from the code to the address and from the address to the code. Opening a link is a single read, and whoever shortens the same address gets the code that already existed.',
      cost: 'Twice the space, and two separate writes. If one fails, the same address can get a second code.',
    },
    {
      title: 'Each part on the cloud that suits it',
      text: 'The site is only files, so it lives on S3. The API has to run code, so it is a container on Cloud Run, which starts when someone calls.',
      cost: 'Two clouds to set up and watch, and the API has to know which address the site calls from.',
    },
  ],
  result:
    'The site and the API have tests, and SonarCloud checks every change. The app was published on both clouds and is now turned off, so it costs nothing. The code is still open, and the demonstration above uses the real screens.',
  screens: {
    home: 'The first screen, with the field for a long address.',
  },
} satisfies PageText;
