import { FieldProps } from "formik";
import React from "react";
import DateInput from "../ui-components/DateInput/DateInput";

export type FormikDateInputProps = FieldProps & {
  onDateChange: (date: string) => void;
  dateFormat: string;
};

export default function FormikDateInput({
  field,
  form,
  onDateChange,
  dateFormat,
  ...args
}: FormikDateInputProps) {
  return (
    <DateInput
      {...args}
      value={field.value as string}
      onChange={(e) => {
        void form.setFieldValue(field.name, e);
        setTimeout(() => onDateChange(e));
      }}
      onBlur={() => {
        void form.setFieldTouched(field.name, true);
      }}
    />
  );
}
