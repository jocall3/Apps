import { FieldProps } from "formik";
import { get } from "lodash";
import React from "react";
import Checkbox, { CheckboxProps } from "../ui-components/Checkbox/Checkbox";

export type FormikCheckboxFieldProps = CheckboxProps &
  FieldProps & { inverted: boolean };

const withValue = (arr: string[], value: string) =>
  arr.includes(value) ? arr : arr.concat(value);
const withoutValue = (arr: string[], value: string) =>
  arr.filter((item) => item !== value);
const checkboxValue = (arr: string[], value: string, checked: boolean) =>
  checked ? withValue(arr, value) : withoutValue(arr, value);

export default function FormikCheckboxField({
  field,
  form,
  meta,
  onChange = () => {},
  inverted = false,
  ...args
}: FormikCheckboxFieldProps) {
  const onChanged = (
    checked: boolean,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    // When `inverted` is true, the checked value is inverted. The actual UI behavior does not change.
    // When the checkbox is checked, the item is removed from the list. When unchecked, the item is added to the list.
    const checkedValue = inverted ? !checked : checked;
    const previous = (get(form.values, field.name) as string[]) || [];
    const next = checkboxValue(previous, field.value as string, checkedValue);
    void form.setFieldValue(field.name, next);
    onChange(checkedValue, e);
  };
  const fieldCheckValue = field?.checked || false;
  return (
    <Checkbox
      {...args}
      name={field.name}
      checked={inverted ? !fieldCheckValue : fieldCheckValue}
      onChange={onChanged}
    />
  );
}
