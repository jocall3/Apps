import {
  FlexibleInputType,
  FormFieldType,
} from "~/generated/dashboard/graphqlSchema";

function coerceValue(value: string, inputType: string | undefined) {
  switch (inputType) {
    case "integer":
      return Number(value);
    case "int_array":
      return value
        .toString()
        .split(",")
        .map((v) => Number(v.trim()));
    case "string_array":
      return value
        .toString()
        .split(",")
        .map((v) => v.trim());
    default:
      return value;
  }
}

export function toFlexibleInput(
  args?: Record<string, string>,
  params?: Array<FormFieldType>,
): Array<FlexibleInputType> {
  if (!args) {
    return [];
  }

  return Object.entries(args)
    .filter(([, value]) => value !== "")
    .map(([name, value]) => ({
      name,
      value: JSON.stringify(
        coerceValue(value, params?.find((p) => p.name === name)?.inputType),
      ),
    }));
}
