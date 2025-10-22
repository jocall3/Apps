import { FieldProps, getIn } from "formik";
import React from "react";
import Textarea, { TextareaProps } from "../ui-components/Textarea/Textarea";

export type FormikTextareaFieldProps = TextareaProps & FieldProps;

export default function FormikTextareaField({
  field,
  form,
  meta,
  ...args
}: FormikTextareaFieldProps) {
  return (
    <Textarea
      {...args}
      name={field.name}
      value={field.value as string}
      onChange={(e) => {
        void form.setFieldValue(field.name, e.target.value);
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
