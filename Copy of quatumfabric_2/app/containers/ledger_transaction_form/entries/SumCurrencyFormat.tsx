import React from "react";
import ReactTooltip from "react-tooltip";
import NumberFormat from "react-number-format";
import { formatAmount } from "../utilities";

export default function SumCurrencyFormat({
  sum,
  currency,
  exponent,
  isDisabled,
  className,
}: {
  sum: number;
  currency: string;
  exponent: number;
  isDisabled: boolean;
  className?: string;
}) {
  return (
    <div
      className={`truncate ${isDisabled ? "text-gray-400" : ""} ${
        className ?? ""
      } font-medium`}
      data-tip={`${formatAmount(sum, exponent)} ${currency}`}
    >
      <NumberFormat
        className="bg-transparent"
        fixedDecimalScale
        value={formatAmount(sum, exponent)}
        displayType="text"
        decimalScale={exponent}
        thousandSeparator=","
        suffix={` ${currency}`}
      />
      {/*
       * We allow 21-character custom currencies.
       * Display the whole custom currency via tooltip if it is truncated.
       */}
      <ReactTooltip />
    </div>
  );
}
