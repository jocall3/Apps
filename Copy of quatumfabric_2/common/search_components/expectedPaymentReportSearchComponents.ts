import {
  DIRECTION_OPTIONS,
  EXPECTED_PAYMENT_STATUS_OPTIONS,
  PAYMENT_TYPE_OPTIONS,
} from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import TextSearch from "../../app/components/search/TextSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch, {
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { AllAccountsSelectionBehaviorEnum } from "../../app/containers/MultiAccountSelect";
import { ReconciliationMethodEnum } from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { EXPECTED_PAYMENT } from "../../generated/dashboard/types/resources";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type ExpectedPaymentReportQueryFilter = {
  status?: string;
  payment_type?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  statement_descriptor?: string;
  reconciliation_method?: ReconciliationMethodEnum;
  virtual_account_name?: string;
  virtual_account_number?: string;
  date?: DateRangeFormValues;
  counterparty_id?: string;
  internal_account_ids?: string;
  metadata?: string;
};

const RECONCILIATION_METHOD_OPTIONS = [
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    label: "Account",
    component: MultiAccountSearch,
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
    options: PAYMENT_TYPE_OPTIONS,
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
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: EXPECTED_PAYMENT_STATUS_OPTIONS,
  },
  {
    key: "date",
    field: "date",
    label: "Expected Date",
    component: DateSearch,
  },
  {
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    key: "statement_descriptor",
    field: "statement_descriptor",
    component: TextSearch,
    label: "Statement Description",
  },
  {
    key: "reconciliation_method",
    field: "reconciliation_method",
    component: ChoiceSearch,
    label: "Reconciliation Method",
    options: RECONCILIATION_METHOD_OPTIONS,
  },
  {
    key: "virtual_account_name",
    field: "virtual_account_name",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    key: "virtual_account_number",
    field: "virtual_account_number",
    component: TextSearch,
    label: "Virtual Account Number",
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
    resource: EXPECTED_PAYMENT,
  },
];

export function getExpectedPaymentReportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapExpectedPaymentReportQueryToVariables(
  query: ExpectedPaymentReportQueryFilter,
) {
  return {
    status: query.status,
    paymentType: query.payment_type,
    direction: query.direction,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    statementDescriptor: query.statement_descriptor,
    virtualAccountName: query.virtual_account_name,
    virtualAccountNumber: query.virtual_account_number,
    reconciliationMethod: query.reconciliation_method,
    date: dateSearchMapper(query.date),
    counterpartyId: query.counterparty_id,
    internalAccountIds: query.internal_account_ids,
    metadata: JSON.stringify(query.metadata),
  };
}
