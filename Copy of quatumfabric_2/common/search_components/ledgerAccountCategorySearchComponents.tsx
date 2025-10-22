import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import DateSearchJS from "../../app/components/search/DateSearchJS";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { DateFilterInput } from "../../generated/dashboard/graphqlSchema";
import { LEDGER_ACCOUNT_CATEGORY } from "../../generated/dashboard/types/resources";

export type LedgerAccountCategoryQueryFilter = {
  id?: string;
  name?: string;
  description?: string;
  effective_at?: DateFilterInput;
  metadata?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "effective_at[lte]",
    field: "effective_at",
    component: DateSearchJS,
    prefix: "Balances as of",
    operator: "lte",
    dateTimeType: true,
  },
  {
    field: "name",
    component: ButtonTextSearch,
    buttonText: "Find Category",
    placeholder: "Search by name",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: LEDGER_ACCOUNT_CATEGORY,
  },
];

export function getLedgerAccountCategorySearchComponents(disabled?: boolean) {
  const defaultComponents = [...DEFAULT_SEARCH_COMPONENTS];
  const additionalComponents = [...ADDITIONAL_SEARCH_COMPONENTS];

  return formatComponents(defaultComponents, additionalComponents, disabled);
}

function topLevelOnly(query: LedgerAccountCategoryQueryFilter) {
  if (query.name || query.description || query.metadata) return false;
  return true;
}

export function mapLedgerAccountCategoryQueryToVariables(
  query: LedgerAccountCategoryQueryFilter,
) {
  return {
    id: query.id,
    topLevel: topLevelOnly(query),
    effectiveAt: query.effective_at?.lte
      ? new Date(query.effective_at?.lte)
      : new Date(),
    name: query.name,
    description: query.description,
    metadata: JSON.stringify(query.metadata),
  };
}

export function mapLedgerAccountCategoryQueryToNestingVariables(
  query: LedgerAccountCategoryQueryFilter,
) {
  return {
    effectiveAt: query.effective_at?.lte
      ? new Date(query.effective_at?.lte)
      : new Date(),
  };
}
