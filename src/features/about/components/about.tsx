import { locales } from '@/config/locales';
import { type Measured, site } from '@/config/site';
import { fill, useLocale } from '@/features/i18n';
import { Resolution } from '@/features/portrait';
import { Icon } from '@/shared/ui/icon';
import type { AboutText } from '../model/about-text';

type AboutProps = {
  text: AboutText;
  /** Results of the last measurement. Without one, the page does not talk about numbers. */
  measured?: Measured;
};

/** How the site was made, with a part of it to play with. */
export function About({ text, measured }: AboutProps) {
  const { locale, messages } = useLocale();
  const { lang } = locales[locale];
  const document = (path: string) => `${site.repository}/blob/main/docs/${path}`;
  const links = [
    { name: text.read.links.code, address: site.repository },
    { name: text.read.links.spec, address: document('specs/portfolio.md') },
    { name: text.read.links.decisions, address: `${site.repository}/tree/main/docs/adr` },
    { name: text.read.links.research, address: document('design/research.md') },
  ];
  const { names } = text.numbers;
  const numbers = measured && [
    [names.performance, measured.performance],
    [names.accessibility, measured.accessibility],
    [names.bestPractices, measured.bestPractices],
    [names.seo, measured.seo],
    [names.script, `${new Intl.NumberFormat(lang).format(measured.scriptKilobytes)} KB`],
    [names.tests, measured.tests],
  ];

  return (
    <article className="mx-auto max-w-page px-4 pt-32 pb-32 tablet:px-8 desktop:px-12">
      <h1 className="max-w-prose font-heading font-strong text-title">{text.title}</h1>
      <p className="mt-6 max-w-prose text-lead">{text.lead}</p>

      <section className="mt-24 grid items-center gap-12 desktop:grid-cols-2 desktop:gap-24">
        <div>
          <h2 className="font-heading font-strong text-heading">{text.face.heading}</h2>
          <p className="mt-4 max-w-prose">{text.face.text}</p>
        </div>
        <Resolution
          alt={messages.stage.portrait}
          label={text.face.control}
          valueText={(columns) => fill(text.face.value, { columns: `${columns}` })}
        />
      </section>

      <div className="mt-24 grid gap-12 desktop:grid-cols-3">
        {text.parts.map(({ heading, text: words }) => (
          <section key={heading}>
            <h2 className="font-heading font-strong text-heading">{heading}</h2>
            <p className="mt-4 max-w-prose">{words}</p>
          </section>
        ))}
      </div>

      {numbers && measured && (
        <section className="mt-24">
          <h2 className="font-heading font-strong text-heading">{text.numbers.heading}</h2>
          <p className="mt-4 max-w-prose">
            {fill(text.numbers.text, {
              date: new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(
                new Date(measured.date),
              ),
            })}
          </p>
          <dl className="mt-6 grid max-w-prose">
            {numbers.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-6 border-line border-t py-3">
                <dt>{name}</dt>
                <dd className="font-strong">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-24">
        <h2 className="font-heading font-strong text-heading">{text.read.heading}</h2>
        <p className="mt-4">{text.read.text}</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {links.map(({ name, address }) => (
            <li key={name}>
              <a className="link" href={address}>
                {name} <Icon name="arrowUpRight" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
