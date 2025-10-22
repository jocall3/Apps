import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Field, Form, Formik } from "formik";
import { isEmpty, isNil, omit, reduce } from "lodash";
import * as Sentry from "@sentry/browser";
import useLedgersProductActive from "~/common/utilities/useLedgersProductActive";
import {
  FormikCurrencyInput,
  FormikDatePicker,
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "../../../../common/formik";
import FormikCounterpartyAsyncSelect from "../../../../common/formik/FormikCounterpartyAsyncSelect";
import FormikKeyValueInput, {
  FieldTypeEnum,
} from "../../../../common/formik/FormikKeyValueInput";
import {
  Button,
  Clickable,
  FieldGroup,
  FieldsRow,
  Label,
  Layout,
  LiveConfigurationView,
} from "../../../../common/ui-components";
import {
  AccountCapabilityFragment,
  ExpectedPaymentBaseInput,
  ExpectedPaymentFormQuery,
  InputMaybe,
  LineItemInput,
  TransactionViewQuery,
  useInternalAccountPaymentSelectionLazyQuery,
  useUpsertExpectedPaymentMutation,
  useLedgerTransactionAbilityQuery,
  useExpectedPaymentAccountsQuery,
} from "../../../../generated/dashboard/graphqlSchema";
import { EXPECTED_PAYMENT } from "../../../../generated/dashboard/types/resources";
import { ISO_CODES, PAYMENT_TYPE_OPTIONS } from "../../../constants";
import {
  DocumentValue,
  KeyValuePair,
  LineItemValues,
  SanitizedLineItemValues,
  EmbeddedLedgerTransaction,
} from "../../../constants/payment_order_form";
import PaymentDocumentsUpload from "../../payment_order_form/PaymentDocumentsUpload";
import EmbeddedLedgerTransactionDetails from "../../embedded_ledger_transaction_component/EmbeddedLedgerTransactionDetails";
import {
  fieldInvalid,
  sanitizeMetadata,
} from "../../payment_order_form/PaymentOrderCreateUtils";
import ExpectedPaymentLineItems from "./ExpectedPaymentLineItems";
import ExpectedPaymentFormSummary from "./ExpectedPaymentFormSummary";
import { useDispatchContext } from "../../../MessageProvider";
import {
  formatISODateTime,
  parseISOLocalDate,
} from "../../../../common/utilities/formatDate";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "../../../../common/utilities/sanitizeAmount";
import trackEvent from "../../../../common/utilities/trackEvent";
import PaymentCurrencySelect from "../../payment_order_form/PaymentCurrencySelect";
import AccountSelect from "../../AccountSelect";
import {
  LedgerEntry,
  LedgerableLedgerEntry,
} from "../../../constants/ledger_transaction_form";
import {
  EXPECTED_PAYMENT_FORM_EVENTS,
  SPLIT_RECONCILIATION_ACTIONS,
} from "../../../../common/constants/analytics";

interface ExpectedPaymentFormValues extends EmbeddedLedgerTransaction {
  direction?: string;
  internalAccount?: Record<string, string>;
  currency?: string;
  metadata?: KeyValuePair[];
  lineItems?: LineItemValues[];
  type: string;
  counterparty?: Record<string, string>;
  description?: InputMaybe<string>;
  statementDescriptor?: InputMaybe<string>;
  dateLowerBound?: string;
  dateUpperBound?: string;
  rawAmountUpperBound?: string | number;
  rawAmountLowerBound?: string | number;
  documents?: DocumentValue[];
  customIdentifiers?: KeyValuePair[];
}

const DIRECTION_OPTIONS = [
  { label: "Receiving Money (Credit)", value: "credit" },
  { label: "Being Charged (Debit)", value: "debit" },
];

function sanitizeLineItems(
  currency: string,
  lineItems: Array<LineItemValues> | undefined,
): SanitizedLineItemValues[] {
  return reduce(
    lineItems,
    (acc: SanitizedLineItemValues[], curr) => {
      const lineItemInput: SanitizedLineItemValues = {
        ...curr,
        metadata: JSON.stringify(sanitizeMetadata(curr.metadata)),
        amount: sanitizeAmount(curr.amount, getCurrencyDecimalScale(currency)),
      };
      acc.push(lineItemInput);
      return acc;
    },
    [],
  );
}

function transformLineItem(lineItem: SanitizedLineItemValues) {
  // we want to the behavior to set either the class or category
  // as we currently do in the main form
  let accountingCategory = "";
  let accountingLedgerClass = "";

  if (lineItem.accountingDetails && lineItem.accountingDetails?.length > 0) {
    accountingCategory = lineItem.accountingDetails[0].category;
    accountingLedgerClass = lineItem.accountingDetails[0].class;
  }

  let lineItemData: LineItemInput = {
    id: lineItem.id,
    amount: lineItem.amount,
    description: lineItem.description,
    metadata: lineItem.metadata,
    accountingCategory: accountingCategory || ("" as string),
    accountingLedgerClass: accountingLedgerClass || ("" as string),
  };

  if (
    isEmpty(lineItemData.accountingCategory) &&
    isEmpty(lineItemData.accountingLedgerClass)
  ) {
    lineItemData = omit(lineItemData, [
      "accountingCategory",
      "accountingLedgerClass",
    ]);
    return lineItemData;
  }

  if (isEmpty(lineItemData.accountingLedgerClass)) {
    lineItemData = omit(lineItemData, ["accountingLedgerClass"]);
  }

  if (isEmpty(lineItemData.accountingCategory)) {
    lineItemData = omit(lineItemData, ["accountingCategory"]);
  }

  if (isEmpty(lineItemData.metadata)) {
    lineItemData = omit(lineItemData, ["metadata"]);
  }

  return lineItemData;
}

function formatInitialValues(
  expectedPayment: ExpectedPaymentFormQuery["expectedPayment"],
  transaction?: TransactionViewQuery["transaction"],
  direction?: string,
  rawAmountLowerBound?: number,
) {
  if (transaction) {
    let lowerBound: string | number = "";

    if (rawAmountLowerBound) {
      lowerBound =
        rawAmountLowerBound /
        10 ** getCurrencyDecimalScale(transaction.currency);
    } else if (transaction.amountUnreconciledToExpectedPayment) {
      lowerBound =
        transaction.amountUnreconciledToExpectedPayment /
        10 ** getCurrencyDecimalScale(transaction.currency);
    }

    return {
      direction: direction || transaction?.direction || "",
      internalAccount:
        transaction?.internalAccount?.id && transaction?.accountLongName
          ? {
              label: transaction?.accountLongName,
              value: transaction?.internalAccount?.id,
            }
          : undefined,
      currency: transaction?.currency || "USD",
      type: "",
      counterparty: undefined,
      description: "",
      statementDescriptor: "",
      dateLowerBound: transaction?.asOfDate || "",
      dateUpperBound: "",
      rawAmountLowerBound: lowerBound,
      rawAmountUpperBound: "",
      metadata: [] as KeyValuePair[],
      customIdentifiers: [] as KeyValuePair[],
      lineItems: [],
      documents: [],
      ledgerEntries: [],
      savedLedgerEntries: [],
      ledgerTransactionMetadata: {},
      savedLedgerTransactionMetadata: {},
    };
  }

  return {
    direction: expectedPayment?.direction || "",
    internalAccount:
      expectedPayment?.accountId && expectedPayment?.accountLong
        ? {
            label: expectedPayment?.accountLong,
            value: expectedPayment?.accountId,
          }
        : undefined,
    currency: expectedPayment?.currency || "USD",
    type: expectedPayment?.type || "",
    counterparty:
      expectedPayment?.counterpartyId && expectedPayment?.counterpartyName
        ? {
            label: expectedPayment?.counterpartyName,
            value: expectedPayment?.counterpartyId,
          }
        : undefined,
    description: expectedPayment?.description || "",
    statementDescriptor: expectedPayment?.statementDescriptor || "",
    dateLowerBound: expectedPayment?.dateLowerBound || "",
    dateUpperBound: expectedPayment?.dateUpperBound || "",
    rawAmountLowerBound: expectedPayment?.prettyAmountLowerBound || "",
    rawAmountUpperBound: expectedPayment?.prettyAmountUpperBound || "",
    metadata: JSON.parse(expectedPayment?.metadata || "[]") as KeyValuePair[],
    customIdentifiers: (expectedPayment?.customIdentifiers
      ? JSON.parse(expectedPayment?.customIdentifiers)
      : []) as KeyValuePair[],
    lineItems: [],
    documents: [],
    ledgerEntries: [],
    savedLedgerEntries: [],
    ledgerTransactionMetadata: {},
    savedLedgerTransactionMetadata: {},
  };
}

interface EmbeddedLedgerTransactionWrapperProps {
  amountLowerBound?: string | number;
  amountUpperBound?: string | number;
  internalAccount?: Record<string, string>;
  counterparty?: Record<string, string>;
}

function EmbeddedLedgerTransactionWrapper({
  amountLowerBound,
  amountUpperBound,
  internalAccount,
  counterparty,
}: EmbeddedLedgerTransactionWrapperProps) {
  const exactAmount =
    amountLowerBound === amountUpperBound ||
    (amountLowerBound && !amountUpperBound);

  const { data } = useExpectedPaymentAccountsQuery({
    variables: {
      internalAccountId: internalAccount?.value || "",
      counterpartyId: counterparty?.value || "",
    },
    skip: !exactAmount || !internalAccount?.value || !counterparty?.value,
  });

  const internalAccountWithLedgerAccount = data?.internalAccount || null;
  const counterpartyWithLedgerAccount = data?.counterparty || null;

  return (
    <EmbeddedLedgerTransactionDetails
      amount={amountLowerBound}
      originatingLedgerAccount={counterpartyWithLedgerAccount?.ledgerAccount}
      receivingLedgerAccount={internalAccountWithLedgerAccount?.ledgerAccount}
    />
  );
}

interface ExpectedPaymentFormProps {
  isEdit: boolean;
  expectedPayment: ExpectedPaymentFormQuery["expectedPayment"];
  transaction?: TransactionViewQuery["transaction"];
  direction?: string;
  rawAmountLowerBound?: number;
  onSuccess?: () => void;
}

function ExpectedPaymentForm({
  isEdit,
  expectedPayment,
  transaction,
  direction,
  rawAmountLowerBound,
  onSuccess,
}: ExpectedPaymentFormProps) {
  const location = useLocation();
  const [toggleAmountRange, setToggleAmountRange] = useState<boolean>(false);
  const [toggleDateRange, setToggleDateRange] = useState<boolean>(false);
  const [accountCapabilities, setAccountCapabilities] = useState<
    Array<AccountCapabilityFragment> | undefined
  >(undefined);

  const trackEmbeddedLedgerTransactionCreation = () => {
    if (location.pathname === "/expected_payments/new") {
      trackEvent(
        null,
        EXPECTED_PAYMENT_FORM_EVENTS.EMBEDDED_LEDGER_TRANSACTION,
      );
    } else if (location.pathname.includes("accounts")) {
      trackEvent(
        null,
        SPLIT_RECONCILIATION_ACTIONS.EMBEDDED_LEDGER_TRANSACTION,
      );
    }
  };
  const { dispatchError, dispatchSuccess } = useDispatchContext();

  const [getInternalAccountPaymentSelectionQuery] =
    useInternalAccountPaymentSelectionLazyQuery();

  const { data: ledgerTransactionAbilityData } =
    useLedgerTransactionAbilityQuery();
  const { ledgersProductActive } = useLedgersProductActive();
  const canUpdateLedgerTransaction =
    ledgerTransactionAbilityData?.abilities?.LedgerTransaction?.canUpdate &&
    ledgersProductActive;

  const [upsertExpectedPayment] = useUpsertExpectedPaymentMutation();

  const initialValues = formatInitialValues(
    expectedPayment,
    transaction,
    direction,
    rawAmountLowerBound,
  );

  async function upsertExpectedPaymentFunc(values: ExpectedPaymentFormValues) {
    const decimalScale = getCurrencyDecimalScale(values.currency);

    let upsertExpectedPaymentInput: ExpectedPaymentBaseInput = {
      direction: values.direction,
      internalAccountId: values?.internalAccount?.value,
      currency: values?.currency,
      type: values?.type ? values.type : undefined,
      counterpartyId: values?.counterparty?.value,
      description: values?.description ? values?.description : undefined,
      statementDescriptor: values?.statementDescriptor
        ? values?.statementDescriptor
        : undefined,
      amountLowerBound: sanitizeAmount(
        values?.rawAmountLowerBound,
        decimalScale,
      ),
      amountUpperBound: values?.rawAmountUpperBound
        ? sanitizeAmount(values?.rawAmountUpperBound, decimalScale)
        : sanitizeAmount(values?.rawAmountLowerBound, decimalScale),
      documents: values?.documents,
      ...(!isNil(values.metadata)
        ? {
            metadata: JSON.stringify(
              sanitizeMetadata(values.metadata, initialValues.metadata),
            ),
          }
        : {}),
      ...(!isNil(values.customIdentifiers)
        ? {
            customIdentifiers: JSON.stringify(
              sanitizeMetadata(
                values.customIdentifiers,
                initialValues.customIdentifiers,
              ),
            ),
          }
        : {}),
      lineItems: sanitizeLineItems(values.currency || "", values.lineItems).map(
        (lineItem) => omit(transformLineItem(lineItem), "accountingDetails"),
      ),
      ledgerTransaction:
        values.savedLedgerEntries.length > 0
          ? {
              description: values.savedLedgerTransactionDescription,
              ledgerEntries: values.savedLedgerEntries.map(
                ({
                  amount,
                  direction: ledgerEntryDirection,
                  ledgerAccountId,
                }: LedgerEntry): LedgerableLedgerEntry => ({
                  amount,
                  direction: ledgerEntryDirection,
                  ledgerAccountId,
                }),
              ),
              metadata: JSON.stringify(values.savedLedgerTransactionMetadata),
            }
          : null,
    };

    if (isEdit && expectedPayment?.id) {
      upsertExpectedPaymentInput = {
        ...upsertExpectedPaymentInput,
        id: expectedPayment.id,
      };
    }

    if (values?.dateLowerBound) {
      upsertExpectedPaymentInput = {
        ...upsertExpectedPaymentInput,
        dateLowerBound: values.dateLowerBound,
      };
    }

    if (values?.dateUpperBound) {
      upsertExpectedPaymentInput = {
        ...upsertExpectedPaymentInput,
        dateUpperBound: values?.dateUpperBound
          ? values?.dateUpperBound
          : values?.dateLowerBound,
      };
    }

    try {
      const response = await upsertExpectedPayment({
        variables: {
          input: {
            input: upsertExpectedPaymentInput,
          },
        },
      });
      if (response?.data?.upsertExpectedPayment?.errors) {
        dispatchError(response?.data?.upsertExpectedPayment?.errors[0]);
      } else {
        const returnedExpectedPayment =
          response?.data?.upsertExpectedPayment?.expectedPayment;
        if (!isEdit && returnedExpectedPayment?.ledgerTransaction) {
          trackEmbeddedLedgerTransactionCreation();
        }

        dispatchSuccess(
          `The expected payment was successfully ${
            isEdit ? "updated" : "created"
          }.`,
        );

        const expectedPaymentId =
          response?.data?.upsertExpectedPayment?.expectedPayment?.id;
        if (expectedPaymentId) {
          // For Reconciliation SplitView Drawer
          if (onSuccess) {
            onSuccess();
          } else {
            window.location.href = `/expected_payments/${expectedPaymentId}`;
          }
        }
      }
    } catch (error) {
      dispatchError("Sorry, but something went wrong.");
    }
  }

  function onValidate(values: ExpectedPaymentFormValues) {
    if (
      values.rawAmountLowerBound &&
      values.rawAmountUpperBound &&
      values.rawAmountLowerBound !== values.rawAmountUpperBound
    ) {
      setToggleAmountRange(true);
    }

    if (
      values.dateLowerBound &&
      values.dateUpperBound &&
      values.dateLowerBound !== values.dateUpperBound
    ) {
      setToggleDateRange(true);
    }

    const errors = {} as {
      direction?: string;
      internalAccount?: string;
      dateUpperBound?: string;
      dateLowerBound?: string;
      rawAmountLowerBound?: string;
      rawAmountUpperBound?: string;
    };
    if (values.direction === "") {
      errors.direction = "This field is required.";
    }
    if (isEmpty(values.internalAccount)) {
      errors.internalAccount = "This field is required.";
    }
    if (toggleDateRange && values.dateUpperBound === "") {
      errors.dateUpperBound = "This field is required";
    }
    if (toggleDateRange && values.dateLowerBound === "") {
      errors.dateLowerBound = "This field is required.";
    }
    if (
      values.dateUpperBound &&
      values.dateLowerBound &&
      values.dateLowerBound > values.dateUpperBound
    ) {
      errors.dateLowerBound = "Start Date cannot be after End Date";
    }
    if (values.rawAmountLowerBound === "") {
      errors.rawAmountLowerBound = "This field is required.";
    }
    if (values.rawAmountLowerBound === 0) {
      errors.rawAmountLowerBound = "Must be greater than zero.";
    }
    if (toggleAmountRange && values.rawAmountUpperBound === "") {
      errors.rawAmountUpperBound = "This field is required.";
    }
    if (toggleAmountRange && values.rawAmountUpperBound === 0) {
      errors.rawAmountUpperBound = "Must be greater than zero.";
    }

    return errors;
  }

  const getCapabilities = (originatingAccountId: string | null) => {
    if (!isNil(originatingAccountId) && !isEmpty(originatingAccountId)) {
      getInternalAccountPaymentSelectionQuery({
        variables: { internalAccountId: originatingAccountId },
      })
        .then(({ data: internalAccountPaymentSelectionData }) => {
          if (internalAccountPaymentSelectionData?.internalAccount) {
            if (
              internalAccountPaymentSelectionData.internalAccount
                ?.accountCapabilities
            ) {
              setAccountCapabilities(
                internalAccountPaymentSelectionData.internalAccount
                  .accountCapabilities as Array<AccountCapabilityFragment>,
              );
            }
          }
        })
        .catch((err) => {
          Sentry.captureException(err);
        });
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={upsertExpectedPaymentFunc}
      validate={onValidate}
      validateOnMount
      validateOnChange
      enableReinitialize
    >
      {({ values, isSubmitting, setFieldValue, setFieldTouched }) => (
        <Form>
          <Layout
            primaryContent={
              <div>
                <FieldsRow>
                  <FieldGroup>
                    <Label>Payment Direction</Label>
                    <Field
                      name="direction"
                      component={FormikSelectField}
                      options={DIRECTION_OPTIONS}
                    />
                    <FormikErrorMessage name="direction" className="text-xs" />
                  </FieldGroup>
                  <FieldGroup>
                    <Label>Your Account</Label>
                    <Field
                      component={AccountSelect}
                      classes="w-full"
                      removeAllAccountsOption
                      name="internalAccount"
                      accountId={values.internalAccount?.value}
                      onAccountSelect={(account, accountData) => {
                        void setFieldValue(
                          "internalAccount",
                          omit(accountData, "__typename"),
                        );
                        getCapabilities(account as string);
                      }}
                    />
                    <FormikErrorMessage
                      name="internalAccount"
                      className="text-xs"
                    />
                  </FieldGroup>
                </FieldsRow>
                <FieldsRow columns={toggleAmountRange ? 3 : 2}>
                  <FieldGroup>
                    <Label>Currency</Label>
                    <Field
                      id="currency"
                      name="currency"
                      component={PaymentCurrencySelect}
                      options={ISO_CODES.map((code) => ({
                        value: code,
                        label: code,
                      }))}
                      classNamePrefix="react-select"
                      className="currency-select"
                      accountCapabilities={accountCapabilities}
                    />
                    <FormikErrorMessage name="currency" className="text-xs" />
                  </FieldGroup>
                  <FieldGroup>
                    <Label>
                      {toggleAmountRange ? "Minimum Amount" : "Amount"}
                    </Label>
                    <Field
                      id="rawAmountLowerBound"
                      name="rawAmountLowerBound"
                      component={FormikCurrencyInput}
                      onBlur={() =>
                        setFieldTouched("rawAmountLowerBound", true, true)
                      }
                      className="h-8 flex-grow rounded-sm border border-border-default px-2 py-1 text-sm placeholder-gray-600 outline-none hover:border-gray-300 focus:border-l focus:border-blue-500 disabled:bg-gray-100"
                    />
                    <div className="flex flex-row space-x-1">
                      <FormikErrorMessage
                        name="rawAmountLowerBound"
                        className="text-xs"
                      />
                      <Clickable
                        onClick={() => {
                          if (toggleAmountRange) {
                            void setFieldValue("rawAmountUpperBound", null);
                          }
                          setToggleAmountRange(!toggleAmountRange);
                        }}
                        id="use-amount-btn"
                      >
                        <span className="text-xs text-cyan-600">
                          {toggleAmountRange
                            ? "Use an exact amount"
                            : "Use an amount range"}
                        </span>
                      </Clickable>
                    </div>
                  </FieldGroup>
                  {toggleAmountRange && (
                    <FieldGroup>
                      <Label>Maximum Amount</Label>
                      <Field
                        id="rawAmountUpperBound"
                        name="rawAmountUpperBound"
                        component={FormikCurrencyInput}
                        onBlur={() =>
                          setFieldTouched("rawAmountUpperBound", true, true)
                        }
                        className="h-8 rounded-sm border border-border-default px-2 py-1 text-sm placeholder-gray-600 outline-none hover:border-gray-300 focus:border-l focus:border-blue-500 disabled:bg-gray-100"
                      />
                      <FormikErrorMessage
                        name="rawAmountUpperBound"
                        className="text-xs"
                      />
                    </FieldGroup>
                  )}
                </FieldsRow>

                <div className="flex flex-row items-center">
                  <span className="text-base font-medium">
                    Additional Matching Data
                  </span>
                </div>
                <div className="my-2 text-xs font-medium text-gray-300">
                  The information you provide in this section will help match
                  the expected payment to a corresponding transaction.
                </div>
                <hr className="my-4" />

                <FieldsRow>
                  <LiveConfigurationView
                    featureName="reconciliation/legacy_match_filters"
                    enabledView={
                      <FieldGroup>
                        <Label>Statement Description</Label>
                        <Field
                          name="statementDescriptor"
                          component={FormikInputField}
                        />
                        <FormikErrorMessage
                          name="statementDescriptor"
                          className="text-xs"
                        />
                      </FieldGroup>
                    }
                    disabledView={null}
                  />
                  <FieldGroup>
                    <Label>Type</Label>
                    <Field
                      name="type"
                      component={FormikSelectField}
                      options={PAYMENT_TYPE_OPTIONS}
                    />
                    <FormikErrorMessage name="type" className="text-sm" />
                  </FieldGroup>
                  <FieldGroup>
                    <Label>Expected Counterparty</Label>
                    <Field
                      name="counterparty"
                      component={FormikCounterpartyAsyncSelect}
                    />
                    <FormikErrorMessage
                      name="counterparty"
                      className="text-sm"
                    />
                  </FieldGroup>
                </FieldsRow>
                <FieldsRow>
                  <FieldGroup>
                    <Label>
                      {toggleDateRange
                        ? "Expected Start Date"
                        : "Expected Date"}
                    </Label>
                    <Field
                      name="dateLowerBound"
                      component={FormikDatePicker}
                      dateFormatter={formatISODateTime}
                      dateParser={parseISOLocalDate}
                    />
                    <div className="flex flex-row space-x-1">
                      <FormikErrorMessage
                        name="dateLowerBound"
                        className="text-xs"
                      />
                      <Clickable
                        onClick={() => {
                          if (toggleDateRange) {
                            void setFieldValue("dateUpperBound", null);
                          }
                          setToggleDateRange(!toggleDateRange);
                        }}
                        id="use-date-btn"
                      >
                        <span className="text-xs text-cyan-600">
                          {toggleDateRange
                            ? "Use an exact date"
                            : "Use a date range"}
                        </span>
                      </Clickable>
                    </div>
                  </FieldGroup>
                  {toggleDateRange && (
                    <FieldGroup>
                      <Label>Expected End Date</Label>
                      <Field
                        name="dateUpperBound"
                        component={FormikDatePicker}
                        dateFormatter={formatISODateTime}
                        dateParser={parseISOLocalDate}
                      />
                      <FormikErrorMessage
                        name="dateUpperBound"
                        className="text-xs"
                      />
                    </FieldGroup>
                  )}
                </FieldsRow>
                <FieldsRow columns={1}>
                  <FormikKeyValueInput
                    fieldType={FieldTypeEnum.CustomIdentifiers}
                    fieldInvalid={fieldInvalid}
                    resource={EXPECTED_PAYMENT}
                  />
                </FieldsRow>

                <div className="flex flex-row items-center">
                  <span className="text-base font-medium">
                    Internal Information
                  </span>
                </div>
                <div className="my-2 text-xs font-medium text-gray-300">
                  The information you provide in this section is for internal
                  usage. It does not affect how the expected payment is matched.
                </div>
                <hr className="my-4" />

                <FieldsRow>
                  <FieldGroup>
                    <Label>Internal Description</Label>
                    <Field name="description" component={FormikInputField} />
                    <FormikErrorMessage
                      name="description"
                      className="text-sm"
                    />
                  </FieldGroup>
                </FieldsRow>

                <FieldsRow columns={1}>
                  <FormikKeyValueInput
                    fieldType={FieldTypeEnum.Metadata}
                    fieldInvalid={fieldInvalid}
                    resource={EXPECTED_PAYMENT}
                  />
                </FieldsRow>

                {!isEdit && canUpdateLedgerTransaction && (
                  <FieldsRow columns={1}>
                    <EmbeddedLedgerTransactionWrapper
                      amountLowerBound={values.rawAmountLowerBound}
                      amountUpperBound={values.rawAmountUpperBound}
                      internalAccount={values.internalAccount}
                      counterparty={values.counterparty}
                    />
                  </FieldsRow>
                )}

                <FieldsRow columns={1}>
                  {isEdit ? null : (
                    <ExpectedPaymentLineItems
                      fieldInvalid={() => false}
                      isEditForm={false}
                    />
                  )}
                </FieldsRow>

                <FieldsRow columns={1}>
                  {isEdit ? null : <PaymentDocumentsUpload />}
                </FieldsRow>
              </div>
            }
            secondaryContent={
              transaction ? (
                <div className="flex justify-end py-4">
                  <Button
                    id="create-expected-payment-btn"
                    buttonType="primary"
                    isSubmit
                    disabled={isSubmitting}
                  >
                    {isEdit ? "Save Changes" : "Create Expected Payment"}
                  </Button>
                </div>
              ) : (
                <div>
                  <ExpectedPaymentFormSummary
                    direction={values.direction}
                    from={values.internalAccount}
                    to={values.counterparty}
                    type={values.type}
                    currency={values.currency}
                    lowerBoundAmount={
                      values.rawAmountLowerBound
                        ? values.rawAmountLowerBound
                        : undefined
                    }
                    upperBoundAmount={
                      values.rawAmountUpperBound
                        ? values.rawAmountUpperBound
                        : undefined
                    }
                    lowerBoundDate={values.dateLowerBound}
                    upperBoundDate={values.dateUpperBound}
                    isEdit={isEdit}
                    isSubmitting={isSubmitting}
                  />
                </div>
              )
            }
          />
        </Form>
      )}
    </Formik>
  );
}

export default ExpectedPaymentForm;
