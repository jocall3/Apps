import React from "react";
import { Field } from "formik";
import { FormikErrorMessage, FormikInputField } from "~/common/formik";
import { Label, FieldGroup, Button } from "~/common/ui-components";
import {
  required,
  validAccountNumber,
} from "../../../../../../common/ui-components/validations";
import { AccountDetailFormValues } from "./FormValues";

interface AccountDetailFieldGroupProps {
  fieldName: string;
  accountDetail: AccountDetailFormValues;
  onDelete: () => void;
}

function AccountDetailFieldGroup({
  fieldName,
  accountDetail: { id, accountNumberType },
  onDelete,
}: AccountDetailFieldGroupProps) {
  const validateAccountNumber = (value) =>
    required(value) || validAccountNumber(value);

  return (
    <FieldGroup>
      <Label>{accountNumberType}</Label>
      <Field
        name={fieldName}
        validate={!!id || validateAccountNumber}
        disabled={id}
        component={FormikInputField}
      />
      <Button buttonType="link" onClick={onDelete} className="w-fit">
        Delete Account Number
      </Button>
      <FormikErrorMessage name={fieldName} />
    </FieldGroup>
  );
}

export default AccountDetailFieldGroup;
