/** The path of the projects, with the long and short dashes of a centre line. The stage fills in the shape. */
export function OrbitPath({ half }: { half: 'back' | 'front' }) {
  return (
    <svg className="stage-orbit" data-orbit={half} aria-hidden="true">
      <path />
    </svg>
  );
}
