import { Fragment, type ReactNode } from 'react';
import { locales } from '@/config/locales';
import { type Measured, site } from '@/config/site';
import { fill, useLocale } from '@/features/i18n';
import { Mark } from '@/shared/ui/mark';
import type { AboutContent } from '../index.server';
import './about.css';
import { Exploded } from './exploded';

type AboutProps = {
  content: AboutContent;
  /** Results of the last measurement. Without one, the page does not talk about numbers. */
  measured?: Measured;
};

/** A sentence with something else in each of its gaps, such as `{code}`. */
const Sentence = ({ text, parts }: { text: string; parts: Record<string, ReactNode> }) =>
  // The pattern has one group, so every second piece is the name of a gap.
  text.split(/\{(\w+)\}/).map((piece, i) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the pieces of a sentence never change order
    <Fragment key={i}>{i % 2 ? parts[piece] : piece}</Fragment>
  ));

/** A number that was measured, underlined by the pen. */
const Checked = ({ children }: { children: ReactNode }) => (
  <span className="about-checked">
    {children}
    <Mark kind="line" />
  </span>
);

/** How the site was made: its first screen, taken apart, and then what the numbers and the agents have to do with it. */
export function About({ content: { text, drawings }, measured }: Readonly<AboutProps>) {
  const { lang } = locales[useLocale().locale];
  const documentUrl = (path: string) => `${site.repository}/blob/main/docs/${path}`;
  const { links } = text.read;
  const addresses = {
    code: site.repository,
    spec: documentUrl('specs/portfolio.md'),
    decisions: `${site.repository}/tree/main/docs/adr`,
    research: documentUrl('design/research.md'),
  };
  const number = new Intl.NumberFormat(lang);
  const scores = measured && [
    measured.performance,
    measured.accessibility,
    measured.bestPractices,
    measured.seo,
  ];
  const lowest = `${Math.min(...(scores ?? []))}`;

  return (
    <article className="about">
      <Exploded key={lang} text={text} drawings={drawings} />
      {measured && scores && (
        <section className="about-numbers">
          <p>
            <Sentence
              text={text.numbers.sentence}
              parts={{
                script: <Checked>{number.format(measured.scriptKilobytes)}</Checked>,
                tests: <Checked>{number.format(measured.tests)}</Checked>,
                score: (
                  <Checked>
                    {new Set(scores).size === 1 ? lowest : fill(text.numbers.atLeast, { score: lowest })}
                  </Checked>
                ),
              }}
            />
          </p>
          <p className="mt-6 text-muted">
            {fill(text.numbers.measured, {
              date: new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(
                new Date(measured.date),
              ),
            })}
          </p>
        </section>
      )}
      <section className="about-agents">
        <h2 className="font-heading font-strong text-heading">{text.agents.heading}</h2>
        <p className="mt-6 text-lead">{text.agents.text}</p>
        <p className="mt-12 text-lead">
          <Sentence
            text={text.read.sentence}
            parts={Object.fromEntries(
              (Object.keys(addresses) as (keyof typeof addresses)[]).map((name) => [
                name,
                <a key={name} className="about-link" href={addresses[name]}>
                  {links[name]}
                </a>,
              ]),
            )}
          />
        </p>
      </section>
    </article>
  );
}
