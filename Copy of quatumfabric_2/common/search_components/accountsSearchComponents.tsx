import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import { DateRangeFormValues } from "../ui-components";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";

export type AccountsQueryFilter = {
  id?: string;
  name?: string;
  show_inactive?: boolean | string;
  effective_date?: DateRangeFormValues;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: ButtonTextSearch,
    buttonText: "Find Account",
    placeholder: "Search by name or bank account number",
    showSearchBarAtStart: true,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "effective_date",
    field: "effective_date",
    label: "Effective Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    field: "show_inactive",
    component: BooleanSearch,
    label: "Include Inactive",
  },
];

export function getAccountsSearchComponents(disabled?: boolean) {
  const defaultComponents = [...DEFAULT_SEARCH_COMPONENTS];
  const additionalComponents = [...ADDITIONAL_SEARCH_COMPONENTS];

  return formatComponents(defaultComponents, additionalComponents, disabled);
}

export function mapAccountsQueryVariables(query: AccountsQueryFilter) {
  return {
    accountSearchName: query.name,
    activeOnly: !!(typeof query.show_inactive === "string"
      ? query.show_inactive !== "true"
      : !query.show_inactive),
    effectiveDate: dateSearchMapper(query.effective_date),
  };
}
