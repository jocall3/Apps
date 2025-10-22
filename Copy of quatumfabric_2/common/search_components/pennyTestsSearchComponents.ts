import AccountSearch from "../../app/components/search/AccountSearch";
import { ALL_ACCOUNTS_ID } from "../../app/constants";
import { SearchComponent, formatComponents } from "./searchComponentsHelper";

export interface PennyTestsQueryFilter {
  internal_account_ids?: string;
}

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: AccountSearch,
    disabled: false,
  },
];

export const mapPennyTestsQueryToVariables = (
  query: PennyTestsQueryFilter,
) => ({
  internalAccountIds: query.internal_account_ids || [ALL_ACCOUNTS_ID],
});

export function getPennyTestsSearchComponents() {
  const defaultComponents = DEFAULT_SEARCH_COMPONENTS;

  return formatComponents(defaultComponents, [], false);
}
