import React from "react";
import LedgerAccountCategoriesEmptyState from "../containers/LedgerAccountCategoriesEmptyState";
import {
  LedgerAccountCategoriesHomeDocument,
  LedgerAccountCategoryChildrenDocument,
} from "../../generated/dashboard/graphqlSchema";
import ListView, { Node } from "./ListView";
import {
  getLedgerAccountCategorySearchComponents,
  mapLedgerAccountCategoryQueryToVariables,
  mapLedgerAccountCategoryQueryToNestingVariables,
} from "../../common/search_components/ledgerAccountCategorySearchComponents";
import {
  LEDGER_ACCOUNT_CATEGORY,
  LEDGER_ACCOUNT_CATEGORY_CHILD,
} from "../../generated/dashboard/types/resources";

const CONSTANT_QUERY_PARAMS = ["tab", "effective_at"];

function LedgerAccountCategoriesHome({
  ledgerId,
  initialShowSearchArea,
}: {
  ledgerId: string;
  initialShowSearchArea: boolean;
}) {
  const searchComponents = getLedgerAccountCategorySearchComponents();

  return (
    <ListView
      graphqlDocument={LedgerAccountCategoriesHomeDocument}
      resource={LEDGER_ACCOUNT_CATEGORY}
      constantQueryVariables={{
        ledgerId,
      }}
      constantQueryParams={CONSTANT_QUERY_PARAMS}
      ListViewEmptyState={
        <div className="flex justify-center px-6 py-16">
          <LedgerAccountCategoriesEmptyState ledgerId={ledgerId} />
        </div>
      }
      initialShowSearchArea={initialShowSearchArea}
      defaultSearchComponents={searchComponents.defaultComponents}
      additionalSearchComponents={searchComponents.additionalComponents}
      mapQueryToVariables={mapLedgerAccountCategoryQueryToVariables}
      nestingDocument={LedgerAccountCategoryChildrenDocument}
      mapQueryToNestingVariables={
        mapLedgerAccountCategoryQueryToNestingVariables
      }
      nestingResource={LEDGER_ACCOUNT_CATEGORY_CHILD}
      hasNesting={(node: Node) => (node.childrenCount ?? 0) !== 0}
      horizontalDefaultSearchComponents
    />
  );
}

export default LedgerAccountCategoriesHome;
