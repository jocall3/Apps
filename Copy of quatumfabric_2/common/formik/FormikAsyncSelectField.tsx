import React from "react";
import { FieldProps } from "formik";
import { cn } from "~/common/utilities/cn";
import { AsyncSelectField } from "../ui-components";
import type {
  SelectValue,
  SelectAction,
  AdditionalProps,
} from "../ui-components";

type FormValuesType = {
  [key: string]: string;
};

export interface FormikAsyncSelectFieldProps
  extends FieldProps<string, FormValuesType> {
  classes?: string;
  invalid?: boolean;
  loadOptions: (
    newValue: string,
    loadedOptions: SelectValue[],
    additionalProps: AdditionalProps,
  ) => Promise<unknown>;
  selectValue?: SelectValue | SelectValue[];
  onChange?: (
    field: SelectValue | SelectValue[],
    action: SelectAction,
    form: unknown,
    setOnChangeValue: (
      newValues: SelectValue | SelectValue[],
      extras?: [{ extraFieldName: string; extraFieldValue: unknown }],
    ) => void,
  ) => void;
}

export default function FormikAsyncSelectField({
  field,
  form,
  invalid,
  classes,
  selectValue,
  onChange,
  loadOptions,
  ...args
}: FormikAsyncSelectFieldProps) {
  const setOnChangeValue = (
    fieldValue: SelectValue | SelectValue[],
    extras?: [{ extraFieldName: string; extraFieldValue: unknown }],
  ) => {
    if (extras) {
      extras.forEach(({ extraFieldName, extraFieldValue }) => {
        void form.setFieldValue(extraFieldName, extraFieldValue);
      });
    }
    void form.setFieldValue(field.name, fieldValue);
  };

  return (
    <AsyncSelectField
      {...args}
      name={field.name}
      className={cn(
        "react-select-container",
        classes,
        invalid ? "rounded border border-red-500" : "",
      )}
      loadOptions={loadOptions}
      handleChange={(
        fieldValue: SelectValue | SelectValue[],
        action: SelectAction,
      ) => {
        if (onChange) {
          onChange(fieldValue, action, form.values, setOnChangeValue);
        } else {
          void form.setFieldValue(field.name, fieldValue);
        }
      }}
      selectValue={
        selectValue !== undefined
          ? selectValue
          : (form.values[field.name] as unknown as SelectValue | SelectValue[])
      }
      onBlur={() => {
        void form.setFieldTouched(field.name, true);
      }}
    />
  );
}
