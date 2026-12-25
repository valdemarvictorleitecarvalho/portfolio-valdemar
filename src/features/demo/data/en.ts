import type { DemoTexts } from '../model/demo-text';

/** Words of the demonstrations in English. */
export const en: DemoTexts = {
  controls: {
    label: 'Demonstration of {title}',
    pause: 'Pause',
    play: 'Continue',
    again: 'Watch again',
    take: 'Use it myself',
    watch: 'Back to watching',
    use: 'Click to use it',
    time: 'Moment of the demonstration',
  },
  projects: {
    vsentinel: {
      steps: { choose: 'Choose', run: 'Run', read: 'Read', check: 'Check', compare: 'Compare' },
      presses: {
        newTest: 'Open a new test',
        repository: 'Choose the repository',
        first: 'Mark the first one',
        second: 'Mark the second one',
        third: 'Mark the third one',
        run: 'Run the test',
        logic: 'Mark: logic error',
        resource: 'Mark: resource',
        compare: 'Open the comparison',
      },
      notes: {
        test: 'Everything starts with a test.',
        repository: 'A repository with defects we already know.',
        tools: 'The tools that will review the same change.',
        wait: 'The backend opens a pull request for each one, and waits.',
        saved: 'The answer arrives and is saved, with the time it took.',
        person: 'A person checks: what did it really find?',
        metrics: 'The marks of every test become the metrics.',
      },
    },
    ockhamlink: {
      steps: { paste: 'Paste', cut: 'Cut', link: 'Link', check: 'Check' },
      presses: {
        again: 'Start another link',
        field: 'Paste the address',
        shorten: 'Cut the address',
        turn: 'Go to the other side',
        code: 'Paste the short link',
        reveal: 'Show the destination',
        return: 'Go back',
      },
      notes: {
        short: 'This link is short. The address it keeps is not.',
        long: 'Paste the whole address, with everything in it.',
        count: 'Redis adds one to the counter, and the number becomes the code.',
        left: 'What is left: six characters and a QR code.',
        hidden: 'On the other side, a short link hides where it leads.',
        reveal: 'The whole address appears, before the click.',
      },
    },
    'data-portal': {
      steps: { search: 'Search', open: 'Open', request: 'Request', ask: 'Ask' },
      presses: {
        tables: 'Open the tables',
        search: 'Search for sales',
        row: 'Open the first one',
        request: 'Request access',
        groups: 'See the groups',
        back: 'Go back home',
      },
      notes: {
        start: 'A simple question: where are the sales?',
        search: 'The search looks at the name of the table and of who takes care of it.',
        table: 'Each table explains what it keeps, column by column.',
        group: 'Before the exception, the portal suggests a group.',
        agent: 'The agent answers with the groups that fit the person.',
      },
    },
    tiabete: {
      steps: { glucose: 'Glucose', meal: 'Meal', day: 'Day', question: 'Question' },
      presses: {
        meal: 'Register lunch',
        rice: 'Add the rice',
        chicken: 'Add the chicken',
        portion: 'One more portion',
        register: 'Register the meal',
        assistant: 'Open the assistant',
        send: 'Send the question',
      },
      notes: {
        reading: 'The last reading of the sensor: on target.',
        foods: 'Lunch. Each food comes with its own numbers.',
        total: 'The total is done right away.',
        day: 'The meal goes into the line of the day.',
        answer: 'The assistant explains, without a diagnosis.',
      },
    },
  },
};
