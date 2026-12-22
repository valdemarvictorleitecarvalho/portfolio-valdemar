/** Fills the `{name}` gaps of a message. */
export const fill = (message: string, values: Record<string, string>) =>
  message.replace(/\{(\w+)\}/g, (gap, name) => values[name] ?? gap);
