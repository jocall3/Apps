import { FieldProps } from "formik";
import React from "react";
import { SelectField } from "../ui-components";

type FormValuesType = {
  [key: string]: string[] | string;
};

export interface FormikMultiSelectCheckboxFieldProps
  extends FieldProps<string[], FormValuesType> {
  options: {
    label: string;
    value: string;
  };
  showOptionCheckbox?: boolean;
  closeMenuOnSelect?: boolean;
  onChange?: (
    _: string,
    selectField: {
      value: string;
      label: string;
    },
    actionName: string,
  ) => void;
  showTooltipOnHover?: boolean;
  placeholder: string;
}

export default function FormikMultiSelectField({
  field,
  form,
  options,
  showOptionCheckbox,
  showTooltipOnHover = false,
  closeMenuOnSelect = false,
  onChange,
  placeholder = "Select...",
  ...args
}: FormikMultiSelectCheckboxFieldProps) {
  function handleChange(
    _: string,
    selectField: { value: string; label: string },
    actionName: string,
  ) {
    let newValues: Array<string> = field.value ? [...field.value] : [];
    if (actionName === "select-option") {
      newValues.push(selectField.value);
    } else if (actionName === "clear" || newValues.length === 1) {
      newValues = [];
    } else {
      newValues.splice(newValues.indexOf(selectField.value), 1);
    }
    void form.setFieldValue(field.name, newValues);
  }

  return (
    <SelectField
      {...args}
      name={field.name}
      placeholder={placeholder}
      selectValue={field.value}
      id="multi-select"
      options={options}
      handleChange={onChange || handleChange}
      closeMenuOnSelect={closeMenuOnSelect}
      hideSelectedOptions={!showOptionCheckbox}
      hasOptionCheckbox={showOptionCheckbox}
      isMulti
      showTooltipOnHover={showTooltipOnHover}
    />
  );
}
