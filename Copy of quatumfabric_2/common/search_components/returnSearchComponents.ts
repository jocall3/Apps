import { ALL_ACCOUNTS_ID, RETURN_TYPE_OPTIONS } from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { makeOptionsFromEnum } from "../../app/utilities/selectUtilities";
import {
  Return__RoleEnum,
  Return__StatusEnum,
} from "../../generated/dashboard/graphqlSchema";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import TextSearch from "../../app/components/search/TextSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import ReturnCodeSearch from "../../app/components/ReturnCodeSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type ReturnQueryFilter = {
  amount?: {
    lte?: string;
    gte?: string;
  };
  created_at?: DateRangeFormValues;
  type?: string;
  counterparty_id?: string;
  internal_account_ids?: Array<string>;
  virtual_account_name?: string;
  virtual_account_number?: string;
  code?: string;
  status?: Return__StatusEnum;
  role?: Return__RoleEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    showAllAccountsByDefault: true,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "counterparty_id",
    component: CounterpartySearch,
  },
  {
    field: "type",
    component: ChoiceSearch,
    options: RETURN_TYPE_OPTIONS,
    label: "Return Type",
  },
  {
    field: "status",
    component: ChoiceSearch,
    options: makeOptionsFromEnum(Return__StatusEnum),
    label: "Status",
  },
  {
    field: "role",
    component: ChoiceSearch,
    options: makeOptionsFromEnum(Return__RoleEnum),
    label: "Role",
  },
  {
    field: "code",
    component: ReturnCodeSearch,
    label: "Code",
  },
  {
    field: "virtual_account_name",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    field: "virtual_account_number",
    component: TextSearch,
    label: "Virtual Account Number",
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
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

export function getReturnSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapReturnQueryToVariables(query: ReturnQueryFilter) {
  return {
    amount: sanitizeSearchAmountFilter(query),
    type: query.type,
    createdAt: dateSearchMapper(query.created_at),
    counterpartyId: query.counterparty_id,
    internalAccountIds: query.internal_account_ids || [ALL_ACCOUNTS_ID],
    virtualAccountName: query.virtual_account_name,
    virtualAccountNumber: query.virtual_account_number,
    code: query.code,
    status: query.status,
    role: query.role,
  };
}
