import { ISO_CODES } from "../constants";
import {
  PAYMENT_TYPE_OPTIONS,
  PAYMENT_ORDER_STATUS_OPTIONS,
  DIRECTION_OPTIONS,
} from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import TextSearch from "../../app/components/search/TextSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS,
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import {
  CurrencyEnum,
  PaymentOrder__StatusEnum,
  PaymentTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { PAYMENT_ORDER } from "../../generated/dashboard/types/resources";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

type PaymentOrderReportQueryFilter = {
  status?: string;
  type?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  effectiveDate?: DateRangeFormValues;
  createdAt?: DateRangeFormValues;
  counterpartyId?: string;
  metadata?: Record<string, string>;
  originatingAccountIds?: [string];
  currency?: CurrencyEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "originatingAccountIds",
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
    field: "type",
    component: ChoiceSearch,
    options: PAYMENT_TYPE_OPTIONS,
    label: "Payment Type",
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: DIRECTION_OPTIONS,
  },
  {
    field: "counterpartyId",
    component: CounterpartySearch,
    label: "Counterparty",
  },
  {
    field: "status",
    component: ChoiceSearch,
    options: PAYMENT_ORDER_STATUS_OPTIONS,
    label: "Status",
  },
  {
    key: "effectiveDate",
    field: "effectiveDate",
    label: "Payment Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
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
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    key: "currency",
    field: "currency",
    component: ChoiceSearch,
    label: "Currency",
    options: ISO_CODES.map((c) => ({ value: c, label: c })),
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
  {
    field: "metadata",
    component: MetadataSearch,
    resource: PAYMENT_ORDER,
  },
];

export function mapPaymentOrderReportQueryToVariables(
  query: PaymentOrderReportQueryFilter,
) {
  return {
    status: query.status as PaymentOrder__StatusEnum,
    type: query.type as PaymentTypeEnum,
    direction: query.direction,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    effectiveDate: dateSearchMapper(query.effectiveDate),
    createdAt: dateSearchMapper(query.createdAt),
    counterpartyId: query.counterpartyId,
    metadata: JSON.stringify(query.metadata),
    originatingAccountIds: query.originatingAccountIds,
    currency: query.currency,
  };
}

export function getPaymentOrderReportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
