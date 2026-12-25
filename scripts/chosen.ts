/**
 * The names that a generator has to build: every one, or only the one asked for on the command line. A name
 * that does not exist stops the script, which would otherwise end well and build nothing.
 */
export function chosen(all: readonly string[], only: string | undefined, what: string): string[] {
  if (only === undefined) return [...all];
  if (!all.includes(only)) throw new Error(`There is no ${what} "${only}". There is: ${all.join(', ')}`);
  return [only];
}
