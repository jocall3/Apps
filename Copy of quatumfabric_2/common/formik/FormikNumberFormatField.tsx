import { FieldProps, getIn } from "formik";
import React from "react";
import NumberFormat from "react-number-format";
import Input from "../ui-components/Input/Input";

export type FormikNumberFormatFieldProps = FieldProps & {
  formattedValue: boolean;
};

export default function FormikNumberFormatField({
  field,
  form,
  meta,
  formattedValue,
  ...args
}: FormikNumberFormatFieldProps) {
  return (
    <NumberFormat
      {...args}
      name={field.name}
      value={field.value as string}
      customInput={Input}
      onValueChange={(values) => {
        void form.setFieldValue(
          field.name,
          formattedValue ? values.formattedValue : values.value,
        );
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
