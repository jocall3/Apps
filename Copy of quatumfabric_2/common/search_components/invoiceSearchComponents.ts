import { ALL_ACCOUNTS_ID } from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";
import { InvoiceStatusEnum } from "../../generated/dashboard/graphqlSchema";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";
import { makeOptionsFromEnum } from "../../app/utilities/selectUtilities";

type InvoiceQueryFilter = {
  status?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  due_date?: DateRangeFormValues;
  counterparty_id?: string;
  originating_account_ids?: Array<string>;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "originating_account_ids",
    component: MultiAccountSearch,
    disabled: false,
    showAllAccountsByDefault: true,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "counterparty_id",
    component: CounterpartySearch,
    label: "Counterparty",
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: makeOptionsFromEnum(InvoiceStatusEnum),
  },
  {
    field: "due_date",
    label: "Due Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    key: "amount[gte]",
    field: "amount",
    component: AmountSearch,
    operator: "gte",
    label: "Minimum Amount",
  },
  {
    key: "amount[lte]",
    field: "amount",
    component: AmountSearch,
    operator: "lte",
    label: "Maximum Amount",
  },
];

export function mapInvoiceQueryToVariables(query: InvoiceQueryFilter) {
  return {
    status: query.status as InvoiceStatusEnum,
    amount: sanitizeSearchAmountFilter(query),
    dueDate: dateSearchMapper(query.due_date),
    counterpartyId: query.counterparty_id,
    originatingAccountIds: query.originating_account_ids || [ALL_ACCOUNTS_ID],
  };
}

export function getInvoiceSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
