import { FieldProps } from "formik";
import React from "react";
import SelectGroup, {
  SelectGroupProps,
} from "../ui-components/SelectGroup/SelectGroup";

export type FormikSelectGroupFieldProps = SelectGroupProps<
  string | number | boolean
> &
  FieldProps;

export default function FormikSelectGroupField({
  field,
  form,
  meta,
  selectOptions,
  ...args
}: FormikSelectGroupFieldProps) {
  return (
    <SelectGroup
      {...args}
      selectOptions={selectOptions}
      onChange={(value) => {
        void form.setFieldValue(field.name, value);
      }}
      value={field.value as string}
    />
  );
}
