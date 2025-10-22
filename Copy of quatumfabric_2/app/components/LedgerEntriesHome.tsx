import React from "react";
import { LedgerEntriesHomeDocument } from "~/generated/dashboard/graphqlSchema";
import {
  getLedgerEntrySearchComponents,
  mapLedgerEntryQueryToVariables,
} from "~/common/search_components/ledgerEntrySearchComponents";
import { LEDGER_ENTRY } from "~/generated/dashboard/types/resources";
import LedgerEntriesEmptyState from "../containers/LedgerEntriesEmptyState";
import ListView from "./ListView";
import { ExportDataParams } from "./ExportDataButton";

const CONSTANT_QUERY_PARAMS = ["tab"];

const STYLE_MAPPING = {
  prettyStatus: "max-w-20",
};

function LedgerEntriesHome({
  ledgerId,
  initialShowSearchArea,
  onClickLedgerAccountLink,
}: {
  ledgerId: string;
  initialShowSearchArea: boolean;
  onClickLedgerAccountLink: () => void;
}) {
  const exportDataParams: ExportDataParams = {
    params: { ledger_id: ledgerId },
  };
  const searchComponents = getLedgerEntrySearchComponents();

  return (
    <ListView
      graphqlDocument={LedgerEntriesHomeDocument}
      mapQueryToVariables={mapLedgerEntryQueryToVariables}
      resource={LEDGER_ENTRY}
      additionalSearchComponents={searchComponents.additionalComponents}
      defaultSearchComponents={searchComponents.defaultComponents}
      constantQueryParams={CONSTANT_QUERY_PARAMS}
      constantQueryVariables={{ ledgerId }}
      initialShowSearchArea={initialShowSearchArea}
      ListViewEmptyState={
        <div className="flex justify-center px-6 py-16">
          <LedgerEntriesEmptyState
            onClickLedgerAccountLink={onClickLedgerAccountLink}
          />
        </div>
      }
      enableExportData
      exportDataParams={exportDataParams}
      styleMapping={STYLE_MAPPING}
      hideAllCheckboxes
    />
  );
}

export default LedgerEntriesHome;
