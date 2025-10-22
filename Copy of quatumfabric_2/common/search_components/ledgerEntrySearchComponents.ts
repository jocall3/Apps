import { LEDGER_TRANSACTION_STATUS_OPTIONS } from "~/app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { DateRangeFormValues } from "../ui-components";

export type LedgerEntryQueryFilter = {
  name?: string;
  created_at?: DateRangeFormValues;
  effective_at?: DateRangeFormValues;
  status?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: ButtonTextSearch,
    buttonText: "Find Entry",
    placeholder: "Search by name",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: LEDGER_TRANSACTION_STATUS_OPTIONS,
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    key: "effective_at",
    field: "effective_at",
    label: "Effective Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
];

export function getLedgerEntrySearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export const mapLedgerEntryQueryToVariables = (
  query: LedgerEntryQueryFilter,
) => ({
  name: query.name,
  createdAt: dateSearchMapper(query.created_at),
  effectiveAt: dateSearchMapper(query.effective_at),
  status: query.status,
});
