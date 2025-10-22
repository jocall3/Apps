import React, { SetStateAction, Dispatch } from "react";
import ReactTooltip from "react-tooltip";
import { FormikProps } from "formik";
import {
  FormValues,
  LedgerEntry,
  EntryPair,
} from "../../../constants/ledger_transaction_form";
import { formatAmount } from "../utilities";
import { CurrencyInput, Input } from "../../../../common/ui-components";
import sanitizeAmount from "../../../../common/utilities/sanitizeAmount";

interface EntryInputProps {
  ledgerEntryKey: string;
  direction: string;
  index: number;
  form: FormikProps<FormValues>;
  setEntryCurrencySum: React.Dispatch<
    React.SetStateAction<Record<string, EntryPair>>
  >;
  entryCurrencySum: Record<string, EntryPair>;
  ledgerEntry: LedgerEntry;
  isDisabled: boolean;
}

const addSum = (
  setEntryCurrencySum: Dispatch<SetStateAction<Record<string, EntryPair>>>,
  entryCurrencySum: Record<string, EntryPair>,
  ledgerEntry: LedgerEntry,
  newAmount: number,
  directionOverride?: string,
) => {
  const newSum = { ...entryCurrencySum };
  const tempSum =
    ledgerEntry.currency in newSum
      ? newSum[ledgerEntry.currency]
      : { credit: 0, debit: 0, currencyExponent: ledgerEntry.currencyExponent };
  const sanitizedOldAmount = Number(
    Number.isNaN(ledgerEntry.amount) ? 0 : ledgerEntry.amount,
  );
  const direction = directionOverride ?? ledgerEntry.direction;
  if (direction === "debit") {
    tempSum.debit = tempSum.debit - sanitizedOldAmount + newAmount;
  } else {
    tempSum.credit = tempSum.credit - sanitizedOldAmount + newAmount;
  }
  newSum[ledgerEntry.currency] = tempSum;

  setEntryCurrencySum(newSum);
};

function DisabledCurrencyInput({
  ledgerEntryKey,
  index,
  direction,
  amount,
  currency,
  currencyExponent,
}: {
  ledgerEntryKey: string;
  index: number;
  direction: string;
  amount: number;
  currency: string;
  currencyExponent: number;
}) {
  return (
    <div>
      <Input
        name={`${ledgerEntryKey}[${index}].${direction}`}
        id={`${ledgerEntryKey}[${index}].${direction}`}
        disabled
        suffixBox={
          <span
            className="absolute bottom-px right-px top-px max-w-[75px] truncate bg-gray-25 px-2 py-1 text-sm text-gray-400"
            data-tip={currency}
          >
            {currency}
            {/*
             * We allow 21-character custom currencies.
             * Display the whole custom currency via tooltip if it is truncated.
             */}
            <ReactTooltip />
          </span>
        }
        placeholder=""
        /*
         * If there is no amount yet, set value to " " so that NaN is not displayed.
         * If there is an amount, set value to the formatted amount.
         */
        value={amount ? formatAmount(amount, currencyExponent) : " "}
        onChange={() => {}}
      />
    </div>
  );
}

export default function EntryInputBox({
  ledgerEntryKey,
  direction,
  index,
  form,
  ledgerEntry,
  setEntryCurrencySum,
  entryCurrencySum,
  isDisabled,
}: EntryInputProps) {
  const { amount, currency, currencyExponent, ledgerAccountId } = ledgerEntry;

  const canWrite =
    ledgerAccountId !== "" &&
    (ledgerEntry.direction === direction ||
      Number.isNaN(amount) ||
      ledgerEntry.amount === 0);
  const hasValue = ledgerEntry.direction === direction && !Number.isNaN(amount);

  return isDisabled || !canWrite ? (
    <DisabledCurrencyInput
      ledgerEntryKey={ledgerEntryKey}
      index={index}
      direction={direction}
      amount={hasValue ? amount : 0}
      currency={currency}
      currencyExponent={currencyExponent}
    />
  ) : (
    <div className="flex">
      <CurrencyInput
        name={`${ledgerEntryKey}[${index}].${direction}`}
        id={`${ledgerEntryKey}[${index}].${direction}`}
        required
        suffixBox={
          <span
            className="absolute bottom-px right-px top-px max-w-[75px] truncate bg-gray-25 px-2 py-1 text-sm text-gray-400"
            data-tip={currency}
          >
            {currency}
            {/*
             * We allow 21-character custom currencies.
             * Display the whole custom currency via tooltip if it is truncated.
             */}
            <ReactTooltip />
          </span>
        }
        decimalScale={currencyExponent}
        input={{
          value: hasValue ? formatAmount(amount, currencyExponent) : " ",
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
            const sanitizedAmount =
              e.target.value !== ""
                ? sanitizeAmount(e.target.value, currencyExponent)
                : 0;
            void form.setFieldValue(
              `${ledgerEntryKey}[${index}].direction`,
              direction,
            );
            void form.setFieldValue(
              `${ledgerEntryKey}[${index}].amount`,
              sanitizedAmount,
            );
            addSum(
              setEntryCurrencySum,
              entryCurrencySum,
              ledgerEntry,
              sanitizedAmount,
              direction,
            );
          },
        }}
      />
    </div>
  );
}
