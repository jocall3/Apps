import { getCurrencyDecimalScale } from "../../../../common/utilities/sanitizeAmount";
import { CURRENCY_SYMBOLS_BY_ISO_CODE } from "../../../constants";

export function formatAmount(
  currency: string | undefined,
  lowerBoundAmount: string | number | undefined,
  upperBoundAmount: string | number | undefined,
) {
  const decimalScale: number = currency ? getCurrencyDecimalScale(currency) : 2;
  const currencySymbol: string = currency
    ? (CURRENCY_SYMBOLS_BY_ISO_CODE[currency] as string)
    : "$";

  const formattedLowerBoundAmount =
    typeof lowerBoundAmount === "string"
      ? `${currencySymbol}${lowerBoundAmount}`
      : `${currencySymbol}${Intl.NumberFormat("en-US", {
          style: "decimal",
          minimumFractionDigits: decimalScale,
        }).format(lowerBoundAmount as number)}`;

  const formattedUpperBoundAmount =
    typeof upperBoundAmount === "string"
      ? `${upperBoundAmount}`
      : `${currencySymbol}${Intl.NumberFormat("en-US", {
          style: "decimal",
          minimumFractionDigits: decimalScale,
        }).format(upperBoundAmount as number)}`;

  if (
    lowerBoundAmount &&
    upperBoundAmount &&
    formattedLowerBoundAmount !== upperBoundAmount &&
    upperBoundAmount !== "0.00"
  ) {
    return `${formattedLowerBoundAmount} - ${formattedUpperBoundAmount}`;
  }
  if (
    lowerBoundAmount &&
    (!upperBoundAmount ||
      formattedLowerBoundAmount === upperBoundAmount ||
      upperBoundAmount === "0.00")
  ) {
    return `${formattedLowerBoundAmount}`;
  }
  return `${currencySymbol}0.00`;
}
