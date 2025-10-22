import React, { useEffect, useState } from "react";
import { connect, useFormikContext, Field } from "formik";
import { Heading, Label, Button } from "../../../common/ui-components";
import {
  FormikLedgerAsyncSelect,
  FormikErrorMessage,
  FormikInputField,
} from "../../../common/formik";
import Entries, {
  invalidEntriesError,
} from "../ledger_transaction_form/Entries";
import {
  calculateInitialCurrencySum,
  makeBlankLedgerEntry,
} from "../ledger_transaction_form/utilities";
import MetadataInput from "../../components/MetadataInput";
import { FormValues } from "../../constants/payment_order_form";
import { sanitizeMetadata } from "../payment_order_form/PaymentOrderCreateUtils";

interface EmbeddedLedgerTransactionFormProps {
  saveFields: () => void;
  isEdit: boolean;
}

function EmbeddedLedgerTransactionForm({
  saveFields,
  isEdit,
}: EmbeddedLedgerTransactionFormProps) {
  const { values, setFieldValue } = useFormikContext<FormValues>();
  const {
    ledger,
    ledgerTransactionDescription,
    ledgerEntries,
    savedLedgerEntries,
    metadata,
    ledgerTransactionMetadata,
  } = values;
  const [selectedLedger, setSelectedLedger] = useState<string | undefined>(
    undefined,
  );

  const saveButtonDisabled =
    invalidEntriesError({
      entries: ledgerEntries,
      initialEntries: savedLedgerEntries,
    }) !== null;

  useEffect(() => {
    const addTwoBlankEntries = () => {
      void setFieldValue("ledgerEntries", [
        makeBlankLedgerEntry(),
        makeBlankLedgerEntry(),
      ]);
    };

    if (selectedLedger == null) {
      setSelectedLedger(ledger?.value);
      if (ledgerEntries.length === 0) {
        addTwoBlankEntries();
      }
    } else if (selectedLedger !== ledger?.value) {
      setSelectedLedger(ledger?.value);
      addTwoBlankEntries();
    }
  }, [ledger, selectedLedger, ledgerEntries, setFieldValue]);

  function removeEmptyValues(o: Record<string, string>) {
    return Object.fromEntries(
      Object.entries(o).filter(([, v]) => v != null && v !== ""),
    );
  }

  return (
    <div id="embeddedLedgerTransactionForm">
      <div className="flex flex-row justify-between">
        <Heading level="h2" size="xl">
          {isEdit ? "Edit" : "Add"} Ledger Transaction
        </Heading>
        <Button
          buttonType="primary"
          buttonHeight="medium"
          disabled={saveButtonDisabled}
          onClick={() => {
            void setFieldValue("savedLedger", ledger);
            void setFieldValue(
              "savedLedgerTransactionDescription",
              ledgerTransactionDescription,
            );
            void setFieldValue("savedLedgerEntries", ledgerEntries);
            void setFieldValue(
              "savedLedgerTransactionMetadata",
              removeEmptyValues(ledgerTransactionMetadata || {}),
            );
            saveFields();
          }}
        >
          Save
        </Button>
      </div>
      <div className="mb-4 mt-3">
        <Label id="ledger" className="pb-2 text-sm font-normal text-gray-800">
          Ledger
        </Label>
        <FormikLedgerAsyncSelect />
        <FormikErrorMessage name="ledger" />
      </div>
      <div className="pb-4">
        <div className="flex flex-row items-center pb-2">
          <Label
            id="ledgerTransactionDescription"
            className="text-sm font-normal text-gray-800"
          >
            Description
          </Label>
          <span className="pl-2 text-xs font-normal text-text-muted">
            Optional
          </span>
        </div>
        <Field
          id="ledgerTransactionDescription"
          name="ledgerTransactionDescription"
          component={FormikInputField}
        />
      </div>
      {ledger && (
        <div className="mb-2 mt-2">
          <Entries
            ledgerEntryKey="ledgerEntries"
            ledgerId={selectedLedger || ""}
            initialEntryCurrencySum={calculateInitialCurrencySum(ledgerEntries)}
            initialEntriesMetadata={[]}
            includeMetadata={false}
          />
        </div>
      )}
      <div>
        <div className="pb-2">
          <Label
            id="ledgerTransactionMetadata"
            className="text-sm font-normal text-gray-800"
          >
            Metadata
          </Label>
          <div className="pt-2 text-xs font-normal text-text-muted">
            Metadata is initialized to the associated payment object’s metadata.
          </div>
        </div>
        <MetadataInput
          onChange={(value) => {
            void setFieldValue("ledgerTransactionMetadata", value);
          }}
          resource="ledger_transaction"
          initialValues={
            Object.keys(ledgerTransactionMetadata || {}).length
              ? ledgerTransactionMetadata
              : sanitizeMetadata(metadata)
          }
          hideLabel
          inlineAddButton
        />
      </div>
    </div>
  );
}

export default connect(EmbeddedLedgerTransactionForm);
