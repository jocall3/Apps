import React from "react";
import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import { useLedgersAdditionalInfoEntriesQuery } from "../../generated/dashboard/graphqlSchema";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import { ButtonClickEventTypes, Pill } from "~/common/ui-components";

interface LedgersAdditionalInfoEntriesTabProps {
  entityId: string;
  entityType:
    | "LedgerableEvent"
    | "LedgerTransaction"
    | "LedgerAccountSettlement";
}

function exhaustiveGuard(_value: string): never {
  throw new Error(
    `Error! Reached forbidden guard function with unexpected value: ${JSON.stringify(
      _value,
    )}`,
  );
}

export default function LedgersAdditionalInfoEntriesTab({
  entityId,
  entityType,
}: LedgersAdditionalInfoEntriesTabProps) {
  function idForRequest() {
    switch (entityType) {
      case "LedgerTransaction":
        return { ledgerTransactionId: entityId };
      case "LedgerAccountSettlement":
        return { ledgerAccountSettlementId: entityId };
      default:
        return exhaustiveGuard(entityType);
    }
  }
  const { loading, data, error, refetch } =
    useLedgersAdditionalInfoEntriesQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        first: INITIAL_PAGINATION.perPage,
        ...idForRequest(),
      },
    });

  const ledgerEntries =
    loading || !data || error
      ? []
      : data.ledgerEntries.edges.map(({ node }) => ({
          debit:
            node.direction === "debit" ? (
              <Pill
                onClick={(e: ButtonClickEventTypes) =>
                  handleLinkClick(node.path, e)
                }
                showTooltip
              >
                {node.amount}
              </Pill>
            ) : (
              <span className="text-gray-600">-</span>
            ),
          credit:
            node.direction === "credit" ? (
              <Pill
                onClick={(e: ButtonClickEventTypes) =>
                  handleLinkClick(node.path, e)
                }
                showTooltip
              >
                {node.amount}
              </Pill>
            ) : (
              <span className="text-gray-600">-</span>
            ),
          accountName: (
            <span className="py-8 align-middle">{node.ledgerAccount.name}</span>
          ),
          id: node.id,
          path: node.ledgerAccount.path,
        }));

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  return (
    <EntityTableView
      data={ledgerEntries}
      dataMapping={{
        accountName: "Account",
        debit: "Debit",
        credit: "Credit",
      }}
      styleMapping={{
        accountName: "whitespace-nowrap overflow-ellipsis overflow-hidden",
      }}
      loading={loading}
      onQueryArgChange={handleRefetch}
      cursorPagination={data?.ledgerEntries?.pageInfo}
      showDisabledPagination={false}
      disableQueryURLParams
    />
  );
}
