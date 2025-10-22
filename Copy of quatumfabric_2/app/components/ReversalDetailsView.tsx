import { startCase } from "lodash";
import React, { useMemo } from "react";
import { ReversalDetailsViewFragment } from "../../generated/dashboard/graphqlSchema";
import {
  DateTime,
  KeyValueTable,
  KeyValueTableSkeletonLoader,
} from "../../common/ui-components";

const REVERSAL_TITLE_MAPPING = {
  id: "ID",
  account: "Originating Account",
  amount: "Amount",
  counterparty: "Counterparty",
  receivingAccount: "Receiving Account",
  paymentOrder: "Payment Order",
  reason: "Reason",
  reversalType: "Reversal Type",
  createdAt: "Created At",
  updatedAt: "Updated At",
};

interface ReversalDetailsViewProps {
  loading: boolean;
  reversalFragment?: ReversalDetailsViewFragment | null;
}

function ReversalDetailsView({
  reversalFragment,
  loading,
}: ReversalDetailsViewProps): JSX.Element {
  const accountContent = useMemo(() => {
    if (loading || !reversalFragment) {
      return null;
    }

    const { paymentOrder, paymentOrderAttempt } = reversalFragment;

    const accountPath = paymentOrder.originatingAccount.path;

    const counterparty = paymentOrder.counterparty ? (
      <a href={paymentOrder.counterparty.path}>
        {paymentOrder.counterparty.name}
      </a>
    ) : null;
    const receivingAccount = paymentOrder.receivingEntity ? (
      <a href={paymentOrder.receivingEntity.path}>
        {paymentOrder.receivingEntity.name}
      </a>
    ) : null;

    const reversal = {
      ...reversalFragment,
      account: <a href={accountPath}>{paymentOrder.accountName}</a>,
      amount: paymentOrderAttempt.prettyAmount,
      counterparty,
      receivingAccount,
      createdAt: <DateTime timestamp={reversalFragment.createdAt} />,
      paymentOrder: <a href={paymentOrder.path}>{paymentOrder.id}</a>,
      reason: startCase(reversalFragment.reason),
      reversalType: reversalFragment.reversalType.toUpperCase(),
      updatedAt: <DateTime timestamp={reversalFragment.updatedAt} />,
    };

    return (
      <div>
        <KeyValueTable
          key={reversal.id}
          data={reversal}
          dataMapping={REVERSAL_TITLE_MAPPING}
        />
      </div>
    );
  }, [loading, reversalFragment]);

  return (
    <div>
      {loading ? (
        <KeyValueTableSkeletonLoader dataMapping={REVERSAL_TITLE_MAPPING} />
      ) : (
        accountContent
      )}
    </div>
  );
}

export default ReversalDetailsView;
