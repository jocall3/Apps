import ReconciliationRuleAsyncSearch from "~/app/components/search/ReconciliationRuleAsyncSearch";
import KeyValueSearch from "~/app/components/search/KeyValueSearch";
import {
  DIRECTION_OPTIONS,
  EXPECTED_PAYMENT_STATUS_OPTIONS,
  PAYMENT_TYPE_OPTIONS,
  ALL_ACCOUNTS_ID,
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
import {
  ExpectedPayment__StatusEnum,
  ReconciliationMethodEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { EXPECTED_PAYMENT } from "../../generated/dashboard/types/resources";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type ExpectedPaymentQueryFilter = {
  status?: ExpectedPayment__StatusEnum;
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
  internal_account_ids?: Array<string>;
  bulk_request_id?: string;
  reconciliation_rule_id?: string;
  custom_identifiers?: string;
  invoice_id?: string;
  metadata?: string;
};

export const RECONCILIATION_METHOD_OPTIONS = [
  { value: "automatic", label: "Automatic" },
  { value: "manual", label: "Manual" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    showAllAccountsByDefault: true,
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
    key: "reconciliation_rule_id",
    field: "reconciliation_rule_id",
    component: ReconciliationRuleAsyncSearch,
    label: "Reconciliation Rule",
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
    key: "bulk_request_id",
    field: "bulk_request_id",
    component: TextSearch,
    label: "Bulk Request ID",
  },
  {
    key: "invoice_id",
    field: "invoice_id",
    component: TextSearch,
    label: "Invoice ID",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: EXPECTED_PAYMENT,
  },
  {
    field: "custom_identifiers",
    component: KeyValueSearch,
    label: "Custom Identifiers",
    name: "custom_identifiers",
  },
];

export function getExpectedPaymentSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function mapExpectedPaymentQueryToVariables(
  query: ExpectedPaymentQueryFilter,
) {
  return {
    status: [query.status] as Array<ExpectedPayment__StatusEnum>,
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
    internalAccountIds: query.internal_account_ids || [ALL_ACCOUNTS_ID],
    metadata: JSON.stringify(query.metadata),
    bulkRequestId: query.bulk_request_id,
    reconciliationRuleId: query.reconciliation_rule_id,
    customIdentifiers: JSON.stringify(query.custom_identifiers),
    invoiceId: query.invoice_id,
  };
}

/**
 * Mapping function to convert query string (in new format) to graphql arguments
 */
export function mapNewExpectedPaymentQueryToVariables(
  query: Record<string, unknown>,
) {
  return {
    ...query,
    date: query.date
      ? dateSearchMapper(query.date as DateRangeFormValues)
      : undefined,
    createdAt: query.createdAt
      ? dateSearchMapper(query.createdAt as DateRangeFormValues, true)
      : undefined,
  };
}
