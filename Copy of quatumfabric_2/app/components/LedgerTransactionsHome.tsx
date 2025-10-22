import React from "react";
import ListView from "~/app/components/ListView";
import {
  getLedgerTransactionSearchComponents,
  mapLedgerTransactionQueryToVariables,
} from "~/common/search_components/ledgerTransactionSearchComponents";
import { LedgerTransactionsHomeDocument } from "~/generated/dashboard/graphqlSchema";
import { LEDGER_TRANSACTION } from "~/generated/dashboard/types/resources";
import LedgerTransactionsEmptyState from "~/app/containers/LedgerTransactionsEmptyState";
import { ExportDataParams } from "~/app/components/ExportDataButton";

const STYLE_MAPPING = {
  prettyStatus: "max-w-20",
};

const CONSTANT_QUERY_PARAMS = ["tab"];

function LedgerTransactionsHome({
  ledgerId,
  initialShowSearchArea,
  onClickLedgerAccountLink,
}: {
  ledgerId: string;
  initialShowSearchArea: boolean;
  onClickLedgerAccountLink: () => void;
}) {
  const searchComponents = getLedgerTransactionSearchComponents();

  const editRow = (ids: string[]) => {
    if (ids.length > 0) {
      window.location.href = `/ledger_transactions/${ids[0]}/edit`;
    }

    return false;
  };

  const ACTIONS = {
    Edit: (_actionName, ids: string[]) => editRow(ids),
  };

  const exportDataParams: ExportDataParams = {
    params: { ledger_id: ledgerId },
  };

  return (
    <ListView
      resource={LEDGER_TRANSACTION}
      graphqlDocument={LedgerTransactionsHomeDocument}
      styleMapping={STYLE_MAPPING}
      defaultSearchComponents={searchComponents.defaultComponents}
      additionalSearchComponents={searchComponents.additionalComponents}
      ListViewEmptyState={
        <div className="flex justify-center px-6 py-16">
          <LedgerTransactionsEmptyState
            onClickLedgerAccountLink={onClickLedgerAccountLink}
          />
        </div>
      }
      mapQueryToVariables={mapLedgerTransactionQueryToVariables}
      constantQueryParams={CONSTANT_QUERY_PARAMS}
      constantQueryVariables={{ ledgerId }}
      initialShowSearchArea={initialShowSearchArea}
      actions={ACTIONS}
      horizontalDefaultSearchComponents
      enableActions
      enableExportData
      exportDataParams={exportDataParams}
      hideAllCheckboxes
    />
  );
}

export default LedgerTransactionsHome;
