import { ISO_CODES } from "../constants";
import {
  PAYMENT_TYPE_OPTIONS_WITH_PRIORITY,
  DIRECTION_OPTIONS,
  PAYMENT_ORDER_STATUS_OPTIONS,
  LEDGER_SYNC_STATUS_OPTIONS,
  TRANSACTION_MONITORING_ENABLED_STATUS_OPTIONS,
  ALL_ACCOUNTS_ID,
} from "../../app/constants";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import TextSearch from "../../app/components/search/TextSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";
import {
  CurrencyEnum,
  PaymentOrder__StatusEnum,
  PaymentTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import { PAYMENT_ORDER } from "../../generated/dashboard/types/resources";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

type PaymentOrderQueryFilter = {
  status?: string;
  type_with_priority?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  effective_date?: DateRangeFormValues;
  process_after?: DateRangeFormValues;
  ledger_sync_status?: string;
  counterparty_id?: string;
  originating_account_ids?: Array<string>;
  metadata?: string;
  transaction_id?: string;
  currency?: string;
  reference_number?: string;
  id?: string;
  transaction_monitoring_enabled?: string;
  batch_id?: string;
  bulk_request_id?: string;
  invoice_id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "originating_account_ids",
    component: MultiAccountSearch,
    disabled: false,
    showAllAccountsByDefault: true,
  },
];

const ASSOCIATED_ADDITIONAL_SEARCH_FIELDS: string[] = [
  "type_with_priority",
  "direction",
  "status",
  "effective_date",
  "amount",
  "metadata",
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "type_with_priority",
    component: ChoiceSearch,
    label: "Payment Type",
    options: PAYMENT_TYPE_OPTIONS_WITH_PRIORITY,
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
    label: "Counterparty",
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: PAYMENT_ORDER_STATUS_OPTIONS,
  },
  {
    key: "transaction_id",
    field: "transaction_id",
    component: TextSearch,
    label: "Transaction ID",
  },
  {
    key: "effective_date",
    field: "effective_date",
    label: "Payment Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    key: "process_after",
    field: "process_after",
    label: "Process After",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    field: "ledger_sync_status", // TODO(laura): Change to match label value for aria-label
    component: ChoiceSearch,
    label: "Accounting Sync Status",
    options: LEDGER_SYNC_STATUS_OPTIONS,
  },
  {
    key: "currency",
    field: "currency",
    component: ChoiceSearch,
    label: "Currency",
    options: ISO_CODES.map((c) => ({ value: c, label: c })),
  },
  {
    key: "reference_number",
    field: "reference_number",
    component: TextSearch,
    label: "Reference Number",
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
    key: "id",
    field: "id",
    component: TextSearch,
    label: "Payment Order ID",
  },
  {
    field: "transaction_monitoring_enabled",
    component: ChoiceSearch,
    label: "Transaction Monitoring",
    options: TRANSACTION_MONITORING_ENABLED_STATUS_OPTIONS,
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
    resource: PAYMENT_ORDER,
  },
];

export function mapPaymentOrderQueryToVariables(
  query: PaymentOrderQueryFilter,
) {
  return {
    status: query.status as PaymentOrder__StatusEnum,
    typeWithPriority: query.type_with_priority as PaymentTypeEnum,
    direction: query.direction,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    effectiveDate: dateSearchMapper(query.effective_date),
    processAfter: dateSearchMapper(query.process_after),
    ledgerSyncStatus: query.ledger_sync_status,
    counterpartyId: query.counterparty_id,
    originatingAccountIds: query.originating_account_ids || [ALL_ACCOUNTS_ID],
    metadata: JSON.stringify(query.metadata),
    transactionId: query.transaction_id,
    currency: query.currency as CurrencyEnum,
    referenceNumber: query.reference_number,
    id: query.id,
    transactionMonitoringEnabled:
      query.transaction_monitoring_enabled === "enabled",
    bulkRequestId: query.bulk_request_id,
    invoiceId: query.invoice_id,
  };
}

export function getPaymentOrderSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function getAssociatedPaymentOrderSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS.filter((component) =>
      ASSOCIATED_ADDITIONAL_SEARCH_FIELDS.includes(component.field),
    ),
    disabled,
  );
}
