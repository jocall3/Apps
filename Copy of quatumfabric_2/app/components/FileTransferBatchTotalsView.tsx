import React from "react";
import {
  useFileTransferBatchTotalsQuery,
  BatchTypeEnum,
  BatchSubtotal,
} from "../../generated/dashboard/graphqlSchema";
import {
  IndexTable,
  IndexTableSkeletonLoader,
} from "../../common/ui-components";

const MAPPING = {
  currency: "Currency",
  direction: "Direction",
  amount: "Amount",
  count: "Count",
};

interface FileTransferBatchTotalsViewProps {
  batchId: string;
  batchType: BatchTypeEnum;
}

function formatBatchTotals(batchTotals: BatchSubtotal[]) {
  return batchTotals.map((batchSubtotal: BatchSubtotal) => ({
    ...batchSubtotal,
    count: <> {batchSubtotal.count} </>,
  }));
}

function FileTransferBatchTotalsView({
  batchId,
  batchType,
}: FileTransferBatchTotalsViewProps) {
  const { loading, data, error } = useFileTransferBatchTotalsQuery({
    skip: !batchId || !batchType,
    variables: { batchId, batchType },
  });

  const batchTotals =
    loading || !data || error ? [] : data?.fileTransferCalculateBatchTotals;

  return loading || !data ? (
    <div className="mt-4">
      <IndexTableSkeletonLoader headers={Object.keys(MAPPING)} numRows={4} />
    </div>
  ) : (
    <IndexTable data={formatBatchTotals(batchTotals)} dataMapping={MAPPING} />
  );
}

export default FileTransferBatchTotalsView;
