import { useEffect, useState } from 'react';
import { Link } from 'react-router';

type SectionNavProps = { label: string; sections: readonly { id: string; name: string }[] };

/** The parts of a long page, with a red mark on the one being read. */
export function SectionNav({ label, sections }: Readonly<SectionNavProps>) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const visible = new Set<string>();
    // A band near the top of the window: a part is being read when it crosses it.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) visible.add(target.id);
          else visible.delete(target.id);
        }
        const reading = sections.findLast(({ id }) => visible.has(id));
        if (reading) setCurrent(reading.id);
      },
      { rootMargin: '-20% 0px -65%' },
    );
    for (const { id } of sections) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label={label} className="section-nav">
      <ul>
        {sections.map(({ id, name }) => (
          <li key={id}>
            <Link to={`#${id}`} aria-current={id === current ? 'true' : undefined}>
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
