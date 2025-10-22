import React, { useEffect, useState, useCallback } from "react";
import { connect, useFormikContext } from "formik";
import { cn } from "~/common/utilities/cn";
import {
  useLedgersHomeQuery,
  useGenerateLedgerTransactionQuery,
  LedgerEntry as LedgerEntryNode,
} from "../../../generated/dashboard/graphqlSchema";
import EmbeddedLedgerTransactionForm from "./EmbeddedLedgerTransactionForm";
import {
  Drawer,
  Button,
  Icon,
  Label,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  FormSurface,
  Input,
} from "../../../common/ui-components";
import DrawerState from "../../../common/ui-components/Drawer/DrawerState";
import { INITIAL_PAGINATION } from "../../components/EntityTableView";
import { FormValues, LedgerAccount } from "../../constants/payment_order_form";
import { LedgerEntry } from "../../constants/ledger_transaction_form";
import Entries from "../ledger_transaction_form/Entries";
import {
  calculateInitialCurrencySum,
  translateEntries,
} from "../ledger_transaction_form/utilities";
import { sanitizeMetadata } from "../payment_order_form/PaymentOrderCreateUtils";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "../../../common/utilities/sanitizeAmount";

interface EmbeddedLedgerTransactionDetailsProps {
  amount?: string | number;
  originatingLedgerAccount?: LedgerAccount | null;
  receivingLedgerAccount?: LedgerAccount | null;
}

function embeddedLedgerTransactionFormHelper(
  toggleIsOpen: () => void,
  setPrefillingEnabled: (boolean) => void,
  isEdit: boolean,
) {
  return (
    <EmbeddedLedgerTransactionForm
      saveFields={() => {
        toggleIsOpen();
        setPrefillingEnabled(false);
      }}
      isEdit={isEdit}
    />
  );
}

function LedgerTransactionCard({
  ledger,
  ledgerTransactionDescription,
  ledgerEntries,
}: {
  ledger?: { label: string; value: string };
  ledgerTransactionDescription?: string;
  ledgerEntries: LedgerEntry[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <Label>{ledger?.label}</Label>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {ledgerTransactionDescription && (
          <div className="pb-2">
            <div className="mb-2">
              <Label>Description</Label>
            </div>
            <Input
              id="ledgerTransactionDescription"
              name="ledgerTransactionDescription"
              placeholder=""
              disabled
              value={ledgerTransactionDescription}
              onChange={() => {}}
            />
          </div>
        )}
        <Entries
          ledgerEntryKey="savedLedgerEntries"
          ledgerId={ledger?.value || ""}
          initialEntryCurrencySum={calculateInitialCurrencySum(ledgerEntries)}
          initialEntriesMetadata={[]}
          includeMetadata={false}
          editable={false}
        />
      </CardContent>
    </Card>
  );
}

function EmbeddedLedgerTransactionDetails({
  amount,
  originatingLedgerAccount,
  receivingLedgerAccount,
}: EmbeddedLedgerTransactionDetailsProps) {
  const { data } = useLedgersHomeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });
  const [prefillingEnabled, setPrefillingEnabled] = useState<boolean>(true);
  const {
    values: {
      currency,
      direction,
      savedLedger,
      savedLedgerEntries,
      savedLedgerTransactionDescription,
      metadata,
      statementDescriptor,
    },
    setFieldValue,
  } = useFormikContext<FormValues>();

  const clearAllSavedLedgerFields = useCallback(() => {
    void setFieldValue("savedLedger", undefined);
    void setFieldValue("savedLedgerTransactionDescription", undefined);
    void setFieldValue("savedLedgerEntries", []);
    void setFieldValue("savedLedgerTransactionMetadata", {});

    void setFieldValue("ledger", undefined);
    void setFieldValue("ledgerTransactionDescription", undefined);
    void setFieldValue("ledgerEntries", []);
    void setFieldValue("ledgerTransactionMetadata", sanitizeMetadata(metadata));
  }, [setFieldValue, metadata]);

  const autoLedgerPaymentOrder =
    originatingLedgerAccount != null && receivingLedgerAccount != null;
  const { loading: generatedLtLoading, data: generatedLtData } =
    useGenerateLedgerTransactionQuery({
      variables: {
        originatingLedgerAccountId: originatingLedgerAccount?.id ?? "",
        receivingLedgerAccountId: receivingLedgerAccount?.id ?? "",
        amount: sanitizeAmount(amount, getCurrencyDecimalScale(currency)),
        direction: direction === "" ? "credit" : direction,
        description: statementDescriptor,
      },
      skip: !autoLedgerPaymentOrder,
    });

  const generatedLedgerTransaction = generatedLtData?.ledgerTransactionTemplate;

  const mustAutoLedger =
    autoLedgerPaymentOrder && generatedLedgerTransaction && !generatedLtLoading;

  useEffect(() => {
    setPrefillingEnabled(autoLedgerPaymentOrder !== undefined);
  }, [
    originatingLedgerAccount,
    receivingLedgerAccount,
    setPrefillingEnabled,
    autoLedgerPaymentOrder,
  ]);

  useEffect(() => {
    const updateSavedLt = () => {
      if (!generatedLedgerTransaction?.ledgerEntryTemplates) return;

      const { ledgerEntryTemplates: generatedEntries, description } =
        generatedLedgerTransaction;
      const prefilledLedger = generatedEntries[0].ledgerAccount.ledger;

      void setFieldValue("ledger", {
        label: prefilledLedger.name,
        value: prefilledLedger.id,
      });
      void setFieldValue("savedLedger", {
        label: prefilledLedger.name,
        value: prefilledLedger.id,
      });

      void setFieldValue("ledgerTransactionDescription", description);
      void setFieldValue("savedLedgerTransactionDescription", description);

      const entries = translateEntries(
        generatedEntries as Array<LedgerEntryNode>,
      );
      void setFieldValue("ledgerEntries", entries);
      void setFieldValue("savedLedgerEntries", entries);
    };

    if (mustAutoLedger) {
      if (prefillingEnabled) {
        if (generatedLedgerTransaction.ledgerEntryTemplates.length > 0) {
          updateSavedLt();
        } else if (savedLedgerEntries.length > 0) {
          clearAllSavedLedgerFields();
        }
      } else if (savedLedgerEntries.length === 0) {
        setPrefillingEnabled(true);
        updateSavedLt();
      }
    }
  }, [
    clearAllSavedLedgerFields,
    setFieldValue,
    mustAutoLedger,
    savedLedgerEntries.length,
    generatedLedgerTransaction,
    prefillingEnabled,
  ]);

  const [ledgerTransactionHeaderTag, setLedgerTransactionHeaderTag] =
    useState<string>("Optional");
  const [showClearButton, setShowClearButton] = useState<boolean>(true);

  useEffect(() => {
    if (generatedLtLoading) {
      return;
    }

    setShowClearButton(!mustAutoLedger && savedLedgerEntries.length > 0);
    if (mustAutoLedger) {
      if (prefillingEnabled) {
        setLedgerTransactionHeaderTag("Automatically defined");
      } else {
        setLedgerTransactionHeaderTag("Manually defined");
      }
    } else {
      setLedgerTransactionHeaderTag("Optional");
    }
  }, [
    mustAutoLedger,
    savedLedgerEntries.length,
    generatedLtLoading,
    prefillingEnabled,
    setLedgerTransactionHeaderTag,
    setShowClearButton,
  ]);

  if (!data || data?.ledgers?.edges?.length === 0) return null;

  return (
    <FormSurface
      customButton={
        <div className="flex gap-2">
          {showClearButton && (
            <Button
              className="font-medium"
              buttonHeight="extra-small"
              onClick={() => {
                clearAllSavedLedgerFields();
              }}
            >
              <Icon iconName="add_to_trash" size="s" />
              Clear
            </Button>
          )}
          <Drawer
            trigger={
              <Button className="font-medium" buttonHeight="extra-small">
                {savedLedgerEntries.length > 0 ? (
                  <>
                    <Icon iconName="edit" size="s" />
                    Edit
                  </>
                ) : (
                  <>
                    <Icon iconName="add" />
                    Add
                  </>
                )}
              </Button>
            }
          >
            {({ toggleIsOpen }: { toggleIsOpen: () => void }) => {
              if (DrawerState.isDrawerOpen) {
                DrawerState.hideDrawer();
              }
              return embeddedLedgerTransactionFormHelper(
                toggleIsOpen,
                setPrefillingEnabled,
                savedLedgerEntries.length > 0,
              );
            }}
          </Drawer>
        </div>
      }
      customOptional={ledgerTransactionHeaderTag}
      heading="Ledger Transaction"
      id="embeddedLedgerTransactionDetails"
      initialShowFormFields
    >
      <div className={cn(savedLedgerEntries.length > 0 && "pt-4")}>
        {savedLedgerEntries.length > 0 && (
          <LedgerTransactionCard
            ledger={savedLedger}
            ledgerTransactionDescription={savedLedgerTransactionDescription}
            ledgerEntries={savedLedgerEntries}
          />
        )}
      </div>
    </FormSurface>
  );
}

export default connect(EmbeddedLedgerTransactionDetails);
