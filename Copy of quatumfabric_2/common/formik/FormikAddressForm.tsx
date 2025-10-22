import React from "react";
import { ErrorMessage, Field, FormikErrors, FormikTouched } from "formik";
import { COUNTRY_CODES } from "../../app/constants";
import { FormikSelectField } from ".";
import { Input } from "../ui-components";
import {
  fieldInvalid,
  InputOptions,
} from "../../app/containers/payment_order_form/PaymentOrderCreateUtils";

export type AddressFormValues = {
  line1: string;
  line2: string;
  region: string;
  locality: string;
  postalCode: string;
  country: string;
};

export const defaultAddress = {
  line1: "",
  line2: "",
  region: "",
  locality: "",
  postalCode: "",
  country: "",
};

export const FORM_KEYS: Array<keyof AddressFormValues> = [
  "line1",
  "line2",
  "locality",
  "region",
  "postalCode",
  "country",
];

export function isAddressEmpty(address?: Record<string, unknown> | null) {
  return !address || !FORM_KEYS.some((key) => !!address[key]);
}

export function formatAddress(address: AddressFormValues) {
  return FORM_KEYS.map((key) => address[key])
    .filter(Boolean)
    .join(", ")
    .replace(/,\s,/g, ", ");
}

/**
 * Removes __typename or any extra fields from graphql
 */
export function sanitizeAddress(
  address: Record<string, unknown>,
): AddressFormValues {
  return FORM_KEYS.reduce(
    (acc, key) => ({
      ...acc,
      [key]: address[key] == null ? "" : address[key],
    }),
    { ...defaultAddress },
  );
}
interface FormikInlineCounterpartyAddressProps<T> {
  fieldName: string;
  addressName: string;
  errors: FormikErrors<T>;
  touched: FormikTouched<T>;
  id?: string;
}

function AddressInput({ field, form, invalid, id }: InputOptions) {
  return (
    <div className="w-80 flex-1 flex-col pl-8">
      <Input
        id={id || undefined}
        name={field.name}
        onChange={(event) => {
          void form.setFieldValue(field.name, event.target.value);
        }}
        value={field.value || ""}
        invalid={invalid}
        onBlur={() => {
          void form.setFieldTouched(field.name, true);
        }}
      />
    </div>
  );
}

function AddressForm<T extends Record<string, unknown>>({
  fieldName,
  addressName,
  errors,
  touched,
  id,
}: FormikInlineCounterpartyAddressProps<T>) {
  function validate(value: string) {
    let error = "";
    if (!value) {
      error = "This field is required";
    }
    return error;
  }

  return (
    <div className="flex flex-col gap-y-4" id={id}>
      <div className="flex flex-col">
        <div className="flex flex-row">
          <p className="w-1/4 pt-2 text-sm">Country</p>
          <Field
            name={`${fieldName}.${addressName}.country`}
            type="text"
            component={FormikSelectField}
            classes="w-full ml-20"
            options={COUNTRY_CODES}
            validate={validate}
            invalid={fieldInvalid(
              errors,
              touched,
              `${fieldName}.${addressName}.country`,
            )}
          />
        </div>
        <div className="flex flex-row justify-end">
          <ErrorMessage
            name={`${fieldName}.${addressName}.country`}
            component="span"
            className="mt-1 text-xs text-text-critical"
          />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex flex-row">
          <p className="w-1/4 pt-2 text-sm">Address Line 1</p>
          <Field
            name={`${fieldName}.${addressName}.line1`}
            type="text"
            component={AddressInput}
            validate={validate}
            invalid={fieldInvalid(
              errors,
              touched,
              `${fieldName}.${addressName}.line1`,
            )}
          />
        </div>
        <div className="flex flex-row justify-end">
          <ErrorMessage
            name={`${fieldName}.${addressName}.line1`}
            component="span"
            className="mt-1 text-xs text-text-critical"
          />
        </div>
      </div>
      <div className="flex flex-row">
        <p className="w-1/4 pt-2 text-sm ">Address Line 2</p>
        <Field
          name={`${fieldName}.${addressName}.line2`}
          type="text"
          component={AddressInput}
        />
      </div>
      <div className="flex flex-col">
        <div className="flex flex-row">
          <p className="w-1/4 pt-2 text-sm">City</p>
          <Field
            name={`${fieldName}.${addressName}.locality`}
            type="text"
            component={AddressInput}
            validate={validate}
            invalid={fieldInvalid(
              errors,
              touched,
              `${fieldName}.${addressName}.locality`,
            )}
          />
        </div>
        <div className="flex flex-row justify-end">
          <ErrorMessage
            name={`${fieldName}.${addressName}.locality`}
            component="span"
            className="mt-1 text-xs text-text-critical"
          />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex flex-row">
          <p className="w-1/4 pt-2 text-sm">State</p>
          <Field
            name={`${fieldName}.${addressName}.region`}
            type="text"
            component={AddressInput}
            validate={validate}
            invalid={fieldInvalid(
              errors,
              touched,
              `${fieldName}.${addressName}.region`,
            )}
          />
        </div>
        <div className="flex flex-row justify-end">
          <ErrorMessage
            name={`${fieldName}.${addressName}.region`}
            component="span"
            className="mt-1 text-xs text-text-critical"
          />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="flex flex-row">
          <p className="w-1/4 pt-2 text-sm">Postal Code</p>
          <Field
            name={`${fieldName}.${addressName}.postalCode`}
            type="text"
            component={AddressInput}
            validate={validate}
            invalid={fieldInvalid(
              errors,
              touched,
              `${fieldName}.${addressName}.postalCode`,
            )}
          />
        </div>
        <div className="flex flex-row justify-end">
          <ErrorMessage
            name={`${fieldName}.${addressName}.postalCode`}
            component="span"
            className="mt-1 text-xs text-text-critical"
          />
        </div>
      </div>
    </div>
  );
}

export default AddressForm;
