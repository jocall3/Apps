import React from "react";
import {
  Button,
  Heading,
  Icon,
  LoadingLine,
  ModalActions,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "../../common/ui-components";

export interface UnreconcileTransactionData {
  id: string;
  amount: string;
  prettyAmount: string;
  currency: string;
  unreconcilable: boolean;
  expectedPaymentCount: number;
  prettyExpectedPaymentAmount: string;
  prettyTransactionExpectedPaymentDifference: string;
  expectedPaymentIds: string[];
  prettyAmountUnreconciledToExpectedPayment?: string;
}

export function UnreconcileTransactionModalLoading() {
  return (
    <>
      <ModalHeader className="-mb-4 border-none">
        <ModalTitle>
          <Heading level="h3" size="l">
            Confirm Unreconciliation
          </Heading>
          <ModalDescription>
            By unreconciling this transaction, any associated reconciled items
            will also be unreconciled.
          </ModalDescription>
        </ModalTitle>
      </ModalHeader>
      <ModalContent className="border-none">
        <div className="mb-4 rounded-md border px-4 py-3">
          <div className="mb-4 flex flex-row justify-between text-gray-700">
            <div className="w-40">
              <LoadingLine />
            </div>
            <div className="w-24">
              <LoadingLine />
            </div>
          </div>
          <div className="mb-4 flex flex-row justify-between text-gray-700">
            <div className="w-40">
              <LoadingLine />
            </div>
            <div className="w-24">
              <LoadingLine />
            </div>
          </div>
          <div className="my-4 border-t border-gray-100" />
          <div className="flex flex-row justify-between text-gray-700">
            <div className="w-40">
              <LoadingLine />
            </div>
            <div className="w-24">
              <LoadingLine />
            </div>
          </div>
        </div>
      </ModalContent>
    </>
  );
}

export function UnreconcileTransactionModalContent({
  transactions,
  exitModal,
}: {
  transactions: UnreconcileTransactionData[];
  exitModal: () => void;
}) {
  return (
    <>
      <ModalHeader className="-mb-3 border-none">
        <ModalTitle>
          <Heading level="h3" size="l">
            {transactions.length === 1
              ? "Confirm Unreconciliation"
              : `Unreconcile ${transactions.length} Matches`}
          </Heading>
          <ModalDescription>
            By unreconciling this transaction, any associated reconciled items
            will also be unreconciled.
          </ModalDescription>
        </ModalTitle>
        <ModalActions>
          <Button onClick={exitModal} buttonType="text">
            <Icon
              iconName="clear"
              color="currentColor"
              className="text-gray-500"
            />
          </Button>
        </ModalActions>
      </ModalHeader>
      <ModalContent
        className={`border-none ${
          transactions.length > 3 ? "h-[630px] overflow-y-auto" : ""
        }`}
      >
        {transactions.map((transaction) => (
          <div
            className={`mb-4 rounded-md border px-4 py-3 ${
              transactions.length > 3 ? "overflow-y-auto" : ""
            }`}
            key={transaction.id}
          >
            <div className="mb-4 flex flex-row justify-between text-gray-700">
              <div className="font-medium">Bank Transactions</div>
              <div>{transaction.prettyAmount}</div>
            </div>
            <div className="mb-4 flex flex-row justify-between text-gray-700">
              <div className="font-medium">
                Expected Payments ({transaction.expectedPaymentCount})
              </div>
              <div>{transaction.prettyExpectedPaymentAmount}</div>
            </div>
            <div className="my-4 border-t border-gray-100" />
            <div className="flex flex-row justify-between text-gray-700">
              <div className="font-medium">Differences</div>
              <div>
                {transaction.prettyTransactionExpectedPaymentDifference}
              </div>
            </div>
          </div>
        ))}
      </ModalContent>
    </>
  );
}
