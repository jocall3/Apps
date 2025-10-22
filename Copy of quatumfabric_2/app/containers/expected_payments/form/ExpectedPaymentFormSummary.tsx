import moment from "moment";
import React from "react";
import { Alert, Button } from "../../../../common/ui-components";
import { formatAmount } from "./utilities";

function formatSummaryHeader(
  direction: string,
  from: Record<string, string>,
  to?: Record<string, string>,
  type?: string,
) {
  const typeSummary = type ? ` (${type.toUpperCase()}) ` : " ";
  if (direction === "debit") {
    return to
      ? `Being charged${typeSummary}from ${from.label} to ${to.label}`
      : `Being charged${typeSummary}from ${from.label}`;
  }
  return to
    ? `Recieving Money${typeSummary}from ${to.label} to ${from.label}`
    : `Recieving Money${typeSummary}to ${from.label}`;
}

function formatDate(
  lowerBoundDate: string | undefined,
  upperBoundDate: string | undefined,
) {
  const formattedLowerBoundDate = moment(lowerBoundDate).format("YYYY-MM-DD");
  const formattedUpperBoundDate = moment(upperBoundDate).format("YYYY-MM-DD");

  if (lowerBoundDate && upperBoundDate && lowerBoundDate !== upperBoundDate) {
    return `This payment is expected between ${formattedLowerBoundDate} and ${formattedUpperBoundDate}.`;
  }
  return `This payment is expected on ${formattedLowerBoundDate}.`;
}

interface ExpectedPaymentFormSummaryProps {
  direction?: string;
  from?: Record<string, string>;
  to?: Record<string, string>;
  currency?: string;
  type?: string;
  lowerBoundAmount?: string | number | undefined;
  upperBoundAmount?: string | number | undefined;
  lowerBoundDate?: string;
  upperBoundDate?: string;
  isEdit: boolean;
  isSubmitting: boolean;
}

function ExpectedPaymentFormSummary({
  direction,
  from,
  to,
  currency,
  type,
  lowerBoundAmount,
  upperBoundAmount,
  lowerBoundDate,
  upperBoundDate,
  isEdit,
  isSubmitting,
}: ExpectedPaymentFormSummaryProps) {
  return (
    <div className="sticky top-4 mt-4 rounded border bg-background-default mint-lg:mt-0">
      <div className="grid gap-y-2 p-6">
        <div className="mb-2 text-xs text-text-muted">
          {direction && from
            ? formatSummaryHeader(direction, from, to, type)
            : "Expected Payment Summary"}
        </div>
        <div className="mb-2 flex items-center">
          <span id="expectedPaymentAmount">
            {formatAmount(
              currency,
              lowerBoundAmount ?? "0.00",
              upperBoundAmount ?? "0.00",
            )}
          </span>
        </div>
        {lowerBoundDate || upperBoundDate ? (
          <Alert alertType="info" className="text-xs font-normal">
            {formatDate(lowerBoundDate, upperBoundDate)}
          </Alert>
        ) : null}
      </div>
      <hr />
      <div className="flex justify-end px-6 py-4">
        <Button
          id="create-expected-payment-btn"
          buttonType="primary"
          isSubmit
          disabled={isSubmitting}
        >
          {isEdit ? "Save Changes" : "Create Expected Payment"}
        </Button>
      </div>
    </div>
  );
}

export default ExpectedPaymentFormSummary;
