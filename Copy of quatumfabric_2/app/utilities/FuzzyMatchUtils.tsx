function isFuzzyMatch(field: string): boolean | undefined {
  return field?.startsWith('"') && field?.endsWith('"');
}

export function extractExactMatchString(
  field: string | number | undefined,
): string | undefined {
  if (field === undefined) {
    return undefined;
  }

  const stringField = field?.toString();
  return !isFuzzyMatch(stringField) ? stringField : undefined;
}

export function extractFuzzyMatchString(
  field: string | number | undefined,
): string | undefined {
  if (field === undefined) {
    return undefined;
  }

  const stringField = field?.toString();
  return isFuzzyMatch(stringField) ? stringField.slice(1, -1) : undefined;
}
