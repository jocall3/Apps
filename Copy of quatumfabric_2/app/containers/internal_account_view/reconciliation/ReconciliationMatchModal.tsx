import React from "react";
import { observer } from "mobx-react-lite";
import pluralize from "pluralize";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import {
  useManualUnreconcileTransactablesMutation,
  useUnreconcileTransactionMutation,
  useManuallyReconcileExpectedPaymentsMutation,
} from "~/generated/dashboard/graphqlSchema";
import { useReconSplitViewStore } from "~/app/contexts/recon-split-view-context";
import Heading from "~/common/ui-components/Heading/Heading";
import {
  Modal,
  ModalActions,
  ModalContainer,
  ModalContent,
  ModalHeader,
  ModalHeading,
  ModalTitle,
} from "~/common/ui-components/Modal/Modal";
import Button from "~/common/ui-components/Button/Button";
import { formatAmount } from "~/common/utilities/formatAmount";
import { Checkbox, FieldGroup, Icon, Label } from "~/common/ui-components";
import { FormikCurrencyInput } from "~/common/formik";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "~/common/utilities/sanitizeAmount";
import ReconciliationRangeDifference from "./ReconciliationRangeDifference";

function ReconciliationMatchModal() {
  const { data: dataStore, ui: uiStore } = useReconSplitViewStore();

  const {
    differenceBetweenSelectedItems,
    selectedExpectedPaymentRange,
    selectedTransactionTotal,
    selectedTransactionCurrencies,
    selectedUnreconciledTransactionTotal,
    selectedUnreconciledExpectedPaymentRange,
  } = dataStore;

  const { min: minDifference, max: maxDifference } =
    differenceBetweenSelectedItems;

  const decimalScale = getCurrencyDecimalScale(
    selectedTransactionCurrencies.values().next().value as string,
  );

  const selectedTransactionIsLessThanExpectedPayment =
    selectedUnreconciledTransactionTotal <
    selectedUnreconciledExpectedPaymentRange.max;

  const amountToReconcileMax = selectedTransactionIsLessThanExpectedPayment
    ? selectedUnreconciledTransactionTotal / 100
    : selectedUnreconciledExpectedPaymentRange.max / 100;

  const validateManualReason = Yup.object({
    manualReason: Yup.string().when("manualReasonRequired", {
      is: true,
      then: Yup.string().required("Manual Reason is required"),
      otherwise: Yup.string().notRequired(),
    }),
    amountToReconcile: Yup.number()
      .required("Amount to Reconcile is required")
      .moreThan(0, "Amount must be greater than 0")
      .max(
        amountToReconcileMax,
        `Amount must be less than or equal to ${formatAmount(
          amountToReconcileMax * 100,
        )}`,
      ),
  });

  const isFlatExpectedPayment =
    selectedExpectedPaymentRange.min === selectedExpectedPaymentRange.max;

  // disable partially reconcile for EP ranges where the transaction total > EP amount min
  function partiallyReconcilable(amountToReconcile: number): boolean {
    const formattedAmountToReconcile = amountToReconcile * 100;
    return (
      formattedAmountToReconcile ===
        selectedUnreconciledExpectedPaymentRange.max ||
      formattedAmountToReconcile >
        selectedUnreconciledExpectedPaymentRange.max ||
      (formattedAmountToReconcile >=
        selectedUnreconciledExpectedPaymentRange.min &&
        formattedAmountToReconcile <=
          selectedUnreconciledExpectedPaymentRange.max &&
        !selectedTransactionIsLessThanExpectedPayment)
    );
  }

  // Populate the input field with this amount to start. The user can change it afterwards.
  function initialAmountToReconcile(): number {
    const { manualMatches } = dataStore;
    if (manualMatches.length === 1 && manualMatches[0].amountToReconcile) {
      return Number(manualMatches[0].amountToReconcile);
    }
    if (selectedTransactionIsLessThanExpectedPayment) {
      return selectedUnreconciledTransactionTotal;
    }
    // if the selected transaction is more greater than the expectedPayment,
    // take the midpoint of the expectedPayment range and use that.
    return (
      (selectedUnreconciledExpectedPaymentRange.min +
        selectedUnreconciledExpectedPaymentRange.max) /
      2
    );
  }

  const [manuallyReconcileExpectedPayments] =
    useManuallyReconcileExpectedPaymentsMutation();
  const [unreconcileTransactionMutation] = useUnreconcileTransactionMutation();
  const [unreconcileTransactablesMutation] =
    useManualUnreconcileTransactablesMutation();
  const checkedPartiallyReconcile =
    dataStore.manualMatches.length > 0 &&
    !dataStore.manualMatches[0].markExpectedPaymentAsReconciled;

  function handleOnClose() {
    uiStore.setShowConfirmationModal(false);
    dataStore.setSelectedExpectedPaymentIds([]);
  }

  return (
    <Modal
      isOpen={uiStore.showConfirmationModal}
      title="Reconciliation Match Details"
      onRequestClose={handleOnClose}
    >
      <ModalContainer>
        <ModalHeader className="border-none">
          <ModalHeading>
            <ModalTitle>
              <Heading level="h3" size="l">
                Reconciliation Details
              </Heading>
              <ReconciliationRangeDifference
                min={minDifference}
                max={maxDifference}
              />
            </ModalTitle>
          </ModalHeading>
          <ModalActions>
            <Button onClick={handleOnClose} buttonType="text">
              <Icon
                iconName="clear"
                color="currentColor"
                className="text-gray-500"
                size="l"
              />
            </Button>
          </ModalActions>
        </ModalHeader>
        <ModalContent className="-mt-4">
          <Formik
            initialValues={{
              manualReason: "",
              manualReasonRequired: false,
              amountToReconcile: initialAmountToReconcile() / 100.0,
              currency: selectedTransactionCurrencies.values().next()
                .value as string,
            }}
            onSubmit={(values, actions) => {
              uiStore.setLoading(true);
              const {
                selectedTransactionIds: transactionIds,
                selectedExpectedPaymentIds: expectedPaymentIds,
                manualMatches,
                setManualMatches,
              } = dataStore;

              const onUndo = () => {
                const hasManyExpectedPayments = expectedPaymentIds.length > 1;

                if (hasManyExpectedPayments) {
                  dataStore.undoTransactionReconciliation(
                    unreconcileTransactionMutation,
                  );
                  // void undoTransactionReconciliation(transactionIds[0]);
                }

                dataStore.undoExpectedPaymentReconciliation(
                  unreconcileTransactablesMutation,
                );

                setManualMatches(manualMatches);
              };

              const onSuccess = () => {
                const toastText = `Successfully reconciled ${
                  transactionIds.length
                } ${pluralize("transaction", transactionIds.length)} and ${
                  expectedPaymentIds.length
                } Expected ${pluralize("Payment", expectedPaymentIds.length)}.`;

                dataStore.setToast({
                  status: "success",
                  text: toastText,
                  undoAction: onUndo,
                  durationSeconds: 10,
                });
                uiStore.reset();
                dataStore.reset();
                dataStore.setRefresh();
              };

              const onError = () => {
                uiStore.setLoading(false);
                uiStore.setShowConfirmationModal(false);
              };

              void dataStore.reconcileExpectedPayments(
                manuallyReconcileExpectedPayments,
                onSuccess,
                onError,
              );
              actions.setSubmitting(false);
            }}
            validationSchema={validateManualReason}
            enableReinitialize
          >
            {({ isSubmitting, setFieldTouched, isValid, values }) => (
              <Form>
                <div className="rounded-md border p-4">
                  <div>
                    <div className="grid grid-flow-row grid-cols-3 gap-2 text-left">
                      <div className="col-span-1" />
                      <div>Amount</div>
                      <div>Unreconciled</div>

                      {/* bank transactions */}
                      <div className="font-medium">Bank Transaction</div>
                      <div>{formatAmount(selectedTransactionTotal)}</div>
                      <div>
                        {formatAmount(selectedUnreconciledTransactionTotal)}
                      </div>

                      {/* expected payments */}
                      <div className="font-medium">Expected Payment</div>
                      <div>
                        {selectedExpectedPaymentRange.min &&
                          selectedExpectedPaymentRange.max && (
                            <div>
                              {isFlatExpectedPayment
                                ? formatAmount(selectedExpectedPaymentRange.min)
                                : `${formatAmount(
                                    selectedExpectedPaymentRange.min,
                                  )}-${formatAmount(
                                    selectedExpectedPaymentRange.max,
                                  )}`}
                            </div>
                          )}
                      </div>
                      <div>
                        {selectedUnreconciledExpectedPaymentRange.min &&
                          selectedUnreconciledExpectedPaymentRange.max && (
                            <div>
                              {isFlatExpectedPayment
                                ? formatAmount(
                                    selectedUnreconciledExpectedPaymentRange.min,
                                  )
                                : `${formatAmount(
                                    selectedUnreconciledExpectedPaymentRange.min,
                                  )}-${formatAmount(
                                    selectedUnreconciledExpectedPaymentRange.max,
                                  )}`}
                            </div>
                          )}
                      </div>
                    </div>
                    <div className="my-4 border-t border-gray-100" />
                    <div className="flex flex-row justify-between">
                      <div className="text-gray-800">Amount to Reconcile</div>
                      <div className="flex flex-col">
                        <FieldGroup>
                          <Label />
                          <Field
                            id="amountToReconcile"
                            name="amountToReconcile"
                            className="h-8 flex-grow rounded-sm border border-border-default px-2 py-1 text-right placeholder-gray-600 outline-none hover:border-gray-300 focus:border-l focus:border-blue-500 disabled:bg-gray-100"
                            component={FormikCurrencyInput}
                            onChange={(value: string) => {
                              setFieldTouched("amountToReconcile", true, true)
                                .then(() => {
                                  const amount = sanitizeAmount(
                                    value,
                                    decimalScale,
                                  );
                                  const { min, max } =
                                    selectedUnreconciledExpectedPaymentRange;
                                  const markAsPartiallyReconciled =
                                    amount < min ||
                                    (amount >= min && amount <= max);

                                  dataStore.updateManualMatch(0, {
                                    amountToReconcile: amount,
                                    markExpectedPaymentAsReconciled:
                                      !markAsPartiallyReconciled,
                                  });
                                })
                                .catch(() => {
                                  // Handle the error from the promise
                                });
                            }}
                            onBlur={() => {
                              setFieldTouched("amountToReconcile", true, true)
                                .then(() => {
                                  const amount = values.amountToReconcile * 100;
                                  const { min, max } =
                                    selectedUnreconciledExpectedPaymentRange;
                                  const markAsPartiallyReconciled =
                                    amount < min ||
                                    (amount >= min && amount <= max);

                                  dataStore.updateManualMatch(0, {
                                    amountToReconcile: amount,
                                    markExpectedPaymentAsReconciled:
                                      !markAsPartiallyReconciled,
                                  });
                                })
                                .catch(() => {
                                  // Handle the error from the promise
                                });
                            }}
                          />
                        </FieldGroup>
                        <span className="mt-1 text-right text-xs text-text-muted">
                          {values.amountToReconcile ? (
                            <div
                              className={
                                values.amountToReconcile > amountToReconcileMax
                                  ? "text-red-500"
                                  : ""
                              }
                            >
                              {formatAmount(
                                (amountToReconcileMax -
                                  values.amountToReconcile) *
                                  100,
                              )}{" "}
                              Available
                            </div>
                          ) : (
                            <div className="text-red-500">
                              Amount is required
                            </div>
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                {dataStore.errorMessage && (
                  <div className="mt-4 text-red-500">
                    {dataStore.errorMessage}
                  </div>
                )}
                <div className="mt-4">
                  <FieldGroup direction="left-to-right">
                    <Checkbox
                      id="partially-reconcile-expected-payment"
                      checked={checkedPartiallyReconcile}
                      onChange={(value: boolean) => {
                        const current = dataStore.manualMatches[0];
                        dataStore.updateManualMatch(0, {
                          ...current,
                          markExpectedPaymentAsReconciled: !value,
                        });
                      }}
                      disabled={partiallyReconcilable(values.amountToReconcile)}
                    />
                    <Label className="text-sm">
                      Mark Expected Payment as Partially Reconciled.
                    </Label>
                  </FieldGroup>
                </div>
                <div className="mt-4 flex gap-4">
                  <Button
                    id="reconcile-items-button"
                    buttonType="primary"
                    isSubmit
                    disabled={
                      !isValid || isSubmitting || !!dataStore.errorMessage
                    }
                    className="w-full"
                  >
                    {uiStore.loading ? "Reconciling..." : "Reconcile"}
                  </Button>
                </div>
              </Form>
            )}
          </Formik>
        </ModalContent>
      </ModalContainer>
    </Modal>
  );
}

export default observer(ReconciliationMatchModal);
