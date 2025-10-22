import { FieldInputProps, FormikProps } from "formik";
import React from "react";
import NumberFormat from "react-number-format";
import { ForeignExchangeAmountEnum } from "~/app/constants";
import { FormValues } from "../../app/constants/payment_order_form";
import { CURRENCY_SYMBOLS_BY_ISO_CODE } from "../constants";
import { getCurrencyDecimalScale } from "../utilities/sanitizeAmount";

function getCurrencySymbol(isoCode?: string): string | undefined {
  if (!isoCode) {
    return undefined;
  }

  return CURRENCY_SYMBOLS_BY_ISO_CODE[isoCode] as string;
}

function getForeignExchangeCurrency(form: FormikProps<FormValues>) {
  if (form.values?.amountType === ForeignExchangeAmountEnum.BaseAmount) {
    return form.values?.currency;
  }
  return form.values?.targetCurrency;
}

interface FormikCurrencyInputProps {
  id: string;
  className: string;
  field: FieldInputProps<string>;
  form: FormikProps<FormValues>;
  onFocus?(): void;
  onBlur?(): void;
}

function FormikCurrencyInput({
  id,
  className,
  field,
  form,
  onFocus,
  onBlur,
}: FormikCurrencyInputProps) {
  const currency = form.values?.foreignExchangePaymentEnabled
    ? getForeignExchangeCurrency(form)
    : form.values.currency;

  return (
    <NumberFormat
      id={id}
      className={className}
      fixedDecimalScale
      thousandSeparator
      decimalScale={getCurrencyDecimalScale(currency)}
      prefix={getCurrencySymbol(currency)}
      allowNegative={false}
      placeholder={`${getCurrencySymbol(currency) || ""}  0.00`}
      onValueChange={(value) => {
        void form.setFieldValue(field.name, value.floatValue);
      }}
      value={field.value}
      isAllowed={({ floatValue }) =>
        floatValue === undefined || floatValue <= Number.MAX_SAFE_INTEGER
      }
      onFocus={onFocus}
      onBlur={onBlur}
    />
  );
}

export default FormikCurrencyInput;
