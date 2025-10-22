import React from "react";
import { observer } from "mobx-react-lite";
import { Clickable, Icon } from "~/common/ui-components";
import { formatAmount } from "~/common/utilities/formatAmount";
import { useCopyText } from "~/common/utilities/useCopyText";
import { ManualMatchInput } from "~/generated/dashboard/graphqlSchema";

type AvailableIndicatorProps = {
  maxTransactionAmount: number;
  maxExpectedPaymentAmount: number;
  manualMatches: Array<ManualMatchInput>;
};
function AvailableIndicator(props: AvailableIndicatorProps) {
  const { maxTransactionAmount, maxExpectedPaymentAmount, manualMatches } =
    props;
  const amountAllocated = manualMatches.reduce(
    (acc, curr: ManualMatchInput) => acc + Number(curr.amountToReconcile),
    0,
  );
  // start with the min of the two amounts available to allocate
  const startingAmount = Math.min(
    maxTransactionAmount,
    maxExpectedPaymentAmount,
  );
  // subtract the amount already allocated
  const amountAvailable = startingAmount - amountAllocated;
  // if the amount available is less than zero, then the user has allocated more than the max amount available
  const invalidInput = amountAvailable < 0;

  const [isCopied, clipboardCapable, copy] = useCopyText();
  return (
    <div className="flex flex-row items-center">
      <div className="flex items-center justify-between gap-2 rounded-l-sm border-b border-l border-t bg-white px-2 py-1">
        <Icon
          className="text-gray-500"
          iconName="money_vs"
          color="currentColor"
          size="s"
        />
        <div className="text-xs font-medium">Available</div>
      </div>
      <div
        className={`flex items-center justify-between rounded-r-sm border-2 border-b border-l border-r border-t py-1 text-xs font-medium ${
          invalidInput ? "bg-orange-100 text-orange-500" : "bg-white"
        }`}
      >
        {clipboardCapable && (
          <Clickable onClick={() => copy(formatAmount(amountAvailable))}>
            <span className="mx-2" data-testid="amount-available">
              {formatAmount(amountAvailable)}
            </span>
          </Clickable>
        )}
      </div>
      {isCopied && (
        <div className="flex items-center">
          <Icon
            iconName="done"
            color="currentColor"
            className="text-green-500"
            size="s"
          />
          <span> Copied!</span>
        </div>
      )}
    </div>
  );
}

export default observer(AvailableIndicator);
