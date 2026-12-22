/** What a page knows about the build that made it. */
export type BuildInfo = {
  /** Short form of the commit, as git shows it. */
  commit: string;
  /** Page of the commit in the public repository. */
  address: string;
  /** Date of the build, already written in the language of the page. */
  date: string;
};
