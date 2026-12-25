import type { ProjectText } from '../../model/project';

/** Words of the card in English. */
export default {
  summary:
    'A diabetes management app, a semi-finalist among 447 projects in Campus Mobile, tested with 143 users. I led the team and designed the product.',
  screens: {
    home: 'A glucose reading on target, buttons to log a meal or insulin, and recipes that match the pantry.',
    recipe: 'A recipe with its carbs, protein, fat, fiber and calories.',
    chat: 'The assistant answering whether a banana is fine before training.',
    community: 'The community, with posts from people living with diabetes.',
  },
} satisfies ProjectText;
