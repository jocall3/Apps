import React from "react";
import reduce from "lodash/reduce";
import { useLineItemsViewQuery } from "../../generated/dashboard/graphqlSchema";
import { CursorPaginationInput } from "../types/CursorPaginationInput";

import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";

function LineItemsView({
  itemizableType,
  itemizableId,
}: {
  itemizableType: string;
  itemizableId: string;
}) {
  const { loading, data, error, refetch } = useLineItemsViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
      paymentOrderId:
        itemizableType === "payment_orders" ? itemizableId : undefined,
      expectedPaymentId:
        itemizableType === "expected_payments" ? itemizableId : undefined,
    },
  });

  const lineItems =
    loading || !data || error
      ? []
      : data.lineItems.edges.map(({ node }) => ({
          ...node,
          accountingCategoryName: node.accountingCategory?.name,
          accountingLedgerClassName: node.accountingLedgerClass?.name,
        }));

  const expandedData = reduce(
    lineItems,
    (acc, curr) => {
      acc[curr.id] = [
        { key: "ID", value: curr.id },
        { key: "Description", value: curr.description },
        { key: "Accounting Category", value: curr.accountingCategoryName },
        { key: "Accounting Class", value: curr.accountingLedgerClassName },
        ...(JSON.parse(curr.metadata) as Array<{
          key: string;
          value: string;
        }>),
      ];

      return acc;
    },
    {},
  );

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: unknown;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({ ...cursorPaginationParams });
  };
  return (
    <EntityTableView
      data={lineItems}
      loading={loading}
      dataMapping={{ amount: "Amount", description: "Description" }}
      styleMapping={{
        amount: "table-entry-small",
      }}
      onQueryArgChange={handleRefetch}
      cursorPagination={data?.lineItems?.pageInfo}
      enableActions={!!expandedData}
      expandedData={expandedData}
    />
  );
}

export default LineItemsView;
