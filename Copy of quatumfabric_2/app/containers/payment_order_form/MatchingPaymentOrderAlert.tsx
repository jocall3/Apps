import { useFormikContext } from "formik";
import React, { useCallback, useEffect } from "react";
import { debounce, isNil } from "lodash";
import { FormValues } from "../../constants/payment_order_form";
import { Alert } from "../../../common/ui-components";
import {
  PaymentDirectionEnum,
  usePaymentOrdersMatchingLazyQuery,
} from "../../../generated/dashboard/graphqlSchema";
import sanitizeAmount, {
  getCurrencyDecimalScale,
} from "../../../common/utilities/sanitizeAmount";

interface MatchingPaymentOrderAlertProps {
  sourcePaymentOrderId: string | null;
  isEditForm: boolean;
}

function MatchingPaymentOrderAlert({
  sourcePaymentOrderId,
  isEditForm,
}: MatchingPaymentOrderAlertProps) {
  const {
    values: {
      amount,
      originatingAccountId,
      receivingAccountId,
      paymentType,
      priority,
      effectiveDate,
      currency,
      direction,
    },
  } = useFormikContext<FormValues>();

  const [getMatchingPaymentOrdersInternal, { data }] =
    usePaymentOrdersMatchingLazyQuery();
  const matchingPaymentOrder = data?.paymentOrdersMatching;

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const getMatchingPaymentOrders = useCallback(
    debounce(
      (
        amountValue: number | string,
        selectedPaymentType: string,
        selectedPriority: string,
        originating: string,
        receiving: string,
        effectiveDateValue: string | null,
        currencyValue: string,
        directionValue: PaymentDirectionEnum,
      ) => {
        void getMatchingPaymentOrdersInternal({
          variables: {
            amount: sanitizeAmount(
              amountValue,
              getCurrencyDecimalScale(currencyValue),
            ),
            paymentType: selectedPaymentType,
            priority: selectedPriority,
            direction: directionValue,
            currency: currencyValue,
            originatingAccountId: originating,
            receivingEntityId: receiving,
            effectiveDate: effectiveDateValue,
          },
        });
      },
      1000,
    ),
    [],
  );
  useEffect(() => {
    const directionValue =
      direction === "credit"
        ? PaymentDirectionEnum.Credit
        : PaymentDirectionEnum.Debit;

    if (
      originatingAccountId &&
      receivingAccountId &&
      !isNil(amount) &&
      paymentType &&
      priority &&
      direction &&
      currency &&
      sourcePaymentOrderId == null &&
      !isEditForm
    ) {
      getMatchingPaymentOrders(
        amount,
        paymentType,
        priority,
        originatingAccountId,
        receivingAccountId,
        effectiveDate,
        currency,
        directionValue,
      );
    }
  }, [
    getMatchingPaymentOrders,
    paymentType,
    priority,
    originatingAccountId,
    receivingAccountId,
    effectiveDate,
    amount,
    direction,
    currency,
    sourcePaymentOrderId,
    isEditForm,
  ]);

  if (!matchingPaymentOrder) return null;

  return (
    <Alert className="mx-6 mb-4" alertType="warning">
      A Payment Order with similar attributes already exists, click{" "}
      <a
        href={`/payment_orders/${matchingPaymentOrder?.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-text-default underline"
      >
        here
      </a>{" "}
      to view that payment order.
    </Alert>
  );
}

export default MatchingPaymentOrderAlert;
