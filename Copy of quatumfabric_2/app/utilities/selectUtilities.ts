import { startCase } from "lodash";

export function makeOptionsFromEnum(input: {
  [id: number]: string;
}): { value: string; label: string }[] {
  return Object.entries(input).map(([key, value]: [string, string]) => ({
    value,
    label: startCase(key),
  }));
}
