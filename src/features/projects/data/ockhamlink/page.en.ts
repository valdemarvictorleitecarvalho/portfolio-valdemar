import type { PageText } from '../../model/page';

/** Words of the page in English. */
export default {
  role: 'Full-stack engineer and product designer',
  period: 'April and May 2026',
  problem:
    'A long address does not fit on a poster, and a short link hides where it leads. OckhamLink solves both sides: it cuts the address and, before anyone clicks, shows what was in it. The name comes from Ockham’s razor, which takes away from an explanation everything it does not need.',
  how: 'The site is a React app, published as files on AWS. The API is written in NestJS and runs in a container on Google Cloud. Redis keeps the links, and the counter that names them.',
  cut: {
    excess: {
      problem: 'https://example.com/articles/2026/the-',
      how: 'https://example.com/docs/?ref=',
      decisions: 'https://example.com/wiki/maybe/the-',
      result: 'https://example.com/releases/?the=',
      screens: 'https://example.com/assets/img/',
    },
    blade: 'Run the razor',
    long: 'The long address',
    reveal: 'See where it leads',
    hide: 'Hide it again',
    address: 'A long address',
    shorten: 'Cut',
    both: 'Two at the same time',
    missing: 'Open a code that does not exist',
    counter: 'The counter is at {count}.',
    memory: 'What Redis keeps',
    open: 'Press a line to open the link.',
    note: 'The same logic as the API and the same library, Sqids, with the memory of this page in the place of Redis.',
    refused: 'The API only takes a complete address, such as one that starts with https.',
    asked: 'Has anyone shortened this address?',
    existed: 'It was already there. The counter does not move.',
    counted: 'No one. Redis adds one and gives the number back.',
    named: 'The number becomes a code of six characters.',
    stored: 'The link is saved in both directions.',
    together: 'Two requests arrive together. Redis answers one at a time.',
    separate: 'Each one came out with its own number and its own code.',
    requested: 'Someone opens the short link, and the site sends only the code.',
    found: 'That is where the link leads.',
    lost: 'Nothing is saved with this code. The site says that the link does not exist.',
    clouds: [
      'If the change is in the site, the new files go to S3.',
      'If it is in the API, GitHub proves who it is with a short-lived token, and publishes a new container.',
    ],
    wipe: 'How much of each screen shows',
    sides: ['Shortening, on one side.', 'Checking before opening, on the other.'],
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
