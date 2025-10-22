import React from "react";
import { LoadingLine } from "~/common/ui-components";
import { useReconciliationRulePreviewSummaryQuery } from "~/generated/dashboard/graphqlSchema";
import OverviewBar, {
  OverviewCard,
} from "../reconciliation_overview/OverviewBar";

export default function ReconciliationRulePreviewOverviewBar({
  previewId,
}: {
  previewId: string;
}): React.JSX.Element {
  const { data, loading, error } = useReconciliationRulePreviewSummaryQuery({
    variables: { id: previewId },
  });

  if (loading) {
    return (
      <div className="my-4 rounded border p-8 text-center text-gray-900">
        <div className="w-full">
          <LoadingLine />
        </div>
      </div>
    );
  }

  if (!data || !data?.reconciliationRulePreviewSummary || error) {
    return (
      <div className="my-4 rounded border p-2 text-center text-gray-900">
        Unable to load metrics.
      </div>
    );
  }

  return (
    <OverviewBar title="">
      <OverviewCard
        title="Match Rate"
        value={data?.reconciliationRulePreviewSummary?.prettyMatchRate}
      />
      <OverviewCard
        title="Transactions"
        value={data?.reconciliationRulePreviewSummary?.totalTransactions}
      />
      <OverviewCard
        title="Reconciled"
        value={data?.reconciliationRulePreviewSummary?.reconciledTransactions}
      />
      <OverviewCard
        title="Unreconciled"
        value={data?.reconciliationRulePreviewSummary?.unreconciledTransactions}
      />
    </OverviewBar>
  );
}
