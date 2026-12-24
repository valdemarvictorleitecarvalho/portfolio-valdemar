/** The second line of the team: it leaves the line of the steps with a curve, runs beside it and comes back. */
export function Branch() {
  const curve = 'M1.5 0C1.5 26 25.5 22 25.5 48';
  // Twice: once as what is still to be read, and once in red, as far as the pen went.
  return ['branch', 'branch branch-ink'].map((className) => (
    <span key={className} className={className} aria-hidden="true">
      <svg viewBox="0 0 27 48" preserveAspectRatio="none" aria-hidden="true">
        <path d={curve} />
      </svg>
      <i />
      <svg viewBox="0 0 27 48" preserveAspectRatio="none" aria-hidden="true">
        <path d={curve} />
      </svg>
    </span>
  ));
}
