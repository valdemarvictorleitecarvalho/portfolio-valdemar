/**
 * The map, laid out by hand on a grid. A station has a column, in pixels of a drawing 1104 wide, and each line passes
 * through it on its own lane, counted from the top. Every stop was checked in the code or in the resume.
 */
export const stations = {
  typescript: { name: 'TypeScript', x: 12, label: 'above' },
  react: { name: 'React', x: 176, label: 'above' },
  tanstack: { name: 'TanStack Query', x: 286, label: 'above' },
  vite: { name: 'Vite', x: 286, label: 'above' },
  aiSdk: { name: 'Vercel AI SDK', x: 416, label: 'above' },
  supabase: { name: 'Supabase', x: 416, label: 'below' },
  oidc: { name: 'OIDC', x: 526, label: 'above' },
  capacitor: { name: 'Capacitor', x: 526, label: 'below' },
  nestjs: { name: 'NestJS', x: 392, label: 'below' },
  bullmq: { name: 'BullMQ', x: 478, label: 'below' },
  graphql: { name: 'GraphQL', x: 490, label: 'below' },
  redis: { name: 'Redis', x: 560, label: 'above' },
  prisma: { name: 'Prisma', x: 636, label: 'below' },
  postgresql: { name: 'PostgreSQL', x: 718, label: 'below' },
  docker: { name: 'Docker', x: 778, label: 'above' },
  actions: { name: 'GitHub Actions', x: 882, label: 'above' },
  pulumi: { name: 'Pulumi', x: 948, label: 'below' },
  terraform: { name: 'Terraform', x: 952, label: 'below' },
  aws: { name: 'AWS', x: 1016, label: 'above' },
  kubernetes: { name: 'Kubernetes', x: 1016, label: 'above' },
  googleCloud: { name: 'Google Cloud', x: 1080, label: 'below' },
} as const;

/** Identifier of a station. */
export type StationId = keyof typeof stations;

/** Stop of a line: the station, and the lane where the line passes through it. */
export type Stop = readonly [StationId, number];

/** The lines, one per project. The dashes are the line types of technical drawing, so no colours are needed. */
export const lines = [
  {
    id: 'vsentinel',
    project: 'vsentinel',
    dashes: undefined,
    stops: [
      ['typescript', 4],
      ['nestjs', 4],
      ['bullmq', 4],
      ['redis', 4],
      ['prisma', 4],
      ['postgresql', 4],
      ['docker', 4],
      ['actions', 4],
      ['pulumi', 4],
      ['aws', 4],
    ],
  },
  {
    id: 'ockhamlink',
    project: 'ockhamlink',
    dashes: '16 5',
    stops: [
      ['typescript', 2],
      ['react', 2],
      ['vite', 2],
      ['nestjs', 3],
      ['redis', 3],
      ['docker', 3],
      ['actions', 3],
      ['aws', 3],
      ['googleCloud', 6],
    ],
  },
  {
    id: 'dataPortal',
    project: 'data-portal',
    dashes: '26 5 5 5',
    stops: [
      ['typescript', 0],
      ['react', 0],
      ['tanstack', 0],
      ['aiSdk', 0],
      ['oidc', 0],
    ],
  },
  {
    id: 'tiabete',
    project: 'tiabete',
    dashes: '3 4',
    stops: [
      ['typescript', 1],
      ['react', 1],
      ['vite', 1],
      ['supabase', 1],
      ['capacitor', 1],
    ],
  },
  {
    id: 'onlineStore',
    project: undefined,
    dashes: '26 5 5 5 5 5',
    stops: [
      ['typescript', 5],
      ['nestjs', 5],
      ['prisma', 5],
      ['postgresql', 5],
      ['docker', 5],
      ['actions', 5],
      ['terraform', 6],
      ['kubernetes', 6],
      ['googleCloud', 6],
    ],
  },
  {
    id: 'sdui',
    project: undefined,
    dashes: '8 4',
    stops: [
      ['typescript', 6],
      ['nestjs', 6],
      ['graphql', 6],
    ],
  },
] as const satisfies readonly {
  id: string;
  /** Project on this page, when it has one. */
  project: string | undefined;
  /** Pattern of the line, as in `stroke-dasharray`. */
  dashes: string | undefined;
  stops: readonly Stop[];
}[];

/** Identifier of a line. */
export type LineId = (typeof lines)[number]['id'];
