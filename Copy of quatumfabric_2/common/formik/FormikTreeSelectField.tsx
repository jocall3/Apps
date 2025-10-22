import React, { ReactNode } from "react";
import { FieldProps } from "formik";
import { cn } from "~/common/utilities/cn";
import { TreeSelect } from "../ui-components";
import type {
  TreeSelectDataModel,
  LabelInValueDataModel,
} from "../ui-components";

type FormValuesType = {
  [key: string]: unknown;
};

export interface FormikTreeSelectFieldProps
  extends FieldProps<string, FormValuesType> {
  classes?: string;
  invalid?: boolean;
  treeData: TreeSelectDataModel[];
  selectedValues?: LabelInValueDataModel[];
  onChange?: (
    value: LabelInValueDataModel[],
    labelList: ReactNode[],
    extra: unknown,
    setOnChangeValue: (
      newValues: Array<{ label: string; value: string }>,
    ) => void,
  ) => void;
}

export default function FormikTreeSelectField({
  field,
  form,
  invalid,
  classes,
  treeData,
  selectedValues,
  onChange,
  ...args
}: FormikTreeSelectFieldProps) {
  const setOnChangeValue = (
    newValues: Array<{ label: string; value: string }>,
  ) => {
    void form.setFieldValue(field.name, newValues);
  };

  return (
    <TreeSelect
      {...args}
      className={cn(
        "react-select-container",
        classes,
        invalid ? "rounded border border-red-500" : "",
      )}
      treeData={treeData}
      onChange={(
        value: LabelInValueDataModel[],
        labelList: ReactNode[],
        extra: unknown,
      ) => {
        if (onChange) {
          onChange(value, labelList, extra, setOnChangeValue);
        } else {
          void form.setFieldValue(field.name, value);
        }
      }}
      selectedValues={
        selectedValues || (field.value as unknown as LabelInValueDataModel[])
      }
    />
  );
}
