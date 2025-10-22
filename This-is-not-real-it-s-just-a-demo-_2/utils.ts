/**
 * A simple utility for conditionally joining class names together.
 * @param classes A list of strings, which can include falsey values.
 * @returns A single string of space-separated class names.
 */
export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes.filter(Boolean).join(' ');
};