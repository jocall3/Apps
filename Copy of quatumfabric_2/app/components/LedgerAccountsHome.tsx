import React, { useState } from "react";
import LedgerAccountsEmptyState from "../containers/LedgerAccountsEmptyState";
import ListView from "./ListView";
import {
  LedgerAccountsHomeDocument,
  useLedgerAccountSelectQuery,
  useDeleteLedgerAccountMutation,
} from "../../generated/dashboard/graphqlSchema";
import { ConfirmModal } from "../../common/ui-components";
import { ExportDataParams } from "./ExportDataButton";
import {
  getLedgerAccountSearchComponents,
  LedgerAccountQueryFilter,
} from "../../common/search_components/ledgerAccountSearchComponents";
import { LEDGER_ACCOUNT } from "../../generated/dashboard/types/resources";
import { useDispatchContext } from "../MessageProvider";
import trackEvent from "../../common/utilities/trackEvent";
import { LEDGERS_EVENTS } from "../../common/constants/analytics";

const CONSTANT_QUERY_PARAMS = ["tab", "effective_at"];

interface LedgerAccountsHomeProps {
  ledgerId: string;
  initialShowSearchArea: boolean;
}

function LedgerAccountsHome({
  ledgerId,
  initialShowSearchArea,
}: LedgerAccountsHomeProps) {
  const { dispatchError } = useDispatchContext();
  const { loading: accountsLoading, data: accountData } =
    useLedgerAccountSelectQuery({
      variables: {
        id: ledgerId,
        accountId: "",
      },
    });

  const [currencyFilter, setCurrencyFilter] = useState<string>("");
  const [bulkDeleteIds, setBulkDeleteIds] = useState<Array<string>>([]);
  const [deleteLedgerAccount] = useDeleteLedgerAccountMutation();
  const cancelLedgerAccountDelete = () => {
    window.location.href = `/ledgers/${ledgerId}?tab=accounts`;
  };

  const onDeleteLedgerAccounts = (ledgerAccountIds: Array<string>): void => {
    ledgerAccountIds.forEach((ledgerAccountId) => {
      deleteLedgerAccount({
        variables: {
          input: { id: ledgerAccountId },
        },
      })
        .then((response) => {
          const { errors = [] } = response.data?.deleteLedgerAccount || {};
          if (errors.length) {
            dispatchError(errors.toString());
          } else {
            trackEvent(null, LEDGERS_EVENTS.DELETE_LEDGER_ACCOUNT_CLICKED);
          }
          window.location.href = `/ledgers/${ledgerId}?tab=accounts`;
        })
        .catch(() => {
          dispatchError("An error occurred. Please try again.");
        });
    });
  };

  const onDelete = (ledgerAccountIds: Array<string>) => {
    if (ledgerAccountIds) {
      setBulkDeleteIds(ledgerAccountIds);
    }
    return false;
  };

  const uniqueLedgerAccountCurrencies = new Map<string, number>(
    accountsLoading || !accountData
      ? []
      : accountData.ledgerAccounts.edges.map(({ node }) => [
          node.currency,
          Number.isNaN(node.currencyExponent)
            ? 2
            : Number(node.currencyExponent),
        ]),
  );

  const mapQueryToVariables = (query: LedgerAccountQueryFilter) => {
    setCurrencyFilter(query.currency ?? "");

    return {
      id: query.id,
      name: query.name,
      effectiveAt: query.effective_at?.lte || new Date().toISOString(),
      description: query.description,
      metadata: JSON.stringify(query.metadata),
      currency: query.currency,
      postedBalanceAmount: query.currency ? query.posted_balance_amount : null,
      pendingBalanceAmount: query.currency
        ? query.pending_balance_amount
        : null,
    };
  };

  const exportDataParams: ExportDataParams = {
    params: { ledger_id: ledgerId },
  };

  const searchComponents = getLedgerAccountSearchComponents(
    uniqueLedgerAccountCurrencies,
    currencyFilter,
  );

  return (
    <>
      {bulkDeleteIds.length > 0 && (
        <ConfirmModal
          title="Delete Ledger Account(s)"
          isOpen={bulkDeleteIds.length > 0}
          onRequestClose={() => setBulkDeleteIds([])}
          setIsOpen={() => {
            setBulkDeleteIds([]);
            cancelLedgerAccountDelete();
          }}
          confirmText="Delete Ledger Account(s)"
          confirmType="delete"
          onConfirm={() => {
            onDeleteLedgerAccounts(bulkDeleteIds);
            setBulkDeleteIds([]);
          }}
        >
          Do you want to proceed with ledger account deletion? Once deleted, a
          ledger account cannot be recovered.
        </ConfirmModal>
      )}
      <ListView
        actions={{
          Delete: (_actionName: string, ledgerAccountIds: Array<string>) =>
            onDelete(ledgerAccountIds),
        }}
        additionalSearchComponents={searchComponents.additionalComponents}
        constantQueryVariables={{
          ledgerId,
        }}
        enableActions
        favoritesEnabled
        defaultSearchComponents={searchComponents.defaultComponents}
        graphqlDocument={LedgerAccountsHomeDocument}
        initialShowSearchArea={initialShowSearchArea}
        horizontalDefaultSearchComponents
        customizableColumns
        constantQueryParams={CONSTANT_QUERY_PARAMS}
        resource={LEDGER_ACCOUNT}
        ListViewEmptyState={
          <div className="flex justify-center px-6 py-16">
            <LedgerAccountsEmptyState ledgerId={ledgerId} />
          </div>
        }
        enableExportData
        exportDataParams={exportDataParams}
        mapQueryToVariables={mapQueryToVariables}
      />
    </>
  );
}

export default LedgerAccountsHome;
