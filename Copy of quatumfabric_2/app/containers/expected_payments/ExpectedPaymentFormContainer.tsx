import React from "react";
import { useParams } from "react-router-dom";
import { MTContainer } from "../../../common/ui-components";
import ExpectedPaymentForm from "./form/ExpectedPaymentForm";
import {
  useExpectedPaymentFormQuery,
  useTransactionViewQuery,
} from "../../../generated/dashboard/graphqlSchema";

interface ExpectedPaymentFormContainerProps {
  transactionId?: string;
  direction?: string;
  rawAmountLowerBound?: number;
  onSuccess?: () => void;
}

function ExpectedPaymentFormContainer({
  transactionId,
  direction,
  rawAmountLowerBound,
  onSuccess,
}: ExpectedPaymentFormContainerProps) {
  const { expected_payment_id: expectedPaymentId } = useParams<{
    expected_payment_id: string;
  }>();

  const { data, loading } = useExpectedPaymentFormQuery({
    variables: {
      id: expectedPaymentId,
    },
    skip: !expectedPaymentId,
  });

  const { data: transactionData, loading: transactionLoading } =
    useTransactionViewQuery({
      variables: {
        id: transactionId || "",
      },
      skip: !transactionId,
    });

  return (
    <MTContainer
      header={
        !loading && !!expectedPaymentId && !transactionLoading
          ? "Update Expected Payment"
          : "Create Expected Payment"
      }
    >
      <ExpectedPaymentForm
        isEdit={!loading && !!expectedPaymentId}
        expectedPayment={data?.expectedPayment}
        transaction={transactionData?.transaction}
        direction={direction || undefined}
        rawAmountLowerBound={rawAmountLowerBound || undefined}
        onSuccess={onSuccess}
      />
    </MTContainer>
  );
}

export default ExpectedPaymentFormContainer;
