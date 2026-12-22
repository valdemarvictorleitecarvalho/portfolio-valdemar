/** Edge of the lens, with the centre marks that a circle has in a technical drawing. */
export function Lens() {
  return (
    <svg className="stage-lens" viewBox="-60 -60 120 120" aria-hidden="true">
      <circle r="50" />
      <path d="M46 0H56M-46 0H-56M0 46V56M0 -46V-56" />
    </svg>
  );
}
