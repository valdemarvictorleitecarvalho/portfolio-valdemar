import { useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { enabledLocales, homeAddress, locales } from '@/config/locales';
import { ABOUT_PAGE, workPage } from '@/config/paths';
import { owner } from '@/config/site';
import { useEmail } from '@/features/contact';
import { chooseLocale, localizedPath, useLocale } from '@/features/i18n';
import { type Command, PaletteButton } from '@/features/palette';
import { chooseTheme, currentTheme } from '@/features/theme';

/** What the palette needs to know about a project. */
export type ProjectEntry = { slug: string; title: string; hasPage: boolean };

/** The palette with everything this site can do. It lives here because it knows every feature. */
export function SitePalette({
  projects,
  commit,
}: Readonly<{ projects: readonly ProjectEntry[]; commit: string }>) {
  const { locale, messages } = useLocale();
  const { palette: text, header, contact, footer } = messages;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const email = useEmail();
  const home = homeAddress(locale);

  const commands = useMemo((): Command[] => {
    const goTo = (id: string, label: string, address: string, group = text.goTo): Command => ({
      id,
      label,
      group,
      run: () => void navigate(address),
    });
    const open = (id: string, label: string, address: string): Command => ({
      id,
      label,
      group: text.open,
      run: () => {
        window.open(address, '_blank', 'noopener');
      },
    });
    return [
      goTo('work', header.work, `${home}#work`),
      goTo('practice', text.practice, `${home}#practice`),
      goTo('experience', text.experience, `${home}#experience`),
      goTo('field', text.field, `${home}#field`),
      goTo('skills', text.skills, `${home}#skills`),
      goTo('contact', header.contact, `${home}#contact`),
      ...projects.map(({ slug, title, hasPage }) =>
        goTo(slug, title, hasPage ? `${home}${workPage(slug)}` : `${home}#${slug}`, text.project),
      ),
      goTo('about', footer.about, `${home}${ABOUT_PAGE}`),
      {
        id: 'theme',
        label: text.theme,
        group: text.do,
        keywords: 'dark light escuro claro oscuro',
        run: () => chooseTheme(currentTheme() === 'dark' ? 'light' : 'dark'),
      },
      {
        id: 'email',
        label: contact.copy,
        group: text.do,
        keywords: 'email',
        // Without a clipboard the address is the answer, and the palette stays for it to be copied by hand.
        run: async () => {
          try {
            await navigator.clipboard.writeText(email ?? '');
          } catch {
            return { say: email ?? '', stay: true };
          }
          return contact.copied;
        },
      },
      ...enabledLocales
        .filter((other) => other !== locale)
        .map((other) => {
          const command = goTo(other, locales[other].name, localizedPath(pathname, other), header.language);
          return {
            ...command,
            run: () => {
              chooseLocale(other);
              return command.run();
            },
          };
        }),
      open('github', 'GitHub', owner.github),
      open('linkedin', 'LinkedIn', owner.linkedin),
    ];
  }, [text, header, contact, footer, navigate, home, projects, email, locale, pathname]);

  return <PaletteButton commands={commands} commit={commit} onAutofix={() => navigate(`${home}#contact`)} />;
}
