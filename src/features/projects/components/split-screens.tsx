import type { Cut } from '../model/page';
import type { ProjectScreen } from '../model/project';
import './cut.css';

type SplitScreensProps = {
  left: ProjectScreen;
  right: ProjectScreen;
  words: Cut['words'];
};

/** Two screens of the app in one frame, with the blade between them. The reader moves it. */
export function SplitScreens({ left, right, words }: Readonly<SplitScreensProps>) {
  return (
    <figure className="split">
      <div className="split-frame">
        {[left, right].map(({ name, src, srcSet, alt, width, height }) => (
          <img
            key={name}
            src={src}
            srcSet={srcSet}
            sizes="(width >= 1024px) 1000px, 100vw"
            alt={alt}
            width={width}
            height={height}
            loading="lazy"
          />
        ))}
        <span className="split-blade" aria-hidden="true" />
        <input
          type="range"
          className="split-range"
          min={0}
          max={100}
          defaultValue={50}
          aria-label={words.wipe}
          onChange={(event) =>
            event.target.parentElement?.style.setProperty('--at', `${event.target.value}%`)
          }
        />
      </div>
      <figcaption>
        <span>{words.sides[0]}</span>
        <span>{words.sides[1]}</span>
      </figcaption>
    </figure>
  );
}
