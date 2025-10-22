import { FieldProps, getIn } from "formik";
import React from "react";
import Input, { InputProps } from "../ui-components/Input/Input";

export type FormikInputFieldProps = InputProps & FieldProps;

export default function FormikInputField({
  field,
  form,
  meta,
  value,
  onChange = (e) => e,
  ...args
}: FormikInputFieldProps) {
  return (
    <Input
      {...args}
      name={field.name}
      value={value || (field.value as string)}
      onChange={(e) => {
        void form.setFieldValue(field.name, e.target.value);
        onChange(e);
      }}
      onBlur={() => {
        void form.setFieldTouched(field.name, true);
      }}
      invalid={
        (getIn(form.errors, field.name) &&
          getIn(form.touched, field.name)) as boolean
      }
    />
  );
}
