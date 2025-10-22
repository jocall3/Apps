import React from "react";
import LedgerAccountForm from "./LedgerAccountForm";
import { useLedgerViewQuery } from "../../../generated/dashboard/graphqlSchema";
import { ISO_CODES } from "../../constants";
import { CUSTOM_CURRENCY_OPTION } from "../../constants/ledger_account_form";

interface LedgerAccountFormContainerProps {
  match: {
    params: {
      ledgerId: string;
    };
  };
}

function LedgerAccountFormContainer({
  match: {
    params: { ledgerId },
  },
}: LedgerAccountFormContainerProps) {
  const { data, loading, error } = useLedgerViewQuery({
    variables: { id: ledgerId },
  });
  if (!data || !data.ledger || loading || error) {
    return <> </>;
  }

  const isCustomCurrency =
    !ISO_CODES.includes(data.ledger.currency ?? "") &&
    data.ledger.currency !== null;
  const initialValues = {
    id: "",
    name: "",
    currency: isCustomCurrency
      ? CUSTOM_CURRENCY_OPTION
      : data.ledger.currency ?? "",
    customCurrency: isCustomCurrency ? data.ledger.currency ?? "" : "",
    currencyExponent:
      isCustomCurrency && data.ledger.currencyExponent
        ? data.ledger.currencyExponent
        : null,
    description: "",
    normalBalance: "",
    ledgerId,
    metadata: {},
    category: [],
    categoryError: null,
  };

  return <LedgerAccountForm initialValues={initialValues} />;
}

export default LedgerAccountFormContainer;
