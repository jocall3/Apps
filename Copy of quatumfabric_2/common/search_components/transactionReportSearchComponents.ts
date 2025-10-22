import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import {
  DIRECTION_OPTIONS,
  makeOptionsFromObject,
  PRETTY_PAYMENT_TYPE_MAPPING,
} from "../../app/constants";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import TextSearch from "../../app/components/search/TextSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import { DateRangeFormValues } from "../ui-components";
import { TRANSACTION } from "../../generated/dashboard/types/resources";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type TransactionReportQueryFilter = {
  payment_type?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  as_of_date?: DateRangeFormValues;
  reconciled?: string;
  counterparty_id?: string;
  internal_account_id?: string;
  internalAccountIds: Array<string>;
  metadata?: string;
};

const TRANSACTION_PAYMENT_TYPES = makeOptionsFromObject({
  ...PRETTY_PAYMENT_TYPE_MAPPING,
  other: "Other",
});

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
    field: "payment_type",
    component: ChoiceSearch,
    label: "Payment Type",
    options: TRANSACTION_PAYMENT_TYPES,
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: DIRECTION_OPTIONS,
  },
  {
    field: "counterparty_id",
    component: CounterpartySearch,
  },
  {
    field: "description",
    component: TextSearch,
    label: "Vendor Description",
  },
  {
    key: "as_of_date",
    field: "as_of_date",
    label: "Date",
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
  {
    field: "reconciled",
    component: ChoiceSearch,
    label: "Reconciliation Status",
    options: [
      { value: "true", label: "Reconciled" },
      { value: "false", label: "Unreconciled" },
    ],
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: TRANSACTION,
  },
];

export function getTransactionReportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapTransactionsReportsQueryToVariables(
  query: TransactionReportQueryFilter,
) {
  return {
    paymentType: query.payment_type,
    direction: query.direction,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    asOfDate: dateSearchMapper(query.as_of_date),
    reconciled: query.reconciled,
    counterpartyId: query.counterparty_id,
    internalAccountIds: query.internalAccountIds,
    metadata: JSON.stringify(query.metadata),
  };
}
