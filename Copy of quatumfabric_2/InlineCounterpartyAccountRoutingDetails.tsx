import React, { useState } from "react";
import { Field, FormAction, GenericField, Validator } from "redux-form";
import { isEmpty, isNil } from "lodash";
import {
  validSwiftRoutingNumber,
  validAccountNumber,
  required,
} from "../../../../common/ui-components/validations";
import requestApi from "../../../../common/utilities/requestApi";
import {
  AccountCountryType,
  RoutingNumberField,
} from "../../../components/CounterpartyAccountCountryOptions";
import ReduxInputField from "../../../../common/deprecated_redux/ReduxInputField";
import {
  AUInfo,
  CAInfo,
  DKInfo,
  GBInfo,
  HKInfo,
  HUInfo,
  IDInfo,
  INInfo,
  JPInfo,
  SEInfo,
  NZInfo,
  RoutingFieldInfo,
  USInfo,
} from "../../../components/CounterpartyAccountRoutingDetails";

interface CustomProps {
  type: string;
  label?: string;
  required?: boolean;
  optionalLabel?: "Required" | "Optional" | null;
  helpText?: string;
  className?: string;
}

const FieldCustom = Field as new () => GenericField<CustomProps>;

interface AccountNumberRoutingDetailProps {
  reduxChange(
    field: string,
    value: unknown,
    touch?: boolean,
    persistentSubmitErrors?: boolean,
  ): FormAction;
  validators: Array<Validator>;
}

function AccountNumberRoutingDetail({
  reduxChange,
  validators,
}: AccountNumberRoutingDetailProps) {
  return (
    <div className="flex justify-between">
      <p className="pt-2 text-sm">Account Number</p>
      <FieldCustom
        name="account.account_number"
        className="w-80"
        type="text"
        component={ReduxInputField}
        validate={validators}
        onChange={(_, newValue) => {
          reduxChange("account.account_number", newValue, false, false);
          reduxChange("account.account_number_touched", true, false, false);
        }}
      />
    </div>
  );
}

interface InlineCounterpartyAccountRoutingDetailsProps {
  accountCountryType: AccountCountryType;
  getData(field: string): string;
  reduxChange(
    field: string,
    value: unknown,
    touch?: boolean,
    persistentSubmitErrors?: boolean,
  ): FormAction;
}

export function InlineCounterpartyAccountRoutingDetails({
  accountCountryType,
  getData,
  reduxChange,
}: InlineCounterpartyAccountRoutingDetailsProps) {
  const [bankName, setBankName] = useState<string | undefined>(undefined);
  const fetchBankDetails = (routingNumber: string): null => {
    if (isNil(routingNumber) || routingNumber.length !== 9) {
      return null;
    }
    requestApi(
      `/counterparties/bank_details?routing_number=${routingNumber}`,
      null,
      "GET",
    )
      .json(({ bank_name }) => setBankName(bank_name as string))
      .catch(() => null); // do nothing
    return null;
  };

  const getRoutingFieldInfo = (): RoutingFieldInfo | undefined => {
    switch (accountCountryType) {
      case AccountCountryType.US:
        return USInfo;
      case AccountCountryType.AU:
        return AUInfo;
      case AccountCountryType.CA:
        return CAInfo;
      case AccountCountryType.DK:
        return DKInfo;
      case AccountCountryType.GB:
        return GBInfo;
      case AccountCountryType.HK:
        return HKInfo;
      case AccountCountryType.HU:
        return HUInfo;
      case AccountCountryType.ID:
        return IDInfo;
      case AccountCountryType.IN:
        return INInfo;
      case AccountCountryType.JP:
        return JPInfo;
      case AccountCountryType.SE:
        return SEInfo;
      case AccountCountryType.NZ:
        return NZInfo;
      case AccountCountryType.International:
      case AccountCountryType.EU:
      case AccountCountryType.USChecksOnly:
      default:
        return undefined;
    }
  };

  const hasMultipleCountries =
    Object.values(RoutingNumberField).reduce(
      (result, field) =>
        !isEmpty(getData(field)) && field !== RoutingNumberField.SWIFT_CODE
          ? result + 1
          : result,
      0,
    ) > 1;

  const displayIBAN = () =>
    [
      AccountCountryType.GB,
      AccountCountryType.EU,
      AccountCountryType.International,
    ].includes(accountCountryType) || !isEmpty(getData("iban_account_number"));
  const requiredSwiftCode = () =>
    [AccountCountryType.International, AccountCountryType.EU].includes(
      accountCountryType,
    ) && !hasMultipleCountries;
  const routingFieldInfo = getRoutingFieldInfo();

  return (
    <>
      {routingFieldInfo && (
        <>
          <div className="flex justify-between">
            <p className="pt-2 text-sm">{routingFieldInfo.label}</p>
            <FieldCustom
              name={`account.${routingFieldInfo.fieldName}`}
              required
              type="text"
              className="w-80"
              component={ReduxInputField}
              validate={
                accountCountryType === AccountCountryType.US
                  ? routingFieldInfo.validations
                  : routingFieldInfo.validations.concat([required])
              }
              onBlur={(_, routingNumber: string) =>
                fetchBankDetails(routingNumber)
              }
              onChange={(_, newValue) => {
                reduxChange(
                  `account.${routingFieldInfo.fieldName}`,
                  newValue,
                  false,
                  true,
                );
                reduxChange(
                  `account.${routingFieldInfo.fieldName}_touched`,
                  true,
                  false,
                  false,
                );
                setBankName(undefined);
              }}
            >
              {bankName ? (
                <p className="p-1 text-sm text-text-disabled">{bankName}</p>
              ) : null}
            </FieldCustom>
          </div>
          <AccountNumberRoutingDetail
            reduxChange={reduxChange}
            validators={[validAccountNumber]}
          />
        </>
      )}
      <div className="flex justify-between">
        <div className="flex gap-2 pt-2">
          <p className="text-sm">SWIFT Code</p>
          {!requiredSwiftCode() && (
            <p className="text-sm text-text-disabled">Optional</p>
          )}
        </div>
        <FieldCustom
          name="account.swift_code"
          required={requiredSwiftCode()}
          optionalLabel={!requiredSwiftCode() ? "Optional" : null}
          className="w-80"
          type="text"
          component={ReduxInputField}
          validate={
            requiredSwiftCode()
              ? [required, validSwiftRoutingNumber]
              : [validSwiftRoutingNumber]
          }
          onChange={(_, newValue) => {
            reduxChange(`account.swift_code`, newValue, false, false);
            reduxChange(`account.swift_code_touched`, true, false, false);
          }}
        />
      </div>
      {displayIBAN() && (
        <div className="flex justify-between">
          <p className="pt-2 text-sm">IBAN Number</p>
          <FieldCustom
            name="account.iban_account_number"
            required={accountCountryType === AccountCountryType.EU}
            optionalLabel={
              accountCountryType !== AccountCountryType.EU &&
              accountCountryType !== AccountCountryType.International
                ? "Optional"
                : null
            }
            className="w-80"
            type="text"
            component={ReduxInputField}
            validate={
              accountCountryType === AccountCountryType.EU ? [required] : []
            }
            onChange={(_, newValue) => {
              reduxChange(
                "account.iban_account_number",
                newValue,
                false,
                false,
              );
              reduxChange(
                "account.iban_account_number_touched",
                true,
                false,
                false,
              );
            }}
          />
        </div>
      )}
      {accountCountryType === AccountCountryType.International && (
        <div className="subsection-row">
          <AccountNumberRoutingDetail
            reduxChange={reduxChange}
            validators={[validAccountNumber]}
          />
        </div>
      )}
    </>
  );
}
