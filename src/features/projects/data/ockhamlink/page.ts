import type { PageFacts } from '../../model/page';

/** Facts of the page, the same in every language. */
export default {
  stack: ['React', 'TypeScript', 'Vite', 'NestJS', 'Redis', 'Sqids', 'Docker', 'AWS S3', 'Google Cloud Run'],
  gallery: [{ name: 'home', width: 2560, height: 1600 }],
  // Example addresses. The codes are the ones that the library gives to these numbers.
  cut: {
    long: 'https://www.loja-exemplo.com/produtos/escritorio/cadeiras/cadeira-ergonomica?cor=azul&tamanho=m&utm_source=newsletter&utm_medium=email&utm_campaign=volta-as-aulas&sessao=8f3a9c1e7b204d55',
    domain: 'ockham.link',
    counter: 1040,
    saved: [
      'https://github.com/valdemarvictorleitecarvalho/OckhamLink',
      'https://en.wikipedia.org/wiki/Uniform_Resource_Locator',
      'https://en.wikipedia.org/wiki/Occam%27s_razor',
    ],
    input: 'https://www.loja-exemplo.com/produtos/cadeira-ergonomica?cor=azul',
    unknown: 'zzzzzz',
    clouds: ['AWS S3', 'Cloud Run'],
  },
} satisfies PageFacts;
