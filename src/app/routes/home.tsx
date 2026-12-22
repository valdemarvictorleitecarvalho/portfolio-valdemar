import { owner } from '@/config/site';
import { useLocale } from '@/features/i18n';

const profiles = [
  { label: 'GitHub', href: owner.github },
  { label: 'LinkedIn', href: owner.linkedin },
];

/** Plain first version of the home. The stage grows around this content in later slices. */
export default function Home() {
  const { home } = useLocale().messages;

  return (
    <main className="mx-auto flex min-h-svh max-w-page flex-col justify-between gap-12 p-4 pt-24 tablet:p-8 tablet:pt-24 desktop:p-12 desktop:pt-24">
      <title>{home.title}</title>
      <meta name="description" content={home.description} />
      <h1 className="font-name font-name text-name">{owner.name}</h1>
      <div className="max-w-lede">
        <p className="text-lead">
          <strong className="font-strong">{home.role}</strong> {home.lede}
        </p>
        <ul className="mt-6 flex gap-6 font-medium">
          {profiles.map(({ label, href }) => (
            <li key={label}>
              <a className="inline-block border-ink border-b-2 py-2 hover:border-redline" href={href}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
