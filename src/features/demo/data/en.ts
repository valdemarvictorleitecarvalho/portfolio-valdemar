import type { DemoTexts } from '../model/demo-text';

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
