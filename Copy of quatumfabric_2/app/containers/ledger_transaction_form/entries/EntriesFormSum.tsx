import React, { useState, useEffect } from "react";
import { EntryPair } from "../../../constants/ledger_transaction_form";
import { Alert } from "../../../../common/ui-components";
import SumCurrencyFormat from "./SumCurrencyFormat";

interface EntriesFormSumProps {
  entryCurrencySum: Record<string, EntryPair>;
  isDisabled: boolean;
  includeMetadata?: boolean;
}

function CurrencyRowForEntriesWithMetadata({
  debitSum,
  creditSum,
  currencyExponent,
  currency,
  isDisabled,
}: {
  debitSum: number;
  creditSum: number;
  currencyExponent: number;
  currency: string;
  isDisabled: boolean;
}) {
  const balanced = debitSum === creditSum;
  return (
    <div className="flex max-w-[1300px] flex-row justify-between">
      <div className="flex w-1/6">
        <div className="ml-2.5 font-medium text-gray-500">
          Total&nbsp;({currency}) &nbsp;
        </div>
      </div>
      <div className="flex w-1/6">
        <SumCurrencyFormat
          className={`font-medium ${!balanced ? "text-red-500" : ""} ml-2.5`}
          sum={debitSum}
          currency={currency}
          exponent={currencyExponent}
          isDisabled={isDisabled}
        />
      </div>
      <div className="flex w-1/6">
        <SumCurrencyFormat
          className={`font-medium ${!balanced ? "text-red-500" : ""} ml-2.5`}
          sum={creditSum}
          currency={currency}
          exponent={currencyExponent}
          isDisabled={isDisabled}
        />
      </div>
      <div className="flex w-1/2" />
    </div>
  );
}

function CurrencyRowForEntriesWithoutMetadata({
  debitSum,
  creditSum,
  currencyExponent,
  currency,
  isDisabled,
}: {
  debitSum: number;
  creditSum: number;
  currencyExponent: number;
  currency: string;
  isDisabled: boolean;
}) {
  const balanced = debitSum === creditSum;
  return (
    <div className="flex max-w-[1300px] flex-row justify-between">
      <div className="flex basis-1/3 font-medium text-gray-500">
        <div className="ml-2.5 font-medium text-gray-500">
          Total&nbsp;({currency}) &nbsp;
        </div>
      </div>
      <div className="flex basis-1/3">
        <SumCurrencyFormat
          className={`font-medium ${!balanced ? "text-red-500" : ""} ml-2.5`}
          sum={debitSum}
          currency={currency}
          exponent={currencyExponent}
          isDisabled={isDisabled}
        />
      </div>
      <div className="flex basis-1/3">
        <SumCurrencyFormat
          className={`font-medium ${!balanced ? "text-red-500" : ""} ml-2.5`}
          sum={creditSum}
          currency={currency}
          exponent={currencyExponent}
          isDisabled={isDisabled}
        />
      </div>
      {!isDisabled && <div className="flex w-1/12" />}
    </div>
  );
}

export default function EntriesFormSum({
  entryCurrencySum,
  isDisabled,
  includeMetadata,
}: EntriesFormSumProps) {
  const [hideAlert, setHideAlert] = useState<boolean>(false);

  useEffect(() => {
    setHideAlert(false);
  }, [entryCurrencySum]);

  let balanced = true;
  const alertText = `Credit and debit entries must be equal ${
    Object.keys(entryCurrencySum).length > 1 ? "for each currency" : ""
  }`;

  const currencyRows = Object.keys(entryCurrencySum).map((currency) => {
    const {
      debit: debitSum,
      credit: creditSum,
      currencyExponent,
    } = entryCurrencySum[currency];

    if (debitSum === 0 && creditSum === 0) return null;
    if (debitSum !== creditSum) balanced = false;

    return includeMetadata ? (
      <CurrencyRowForEntriesWithMetadata
        debitSum={debitSum}
        creditSum={creditSum}
        currencyExponent={currencyExponent}
        currency={currency}
        isDisabled={isDisabled}
      />
    ) : (
      <CurrencyRowForEntriesWithoutMetadata
        debitSum={debitSum}
        creditSum={creditSum}
        currencyExponent={currencyExponent}
        currency={currency}
        isDisabled={isDisabled}
      />
    );
  });

  return (
    <>
      <div className="flex flex-col">{currencyRows}</div>
      <div>
        {!balanced && !hideAlert && (
          <Alert
            alertType="warning"
            className="my-2"
            onClear={(): void => setHideAlert(true)}
          >
            {alertText}
          </Alert>
        )}
      </div>
    </>
  );
}
