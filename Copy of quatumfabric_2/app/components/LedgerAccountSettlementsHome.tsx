import React from "react";
import {
  getLedgerAccountSettlementSearchComponents,
  mapLedgerAccountSettlementQueryToVariables,
} from "~/common/search_components/ledgerAccountSettlementSearchComponents";
import { LedgerAccountSettlementsHomeDocument } from "../../generated/dashboard/graphqlSchema";
import { LEDGER_ACCOUNT_SETTLEMENT } from "../../generated/dashboard/types/resources";
import ListView from "./ListView";
import LedgerAccountSettlementsEmptyState from "../containers/LedgerAccountSettlementsEmptyState";

interface LedgerAccountSettlementsHomeProps {
  ledgerId: string;
}

const CONSTANT_QUERY_PARAMS = ["tab"];

const STYLE_MAPPING = {
  prettyStatus: "max-w-20",
  amount: "!px-1 max-w-20",
};

export default function LedgerAccountSettlementsHome({
  ledgerId,
}: LedgerAccountSettlementsHomeProps) {
  const searchComponents = getLedgerAccountSettlementSearchComponents();

  return (
    <ListView
      resource={LEDGER_ACCOUNT_SETTLEMENT}
      graphqlDocument={LedgerAccountSettlementsHomeDocument}
      defaultSearchComponents={searchComponents.defaultComponents}
      additionalSearchComponents={searchComponents.additionalComponents}
      ListViewEmptyState={
        <div className="flex justify-center px-6 py-16">
          <LedgerAccountSettlementsEmptyState />
        </div>
      }
      customizableColumns
      constantQueryParams={CONSTANT_QUERY_PARAMS}
      constantQueryVariables={{ ledgerId }}
      mapQueryToVariables={mapLedgerAccountSettlementQueryToVariables}
      initialShowSearchArea
      styleMapping={STYLE_MAPPING}
    />
  );
}
