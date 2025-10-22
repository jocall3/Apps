import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";

import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import { ISO_CODES } from "../constants";

export type InternalAccountsQueryFilter = {
  currency?: string;
  internal_account_id?: string;
  name?: string;
  connection_id?: string;
  ach_setting_id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: ButtonTextSearch,
    buttonText: "Find Account",
    placeholder: "Name or last 4 digits of account number",
    showSearchBarAtStart: true,
  },
];

const CONNECTION_ID_SEARCH = {
  field: "connection_id",
  label: "Connection ID",
  component: TextSearch,
};

const BASE_ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_id",
    label: "Internal Account ID",
    component: TextSearch,
  },
  {
    field: "currency",
    component: ChoiceSearch,
    key: "currency",
    label: "Currency",
    options: ISO_CODES.map((c) => ({ value: c, label: c })),
  },
];

export function mapInternalAccountQueryToVariables(
  query: InternalAccountsQueryFilter,
) {
  return {
    accountSearchName: query.name,
    id: query.internal_account_id,
    currency: query.currency,
    connectionId: query.connection_id,
    achSettingId: query.ach_setting_id,
  };
}

type InternalAccountSearchComponentOptions = {
  disabled?: boolean;
  includeConnectionSearch?: boolean;
};

export function getInternalAccountsSearchComponents(
  searchComponentOptions?: InternalAccountSearchComponentOptions,
) {
  const { disabled = undefined, includeConnectionSearch = true } =
    searchComponentOptions || {};

  const additionalSearchComponents = [...BASE_ADDITIONAL_SEARCH_COMPONENTS];
  if (includeConnectionSearch) {
    additionalSearchComponents.push(CONNECTION_ID_SEARCH);
  }

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    additionalSearchComponents,
    disabled,
  );
}
