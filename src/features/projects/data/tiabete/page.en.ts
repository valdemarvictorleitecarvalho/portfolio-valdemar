import type { PageText } from '../../model/page';

/** Words of the page in English. */
export default {
  curve: {
    day: {
      apart: 'Three loose notes',
      joined: 'On the same day',
      hours: 'Go through the day',
      loose: 'At {time}, glucose was {value} mg/dL. The meal and the dose are written somewhere else.',
      after:
        'At {time}, glucose was {value} mg/dL, after {carbs} g of carbohydrate {meal} and {units} units of insulin.',
      before: 'At {time}, glucose was {value} mg/dL, before the first meal.',
      note: 'An invented day. The dashed lines are the goals that the app uses when a person sets none: 70 and 180 mg/dL.',
      unit: 'U',
      meals: {
        breakfast: { mark: '{carbs} g at breakfast', name: 'at breakfast' },
        lunch: { mark: '{carbs} g at lunch', name: 'at lunch' },
        dinner: { mark: '{carbs} g at dinner', name: 'at dinner' },
      },
    },
    meter: {
      about: 'The home compares the reading with the goals of each person. Change the reading or the goals.',
      reading: 'The reading',
      min: 'Lowest goal: {value}',
      max: 'Highest goal: {value}',
      low: 'Low',
      inside: 'Within the goal',
      high: 'High',
    },
    toys: {
      one: 'One for the day',
      byMeal: 'By meal',
      covers: '1 unit of insulin covers:',
      grams: 'g of carbohydrate',
      allDay: 'All day',
      mealNames: ['Breakfast', 'Lunch', 'Dinner', 'Supper'],
      later: 'Open the app {minutes} min later',
      off: 'Turn the sensor off',
      on: 'Turn the sensor on',
      saved: 'Saved on the phone',
      sensor: 'Sensor',
      written: 'Written by hand',
      pantry: 'What is in the pantry',
      bank: 'In the database',
      phone: 'On the phone',
      count: '{has} of {of} ingredients',
      nothing: 'Nothing yet.',
      note: 'Invented recipes. As in the app, a recipe goes to the phone with any of its ingredients, the most complete first.',
      ingredients: {
        egg: 'egg',
        bread: 'wholemeal bread',
        chicken: 'chicken',
        carrot: 'carrot',
        chickpea: 'chickpea',
        avocado: 'avocado',
        salmon: 'salmon',
      },
      recipes: {
        toast: 'Wholemeal toast with egg',
        bowl: 'Chicken bowl with vegetables',
        salad: 'Garden salad',
        salmon: 'Salmon with vegetables',
      },
    },
    ruler: {
      label: 'One stroke for each of the {projects} projects. The {chosen} semi-finalists rise.',
      projects: 'projects',
      chosen: 'chosen',
    },
  },
  role: 'Tech lead, full-stack engineer and product designer',
  period: 'January and February 2026',
  problem:
    'Someone with diabetes has to follow their glucose, count the carbs of each meal and write down each dose of insulin. TiaBete puts this in one app, with recipes for what is already in the pantry and a community to talk to.',
  how: 'It is a web app in React that also goes to Android and iOS with Capacitor. Supabase takes care of the login and the data. Two things run outside the phone: reading the sensor and answering questions.',
  nodes: {
    app: 'App',
    reader: 'Reader',
    sensor: 'Sensor',
    database: 'Supabase',
    assistant: 'Assistant',
  },
  scenarios: {
    reading: {
      name: 'The sensor answers',
      steps: [
        'The home opens with the last reading, and asks for a new one.',
        'A function on the server signs in to the service of the sensor, in the region of the account.',
        'The readings come back, and the function keeps only the newest.',
        'The app compares it with the goals of the person: low, high or on target.',
        'The database compares the recipes with the pantry and sends the ones that match.',
      ],
    },
    silence: {
      name: 'The sensor does not answer',
      steps: [
        'The app asks for a new reading.',
        'The service of the sensor does not answer.',
        'The app looks for the last reading that the person wrote by hand.',
        'The home shows that one, instead of an error.',
      ],
    },
    question: {
      name: 'A question to the assistant',
      steps: [
        'The question goes to a separate service, which searches diabetes guidelines for passages about it.',
        'The answer uses simple words and shows the documents it used. The assistant is told not to diagnose, to refuse requests for insulin doses and not to ask for personal data.',
      ],
    },
  },
  decisions: [
    {
      title: 'The ratio comes from the doctor',
      text: 'How many grams of carbs one unit of insulin covers is a medical decision. The app asks for the number that the doctor gave, one for each meal if needed, and never suggests one.',
      cost: 'One more question before the first use.',
    },
    {
      title: 'An older reading instead of an error',
      text: 'The home always tries to show something: first the last reading saved on the phone, then whichever was measured last, by the sensor or by hand.',
      cost: 'The number can be up to five minutes old, because the sensor is not asked again before that.',
    },
    {
      title: 'The pantry is compared in the database',
      text: 'The match between recipes and pantry is a function of the database. The phone only downloads the recipes that it is going to show.',
      cost: 'A rule of the product lives in SQL, far from the rest of the code.',
    },
  ],
  result:
    'It was a semi-finalist in Campus Mobile, a program of Claro and the University of São Paulo: one of 102 projects chosen among 447. It was also tested with 143 users.',
  credit: 'joaobrnd worked mainly on the assistant.',
  screens: {
    meal: 'Registering a meal, with a search and a list of foods to add.',
    records: 'The record of one day, with the average glucose, its variation and a chart.',
    places: 'Pharmacies, clinics and nutritionists, some of them with a discount.',
  },
} satisfies PageText;
