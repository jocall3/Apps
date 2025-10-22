export const stringify = (errors: string[]): string =>
  errors?.map((e, i) => `Error ${i + 1} of ${errors?.length}: ${e}`).join("\n");
