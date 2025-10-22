import React from "react";
import { Field } from "formik";
import {
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
  FormikSelectGroupField,
} from "..";
import { FormFieldType } from "../../../generated/dashboard/graphqlSchema";
import { FieldGroup, Label } from "../../ui-components";
import { required as validateRequired } from "../../ui-components/validations";
import FormikMultiSelectField from "../FormikMultiSelectField";

export interface FlexibleFieldProps {
  name: string;
  formField: FormFieldType;
}

function validateInteger(value: string) {
  // valid input: "14"
  return Number.isNaN(Number(value)) ? "Not a valid number" : undefined;
}

function validateIntArray(value: string) {
  // valid input: "1,2,3,4"
  const valid = value
    ?.toString()
    ?.split(",")
    ?.map((v) => v.trim())
    ?.every((v) => !Number.isNaN(Number(v)));
  return valid ? undefined : "Not a valid int array";
}

export default function FlexibleField({
  name: parentName,
  formField,
}: FlexibleFieldProps) {
  let fieldComponent;

  const { label, inputType, required, possibleValues, initialValue } =
    formField;

  const name = `${parentName}.${formField.name}`;

  const placeholder = initialValue ? `Default: ${initialValue}` : undefined;

  switch (inputType) {
    case "hidden":
      fieldComponent = (
        <Field
          name={name}
          type="hidden"
          validate={required ? validateRequired : undefined}
        />
      );
      break;

    case "text":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={required ? validateRequired : undefined}
          placeholder={placeholder}
        />
      );
      break;

    case "string_array":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={required ? validateRequired : undefined}
          placeholder={placeholder || "Ex: abc,lkm,..."}
        />
      );
      break;

    case "checkbox":
      fieldComponent = <Field name={name} type="checkbox" className="w-fit" />;
      break;

    case "dropdown":
      fieldComponent = (
        <Field
          optional
          name={name}
          type="select"
          validate={required ? validateRequired : undefined}
          component={FormikSelectField}
          options={possibleValues}
        />
      );
      break;
    case "integer":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={(value: string) =>
            (required ? validateRequired(value) : undefined) ||
            (value && validateInteger(value))
          }
          placeholder={placeholder || "Ex: 123"}
        />
      );
      break;
    case "int_array":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={(value: string) =>
            (required ? validateRequired(value) : undefined) ||
            validateIntArray(value)
          }
          placeholder={placeholder || "Ex: 123,555,..."}
        />
      );
      break;
    case "date":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={required ? validateRequired : undefined}
          placeholder={
            placeholder || "Ex: 2024-04-11 or 2024-04-11T00:00:00.000Z"
          }
        />
      );
      break;
    case "multi-select":
      fieldComponent = (
        <Field
          name={name}
          component={FormikMultiSelectField}
          validate={required ? validateRequired : undefined}
          options={possibleValues}
        />
      );
      break;

    case "boolean_select":
      fieldComponent = (
        <Field
          name={name}
          component={FormikSelectGroupField}
          validate={required ? validateRequired : undefined}
          selectOptions={[
            {
              id: "true-select",
              text: "true",
              value: true,
            },
            {
              id: "false-select",
              text: "false",
              value: false,
            },
          ]}
        />
      );
      break;
    case "hash":
      fieldComponent = (
        <Field
          name={name}
          component={FormikInputField}
          validate={required ? validateRequired : undefined}
          placeholder={placeholder || 'Ex: {"key": "value"}'}
        />
      );
      break;

    default:
      throw new Error(`Input type was not recognized: ${inputType}`);
  }

  return (
    <FieldGroup>
      {inputType !== "hidden" && (
        <Label
          fieldConditional={required ? undefined : "Optional"}
          helpText={formField.description || undefined}
        >
          {label}
        </Label>
      )}
      {fieldComponent}
      <FormikErrorMessage name={name} />
    </FieldGroup>
  );
}
