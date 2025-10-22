import { isNil, omitBy } from "lodash";
import ReconciliationRuleAsyncSearch from "~/app/components/search/ReconciliationRuleAsyncSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import {
  DIRECTION_OPTIONS,
  ISO_CODES,
  makeOptionsFromObject,
  PRETTY_PAYMENT_TYPE_MAPPING,
} from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
  dateSearchMapper,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import {
  CurrencyEnum,
  ReconciledItemTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { TRANSACTION } from "../../generated/dashboard/types/resources";
import MultiChoiceSearch from "../../app/components/search/MultiChoiceSearch";
import { sanitizeSearchAmountFilter } from "../utilities/sanitizeAmount";

export type TransactionQueryFilter = {
  payment_type?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  vendor_id?: string;
  as_of_date?: DateRangeFormValues;
  reconciled?: string;
  counterparty_id?: string;
  currency?: string;
  bulk_request_id?: string;
  internal_account_ids: Array<string>;
  metadata?: string;
  reconciled_item_types?: Array<string>;
  reconciliation_rule_id?: string;
  unledgered?: string;
  unledgered_or_unreconciled?: string;
};

export const TRANSACTION_PAYMENT_TYPES = makeOptionsFromObject({
  ...PRETTY_PAYMENT_TYPE_MAPPING,
  other: "Other",
});

export const RECONCILED_ITEM_TYPE_OPTIONS = [
  { value: ReconciledItemTypeEnum.PaymentOrderAttempt, label: "Payment Order" },
  { value: ReconciledItemTypeEnum.PaperItem, label: "Paper Item" },
  { value: ReconciledItemTypeEnum.Reversal, label: "Reversal" },
  { value: ReconciledItemTypeEnum.Return, label: "Return" },
  {
    value: ReconciledItemTypeEnum.IncomingPaymentDetail,
    label: "Incoming Payment Detail",
  },
  { value: ReconciledItemTypeEnum.ExpectedPayment, label: "Expected Payment" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    disabled: false,
    showAllAccountsByDefault: true,
  },
];

const ASSOCIATED_ADDITIONAL_SEARCH_FIELDS: string[] = [
  "payment_type",
  "direction",
  "description",
  "as_of_date",
  "amount",
  "currency",
  "reconciled",
  "reconciled_item_types",
  "metadata",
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
    field: "vendor_id",
    component: TextSearch,
    label: "Vendor Id",
  },
  {
    field: "vendor_customer_id",
    component: TextSearch,
    label: "Vendor Customer Id",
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
    field: "currency",
    component: ChoiceSearch,
    label: "Currency",
    options: ISO_CODES.map((c) => ({ value: c, label: c })),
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
    key: "reconciliation_rule_id",
    field: "reconciliation_rule_id",
    component: ReconciliationRuleAsyncSearch,
    label: "Reconciliation Rule",
  },
  {
    field: "reconciled_item_types",
    component: MultiChoiceSearch,
    label: "Reconciled Item Types",
    options: RECONCILED_ITEM_TYPE_OPTIONS,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: TRANSACTION,
  },
  {
    key: "bulk_request_id",
    field: "bulk_request_id",
    component: TextSearch,
    label: "Bulk Request ID",
  },
  {
    field: "unledgered",
    component: ChoiceSearch,
    label: "Unledgered",
    options: [{ value: "true", label: "Unledgered" }],
  },
];

export function getTransactionSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

/**
 * Legacy mapping function to convert query string to graphql arguments
 */
export function mapTransactionQueryToVariables(query: Record<string, unknown>) {
  return {
    paymentType: query.payment_type,
    direction: query.direction,
    amount: sanitizeSearchAmountFilter(query),
    description: query.description,
    vendorId: query.vendor_id,
    vendorCustomerId: query.vendor_customer_id,
    asOfDate: dateSearchMapper(query.as_of_date as Record<string, unknown>),
    bulkRequestId: query.bulk_request_id,
    reconciled: query.reconciled,
    counterpartyId: query.counterparty_id,
    internalAccountIds: query.internal_account_ids,
    metadata: JSON.stringify(query.metadata),
    currency: query.currency as CurrencyEnum,
    reconciledItemTypes: query.reconciled_item_types,
    reconciliationRuleId: query.reconciliation_rule_id,
    unledgered: query.unledgered,
    unledgeredOrUnreconciled: query.unledgeredOrUnreconciled,
  };
}

/**
 * Mapping function to convert query string (in new format) to graphql arguments
 */
export function mapNewTransactionQueryToVariables(
  query: Record<string, unknown>,
) {
  let reconciled: "true" | "false" | null = null;
  if (query?.reconciled) {
    reconciled = query?.reconciled === "reconciled" ? "true" : "false";
  }
  let unledgered: "true" | null = null;
  if (query?.unledgered) {
    unledgered = query?.unledgered === "unledgered" ? "true" : null;
  }
  let unledgeredOrUnreconciled: "true" | null = null;
  if (query?.unledgeredOrUnreconciled) {
    unledgeredOrUnreconciled =
      query?.unledgeredOrUnreconciled === "unledgered_or_unreconciled"
        ? "true"
        : null;
  }
  return {
    ...query,
    reconciled,
    unledgered,
    unledgeredOrUnreconciled,
    asOfDate: query.asOfDate
      ? dateSearchMapper(query.asOfDate as DateRangeFormValues)
      : undefined,
  };
}

/**
 * Mapping function to convert legacy query string values to the new filter format
 */
export function mapLegacyQueryToNewFormat(query: Record<string, unknown>) {
  let reconciled: "reconciled" | "unreconciled" | null = null;
  if (query?.reconciled) {
    reconciled = query?.reconciled === "true" ? "reconciled" : "unreconciled";
  }
  let unledgered: "unledgered" | null = null;
  if (query?.unledgered) {
    unledgered = query?.unledgered === "true" ? "unledgered" : null;
  }
  let unledgeredOrUnreconciled: "unledgered_or_unreconciled" | null = null;
  if (query?.unledgeredOrUnreconciled) {
    unledgeredOrUnreconciled =
      query?.unledgeredOrUnreconciled === "true"
        ? "unledgered_or_unreconciled"
        : null;
  }
  return {
    direction: query.direction,
    description: query.description,
    reconciled,
    metadata: JSON.stringify(query.metadata),
    currency: query.currency,
    paymentType: query.payment_type,
    vendorId: query.vendor_id,
    vendorCustomerId: query.vendor_customer_id,
    bulkRequestId: query.bulk_request_id,
    counterpartyId: query.counterparty_id,
    internalAccountIds: query.internal_account_ids,
    reconciledItemTypes: query.reconciled_item_types,
    reconciliationRuleId: query.reconciliation_rule_id,
    amount: query.amount,
    // Ensure there are no empty keys so that isEqual evaluates correctly
    asOfDate: omitBy(query.as_of_date as Record<string, unknown>, isNil),
    unledgered,
    unledgeredOrUnreconciled,
  };
}

/** Mapping function to convert the new filter format to the old format (for CSV exports) */
export function mapFiltersToLegacyFormat(filters: Record<string, unknown>) {
  let reconciled: "true" | "false" | null = null;
  if (filters?.reconciled) {
    reconciled = filters?.reconciled === "reconciled" ? "true" : "false";
  }
  let unledgered: "true" | null = null;
  if (filters?.unledgered) {
    unledgered = filters?.unledgered === "unledgered" ? "true" : null;
  }
  let unledgeredOrUnreconciled: "true" | null = null;
  if (filters?.unledgeredOrUnreconciled) {
    unledgeredOrUnreconciled =
      filters?.unledgeredOrUnreconciled === "unledgered_or_unreconciled"
        ? "true"
        : null;
  }
  return {
    direction: filters.direction,
    description: filters.description,
    reconciled,
    metadata: filters.metadata
      ? (JSON.parse(filters.metadata as string) as Record<string, unknown>)
      : undefined,
    currency: filters.currency,
    payment_type: filters.paymentType,
    vendor_id: filters.vendorId,
    vendor_customer_id: filters.vendorCustomerId,
    bulkRequestId: filters.bulk_request_id,
    counterparty_id: filters.counterpartyId,
    internal_account_ids: filters.internalAccountIds,
    reconciled_item_types: filters.reconciledItemTypes,
    reconciliation_rule_id: filters.reconciliationRuleId,
    amount: filters.amount,
    // Ensure there are no empty keys so that isEqual evaluates correctly
    as_of_date: filters.asOfDate,
    unledgered,
    unledgeredOrUnreconciled,
  };
}

export function getAssociatedTransactionSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS.filter((component) =>
      ASSOCIATED_ADDITIONAL_SEARCH_FIELDS.includes(component.field),
    ),
    disabled,
  );
}
