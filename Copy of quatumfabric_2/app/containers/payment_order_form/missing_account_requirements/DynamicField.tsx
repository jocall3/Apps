import React, { FocusEventHandler } from "react";
import { Field, useFormikContext } from "formik";
import {
  PaymentScenarios__FieldEnum,
  PaymentScenarios__TypeEnum,
  PaymentField,
  Maybe,
} from "../../../../generated/dashboard/graphqlSchema";
import { FieldGroup, Label } from "../../../../common/ui-components";
import FormikInputField from "../../../../common/formik/FormikInputField";
import {
  validAbaRoutingNumber,
  validAuGbSortCode,
  validSwiftRoutingNumber,
  validCaCpaRoutingNumber,
  validDkInterbankClearingCode,
  validHkInterbankClearingCode,
  validHuInterbankClearingCode,
  validIdSknbiCode,
  validInIfscNumber,
  validJpZenginCode,
  validSeBankgiroClearingCode,
  validNzNationalClearingCode,
} from "../../../../common/ui-components/validations";
import FormikInlineCounterpartyAddressForm from "../../../../common/formik/FormikAddressForm";
import { useMountEffect } from "../../../../common/utilities/useMountEffect";
import FormikErrorMessage from "../../../../common/formik/FormikErrorMessage";
import FormikSelectGroupField from "../../../../common/formik/FormikSelectGroupField";

function validatePaymentField(
  value: Maybe<string> | undefined,
  field: PaymentScenarios__FieldEnum,
  paymentFieldType: Maybe<PaymentScenarios__TypeEnum> | undefined,
): string | undefined {
  switch (field) {
    case PaymentScenarios__FieldEnum.AccountNumber: {
      switch (paymentFieldType) {
        case PaymentScenarios__TypeEnum.Clabe:
        case PaymentScenarios__TypeEnum.Iban:
        case PaymentScenarios__TypeEnum.Other:
        case PaymentScenarios__TypeEnum.Pan:
        case PaymentScenarios__TypeEnum.WalletAddress:
          return undefined;
        default:
          throw new Error(
            "Type is not supported by Account Number Dynamic Field Validation",
          );
      }
    }
    case PaymentScenarios__FieldEnum.RoutingNumber: {
      switch (paymentFieldType) {
        case PaymentScenarios__TypeEnum.Aba:
          return validAbaRoutingNumber(value);
        case PaymentScenarios__TypeEnum.GbSortCode:
        case PaymentScenarios__TypeEnum.AuBsb:
          return validAuGbSortCode(value);
        case PaymentScenarios__TypeEnum.CaCpa:
          return validCaCpaRoutingNumber(value);
        case PaymentScenarios__TypeEnum.DkInterbankClearingCode:
          return validDkInterbankClearingCode(value);
        case PaymentScenarios__TypeEnum.HkInterbankClearingCode:
          return validHkInterbankClearingCode(value);
        case PaymentScenarios__TypeEnum.HuInterbankClearingCode:
          return validHuInterbankClearingCode(value);
        case PaymentScenarios__TypeEnum.IdSknbiCode:
          return validIdSknbiCode(value);
        case PaymentScenarios__TypeEnum.InIfsc:
          return validInIfscNumber(value);
        case PaymentScenarios__TypeEnum.JpZenginCode:
          return validJpZenginCode(value);
        case PaymentScenarios__TypeEnum.NzNationalClearingCode:
          return validNzNationalClearingCode(value);
        case PaymentScenarios__TypeEnum.SeBankgiroClearingCode:
          return validSeBankgiroClearingCode(value);
        case PaymentScenarios__TypeEnum.Swift:
          return validSwiftRoutingNumber(value);
        case PaymentScenarios__TypeEnum.MyBranchCode:
        case PaymentScenarios__TypeEnum.BrCodigo:
        case PaymentScenarios__TypeEnum.Cnaps:
          return undefined;
        default:
          throw new Error(
            "Type is not supported by Routing Number Dynamic Field Validation",
          );
      }
    }
    default:
      throw new Error("Field is not supported by Dynamic Field Validation");
  }
}

interface DynamicFieldProps {
  paymentField: PaymentField;
  handleBlur: (e: FocusEventHandler<HTMLInputElement>) => void;
  fieldName: string;
  // This is the index of all the fields flattened to include nested PaymentFieldGroup fields
  flattenedIndex: number;
  overrideValidate?: (
    value: Maybe<string> | undefined,
  ) => Maybe<string> | undefined;
}

function DynamicField({
  paymentField,
  handleBlur,
  fieldName,
  flattenedIndex,
  overrideValidate,
}: DynamicFieldProps) {
  const { errors, touched, setFieldValue } = useFormikContext();

  const {
    description,
    field,
    type: paymentFieldType,
    required: fieldRequired,
  } = paymentField;

  useMountEffect((): void => {
    if (field === PaymentScenarios__FieldEnum.AccountNumber) {
      void setFieldValue(
        `${fieldName}[${flattenedIndex}].accountNumberType`,
        paymentFieldType,
      );
    } else if (field === PaymentScenarios__FieldEnum.RoutingNumber) {
      void setFieldValue(
        `${fieldName}[${flattenedIndex}].routingNumberType`,
        paymentFieldType,
      );
    }
  });

  const validate = (
    value: Maybe<string> | undefined,
  ): Maybe<string> | undefined => {
    if (overrideValidate) {
      return overrideValidate(value);
    }

    if (!value && fieldRequired) {
      return "This field is required";
    }

    return validatePaymentField(value, field, paymentFieldType);
  };

  const optionalLabel = fieldRequired ? undefined : "Optional";

  switch (field) {
    case PaymentScenarios__FieldEnum.TaxpayerIdentifier:
    case PaymentScenarios__FieldEnum.EmailAddress:
    case PaymentScenarios__FieldEnum.PhoneNumber:
    case PaymentScenarios__FieldEnum.BankAddress:
    case PaymentScenarios__FieldEnum.BankName:
    case PaymentScenarios__FieldEnum.PartyName:
      return null;
    case PaymentScenarios__FieldEnum.AccountType: {
      return (
        <FieldGroup className="mb-4 mr-4 max-w-24/25">
          <Label className="font-medium" fieldConditional={optionalLabel}>
            Account Type
          </Label>
          <Field
            id="accountTypeSelect"
            name="additionalExternalAccountFields.accountType"
            selectOptions={[
              {
                id: "checking-select",
                label: "Checking",
                value: "checking",
              },
              {
                id: "savings-select",
                label: "Savings",
                value: "savings",
              },
            ]}
            component={FormikSelectGroupField}
          />
        </FieldGroup>
      );
    }
    case PaymentScenarios__FieldEnum.PartyType: {
      return (
        <FieldGroup className="mb-4 mr-4 max-w-24/25">
          <Label className="font-medium" fieldConditional={optionalLabel}>
            Counterparty Type
          </Label>
          <Field
            id="additionalExternalAccountFields.partyTypeSelect"
            name="additionalExternalAccountFields.partyType"
            selectOptions={[
              {
                id: "business-select",
                text: "Business",
                value: "business",
              },
              {
                id: "individual-select",
                text: "Individual",
                value: "individual",
              },
            ]}
            component={FormikSelectGroupField}
          />
        </FieldGroup>
      );
    }
    case PaymentScenarios__FieldEnum.PartyAddress: {
      return (
        <div className="pb-4">
          <Label className="font-medium">Address on Account</Label>
          <FormikInlineCounterpartyAddressForm
            fieldName="additionalExternalAccountFields"
            addressName="partyAddress"
            errors={errors}
            touched={touched}
          />
        </div>
      );
    }
    case PaymentScenarios__FieldEnum.AccountNumber:
    case PaymentScenarios__FieldEnum.RoutingNumber: {
      const numberType =
        field === PaymentScenarios__FieldEnum.AccountNumber
          ? "accountNumber"
          : "routingNumber";
      return (
        <FieldGroup className="pb-4">
          <Label
            id={`${fieldName}[${flattenedIndex}].${numberType}`}
            className="font-medium"
            fieldConditional={optionalLabel}
          >
            {description}
          </Label>
          <Field
            id={`${fieldName}[${flattenedIndex}].${numberType}`}
            name={`${fieldName}[${flattenedIndex}].${numberType}`}
            type="text"
            component={FormikInputField}
            validate={validate}
            onBlur={handleBlur}
          />
          <FormikErrorMessage
            name={`${fieldName}[${flattenedIndex}].${numberType}`}
          />
        </FieldGroup>
      );
    }
    default:
      throw new Error("Field is not supported by Dynamic Fields");
  }
}

export default DynamicField;
