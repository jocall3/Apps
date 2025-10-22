import { FieldInputProps, FormikProps } from "formik";
import React, { useState } from "react";
import NumberFormat from "react-number-format";
import { CURRENCY_SYMBOLS_BY_ISO_CODE } from "../constants";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "../utilities/sanitizeAmount";

export function getCurrencySymbol(isoCode?: string): string | undefined {
  if (!isoCode) {
    return undefined;
  }

  return CURRENCY_SYMBOLS_BY_ISO_CODE[isoCode] as string;
}

const getDollarAmount = (
  amountInCents?: string | number,
  currency?: string,
) => {
  if (amountInCents) {
    return (
      parseInt(String(amountInCents), 10) /
      10 ** getCurrencyDecimalScale(currency)
    );
  }
  return undefined;
};

interface FormikSanitizedCurrencyInputProps {
  id: string;
  className: string;
  field: FieldInputProps<string>;
  form: FormikProps<{ amount?: number | string }>;
  currency?: string;
}
/**
 * This is similar to FormikCurrencyInput
 * but it manages the sanitization of amount into cents within itself
 *
 */
function FormikSanitizedCurrencyInput({
  id,
  className,
  field,
  form,
  currency,
}: FormikSanitizedCurrencyInputProps) {
  const [value, setValue] = useState<number | undefined>(
    getDollarAmount(field?.value, currency),
  );

  return (
    <NumberFormat
      id={id}
      className={className}
      fixedDecimalScale
      thousandSeparator
      decimalScale={getCurrencyDecimalScale(currency)}
      prefix={getCurrencySymbol(currency)}
      allowNegative={false}
      placeholder={`${getCurrencySymbol("USD") || ""}0.00`}
      onValueChange={(newValue) => {
        setValue(newValue.floatValue);
        void form.setFieldValue(
          field.name,
          sanitizeAmount(newValue.floatValue),
        );
      }}
      value={value}
      isAllowed={({ floatValue }) =>
        floatValue === undefined || floatValue <= Number.MAX_SAFE_INTEGER
      }
    />
  );
}

export default FormikSanitizedCurrencyInput;
