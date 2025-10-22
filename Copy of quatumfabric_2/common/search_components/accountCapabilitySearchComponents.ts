import BooleanSearch from "../../app/components/search/BooleanSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type AccountCapabilityQueryFilter = {
  internal_account_id?: string;
  account_capability_id?: string;
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deleted",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [];

export function mapAccountCapabilityQueryToVariables(
  query: AccountCapabilityQueryFilter,
) {
  return {
    internalAccountId: query.internal_account_id,
    accountCapabilityId: query.account_capability_id,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

export function getAccountCapabilitySearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
