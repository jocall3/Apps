import { RETURN_TYPE_OPTIONS } from "../../app/constants";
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
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import { DateRangeFormValues } from "../ui-components";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type ReturnReportQueryFilter = {
  amount?: {
    lte?: string;
    gte?: string;
  };
  type: string;
  createdAt?: DateRangeFormValues;
  counterpartyId?: string;
  internalAccountIds: [string];
  virtualAccountName?: string;
  virtualAccountNumber?: string;
  code?: string;
  status?: Return__StatusEnum;
  role?: Return__RoleEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internalAccountIds",
    label: "Account",
    component: MultiAccountSearch,
    id: "user_pilot_tour_reporting_originating_accounts",
    showAllAccountsByDefault: true,
    allAccountsSelectionBehavior:
      AllAccountsSelectionBehaviorEnum.selectAccounts,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "counterpartyId",
    component: CounterpartySearch,
    label: "Counterparty",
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
    field: "virtualAccountName",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    field: "virtualAccountNumber",
    component: TextSearch,
    label: "Virtual Account Number",
  },
  {
    key: "createdAt",
    field: "createdAt",
    label: "Created Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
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

export function getReturnReportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapReturnsReportQueryToVariables(
  query: ReturnReportQueryFilter,
) {
  return {
    amount: sanitizeSearchAmountFilter(query),
    type: query.type,
    createdAt: dateSearchMapper(query.createdAt),
    counterpartyId: query.counterpartyId,
    internalAccountIds: query.internalAccountIds,
    virtualAccountName: query.virtualAccountName,
    virtualAccountNumber: query.virtualAccountNumber,
    code: query.code,
    status: query.status,
    role: query.role,
  };
}
