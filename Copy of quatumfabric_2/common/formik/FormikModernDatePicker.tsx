import { FieldProps } from "formik";
import React from "react";
import ModernDatePicker from "../ui-components/DatePicker/DatePicker";

export type FormikDatePickerProps = FieldProps;

export default function FormikDatePicker({
  field,
  form,
  meta,
  ...args
}: FormikDatePickerProps) {
  return (
    <ModernDatePicker
      {...args}
      name={field.name}
      label=""
      input={{
        name: field.name,
        value: field.value as string,
        onChange: (value) => {
          void form.setFieldValue(field.name, value);
        },
      }}
      onBlur={() => {
        void form.setFieldTouched(field.name, true);
      }}
    />
  );
}
