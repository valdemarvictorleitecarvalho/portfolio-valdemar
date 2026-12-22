/** Everything the page about the site says in one language. */
export type AboutText = {
  title: string;
  lead: string;
  face: { heading: string; text: string; control: string /** With `{columns}`. */; value: string };
  parts: readonly { heading: string; text: string }[];
  numbers: {
    heading: string;
    /** With `{date}`. */
    text: string;
    names: {
      performance: string;
      accessibility: string;
      bestPractices: string;
      seo: string;
      script: string;
      tests: string;
    };
  };
  read: {
    heading: string;
    text: string;
    links: { code: string; spec: string; decisions: string; research: string };
  };
};
