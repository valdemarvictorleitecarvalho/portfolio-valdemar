import type { ExperienceText } from '../model/experience-text';

/** Words of the experience section in English. */
export const en: ExperienceText = {
  heading: 'Experience',
  ems: 6.38,
  lead: 'Drawn to scale. Drag the red line through the months. What is still ahead of me has fewer letters.',
  month: 'Month',
  nothing: 'before all of this',
  names: {
    vtex: 'VTEX Lab',
    teaching: 'Teaching assistant',
    degree: 'Computer Science, UFCG',
    tiabete: 'TiaBete',
    ockhamlink: 'OckhamLink',
  },
  roles: [
    {
      track: 'vtex',
      place: 'VTEX Lab',
      title: 'Tech lead and full-stack software engineer, in the research partnership between VTEX and UFCG',
      period: 'March 2025 to today',
      points: [
        'Led a team of 4 engineers on the backend of VSentinel, with NestJS, hexagonal architecture and test-driven development. It has 98% test coverage.',
        'Built with the team the frontend of Data Portal, where 1,109 users in 250 groups find and govern the data of VTEX, and integrated its AI agent.',
        'Led the server-driven UI services, in NestJS and GraphQL. The interface changes without a new release of the client.',
        'Provisioned the AWS infrastructure as code with Pulumi and set up CI/CD. A deploy takes 2 minutes.',
        'Wrote 6 RFCs on system design, data modeling, API contracts and cloud costs. The cloud costs less than $60 a month.',
      ],
    },
    {
      track: 'teaching',
      place: 'Federal University of Campina Grande',
      title: 'Undergraduate teaching assistant',
      period: 'February 2024 to April 2025',
      points: [
        'Data structures: ran weekly labs and reviewed the Java assignments of 47 students.',
        'Object-oriented programming: mentored 106 students on design in Java.',
        'Accessibility and inclusion: one-on-one support for a student on the autism spectrum.',
      ],
    },
    {
      track: 'degree',
      place: 'Federal University of Campina Grande',
      title: 'B.S. in Computer Science, with a concentration in software engineering',
      period: 'July 2023 to December 2027',
      ahead: 'expected',
      points: [],
    },
  ],
};
