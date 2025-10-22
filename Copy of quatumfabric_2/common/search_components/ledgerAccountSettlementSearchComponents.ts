import { LEDGER_ACCOUNT_SETTLEMENT_STATUS_OPTIONS } from "~/app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { DateRangeFormValues } from "../ui-components";

export type LedgerAccountSettlementQueryFilter = {
  name?: string;
  description?: string;
  effective_at_upper_bound?: DateRangeFormValues;
  status?: string;
  created_at?: DateRangeFormValues;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: LEDGER_ACCOUNT_SETTLEMENT_STATUS_OPTIONS,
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
    field: "effective_at_upper_bound",
    label: "Effective At",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
];

export function getLedgerAccountSettlementSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export const mapLedgerAccountSettlementQueryToVariables = (
  query: LedgerAccountSettlementQueryFilter,
) => ({
  name: query.name,
  description: query.description,
  createdAt: dateSearchMapper(query.created_at),
  effectiveAtUpperBound: dateSearchMapper(query.effective_at_upper_bound),
  statuses: [query.status],
});
