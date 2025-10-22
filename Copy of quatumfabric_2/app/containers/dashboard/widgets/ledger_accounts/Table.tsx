import React from "react";
import ListView, { Node } from "~/app/components/ListView";
import {
  LedgerAccountsWidgetDocument,
  LedgersHomeDocument,
} from "~/generated/dashboard/graphqlSchema";
import { LEDGER, LEDGER_ACCOUNT } from "~/generated/dashboard/types/resources";

export default function LedgersTable() {
  return (
    <ListView
      className="!rounded-t-none !border-x-0"
      graphqlDocument={LedgersHomeDocument}
      resource={LEDGER}
      nestingDocument={LedgerAccountsWidgetDocument}
      nestingResource={LEDGER_ACCOUNT}
      hasNesting={(node: Node) => (node.childrenCount ?? 0) !== 0}
      horizontalDefaultSearchComponents
      emptyDataRowText="No accounts found."
      showSearchContainer={false}
      showDisabledPagination={false}
      disableMetadata
      stacked
    />
  );
}
