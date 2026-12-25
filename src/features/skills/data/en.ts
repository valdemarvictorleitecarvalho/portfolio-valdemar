import type { SkillsText } from '../model/skills-text';

/** Words of the skills map in English. */
export const en: SkillsText = {
  heading: 'Skills map',
  ems: 5.62,
  lead: 'Each line is something I built and each stop is a tool it uses. Choose a line to follow it.',
  choose: 'Line',
  lines: {
    vsentinel: {
      name: 'VSentinel',
      about: 'The backend and the infrastructure of an AI code review platform.',
    },
    ockhamlink: { name: 'OckhamLink', about: 'A URL shortener, from the screen to two clouds.' },
    dataPortal: { name: 'Data Portal', about: 'The frontend of the data portal of VTEX, with its AI agent.' },
    tiabete: { name: 'TiaBete', about: 'A diabetes app for the web, Android and iOS.' },
    onlineStore: {
      name: 'Online store',
      about:
        'Course work, built with four classmates: the API of an online store, in three services on Kubernetes.',
    },
    sdui: {
      name: 'Server-driven UI',
      about: 'Services at VTEX that change the interface without a new release.',
    },
  },
  project: 'See the project',
  also: 'also in {lines}',
  more: 'Off the map, I have also worked with Java, Python, SQL, Spring Boot, MySQL and MongoDB.',
};
