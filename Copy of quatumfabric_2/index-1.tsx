import moment from "moment";
import { BadgeType } from "../../common/ui-components";
import {
  ExpectedPayment__StatusEnum,
  OperationalStatusEnum,
  PaymentOrder__StatusEnum,
} from "../../generated/dashboard/graphqlSchema";

export function makeOptionsFromObject(input: {
  [key: string]: string;
}): { value: string; label: string }[] {
  return Object.entries(input).map(([value, label]) => ({
    value,
    label,
  }));
}

export const ROLE_PERMISSION_MAPPING = {
  manage: "Manage and Edit Access",
  manage_review: "Manage, Review, and Edit Access",
  review_edit: "Review and Edit Access",
  read: "View Only Access",
  full_read: "Full View Only Access",
  partial_read: "Partial View Only Access",
  per_account: "Per-Account Access",
  none: "No Access",
};

export const ROLE_ORGANIZATION_MAPPING: Record<string, string> = {
  "organization:manage": ROLE_PERMISSION_MAPPING.manage,
  "organization:read": ROLE_PERMISSION_MAPPING.read,
  "organization:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_DEVELOPER_MAPPING: Record<string, string> = {
  "developer:manage": ROLE_PERMISSION_MAPPING.manage,
  "developer:read": ROLE_PERMISSION_MAPPING.read,
  "developer:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_COUNTERPARTY_MAPPING: Record<string, string> = {
  "counterparties:manage": ROLE_PERMISSION_MAPPING.manage,
  "counterparties:read": ROLE_PERMISSION_MAPPING.read,
  "counterparties:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_LEDGER_MAPPING: Record<string, string> = {
  "ledgers:manage": ROLE_PERMISSION_MAPPING.manage,
  "ledgers:read": ROLE_PERMISSION_MAPPING.read,
  "ledgers:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_EXTERNAL_ACCOUNT_MAPPING: Record<string, string> = {
  "external_accounts:manage": ROLE_PERMISSION_MAPPING.manage,
  "external_accounts:full_read": ROLE_PERMISSION_MAPPING.full_read,
  "external_accounts:read": ROLE_PERMISSION_MAPPING.partial_read,
  "external_accounts:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_EXTERNAL_ACCOUNT_API_MAPPING: Record<string, string> = {
  "external_accounts:manage": ROLE_PERMISSION_MAPPING.manage,
  "external_accounts:full_read": ROLE_PERMISSION_MAPPING.read,
  "external_accounts:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_COMPLIANCE_MAPPING: Record<string, string> = {
  "compliance:manage": ROLE_PERMISSION_MAPPING.manage_review,
  "compliance:readwrite": ROLE_PERMISSION_MAPPING.review_edit,
  "compliance:read": ROLE_PERMISSION_MAPPING.read,
  "compliance:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_COMPLIANCE_API_MAPPING: Record<string, string> = {
  "compliance:manage": ROLE_PERMISSION_MAPPING.manage_review,
  "compliance:read": ROLE_PERMISSION_MAPPING.read,
  "compliance:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_PARTNER_SEARCH_MAPPING: Record<string, string> = {
  "partner_search:manage": ROLE_PERMISSION_MAPPING.manage,
  "partner_search:read": ROLE_PERMISSION_MAPPING.read,
  "partner_search:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_API_KEYS_MAPPING: Record<string, string> = {
  "api_keys:manage": ROLE_PERMISSION_MAPPING.manage,
  "api_keys:read": ROLE_PERMISSION_MAPPING.read,
  "api_keys:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_CUSTOMER_ADMIN_TOOLS_MAPPING: Record<string, string> = {
  "customer_admin_tools:manage": ROLE_PERMISSION_MAPPING.manage,
  "customer_admin_tools:read": ROLE_PERMISSION_MAPPING.read,
  "customer_admin_tools:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_PARTNER_ADMIN_TOOLS_MAPPING: Record<string, string> = {
  "partner_admin_tools:manage": ROLE_PERMISSION_MAPPING.manage,
  "partner_admin_tools:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_ENGINEERING_DEBUG_TOOLS_MAPPING: Record<string, string> = {
  "engineering_debug_tools:manage": ROLE_PERMISSION_MAPPING.manage,
  "engineering_debug_tools:none": ROLE_PERMISSION_MAPPING.none,
};

export const ROLE_ORGANIZATION_OPTIONS = makeOptionsFromObject(
  ROLE_ORGANIZATION_MAPPING,
);
export const ROLE_DEVELOPER_OPTIONS = makeOptionsFromObject(
  ROLE_DEVELOPER_MAPPING,
);
export const ROLE_COUNTERPARTY_OPTIONS = makeOptionsFromObject(
  ROLE_COUNTERPARTY_MAPPING,
);
export const ROLE_LEDGER_OPTIONS = makeOptionsFromObject(ROLE_LEDGER_MAPPING);
export const ROLE_EXTERNAL_ACCOUNT_OPTIONS = makeOptionsFromObject(
  ROLE_EXTERNAL_ACCOUNT_MAPPING,
);
export const ROLE_EXTERNAL_ACCOUNT_API_OPTIONS = makeOptionsFromObject(
  ROLE_EXTERNAL_ACCOUNT_API_MAPPING,
);
export const ROLE_COMPLIANCE_OPTIONS = makeOptionsFromObject(
  ROLE_COMPLIANCE_MAPPING,
);
export const ROLE_COMPLIANCE_API_OPTIONS = makeOptionsFromObject(
  ROLE_COMPLIANCE_API_MAPPING,
);
export const ROLE_PARTNER_SEARCH_OPTIONS = makeOptionsFromObject(
  ROLE_PARTNER_SEARCH_MAPPING,
);

export const ROLE_API_KEY_OPTIONS = makeOptionsFromObject(
  ROLE_API_KEYS_MAPPING,
);

export const ROLE_CUSTOMER_ADMIN_TOOLS_OPTIONS = makeOptionsFromObject(
  ROLE_CUSTOMER_ADMIN_TOOLS_MAPPING,
);

export const ROLE_PARTNER_ADMIN_TOOLS_OPTIONS = makeOptionsFromObject(
  ROLE_PARTNER_ADMIN_TOOLS_MAPPING,
);

export const ROLE_ENGINEERING_DEBUG_TOOLS_OPTIONS = makeOptionsFromObject(
  ROLE_ENGINEERING_DEBUG_TOOLS_MAPPING,
);

export const ACCOUNT_PERMISSIONS_MAPPING: Record<string, string> = {
  "accounts:manage": ROLE_PERMISSION_MAPPING.manage_review,
  "accounts:read": ROLE_PERMISSION_MAPPING.read,
  "accounts:none": ROLE_PERMISSION_MAPPING.none,
  "accounts:partial": ROLE_PERMISSION_MAPPING.per_account,
};

export const PER_ACCOUNT_PERMISSIONS_MAPPING: Record<string, string> = {
  "accounts:manage": ROLE_PERMISSION_MAPPING.manage_review,
  "accounts:read": ROLE_PERMISSION_MAPPING.read,
  "accounts:none": ROLE_PERMISSION_MAPPING.none,
};

export const ACCOUNT_PERMISSIONS_OPTIONS = makeOptionsFromObject(
  ACCOUNT_PERMISSIONS_MAPPING,
);

export const OPERATIONAL_STATUSES = [
  OperationalStatusEnum.Deactivated,
  OperationalStatusEnum.Operational,
  OperationalStatusEnum.Preview,
  OperationalStatusEnum.Trial,
];

export const PAYMENT_ORDER_STATUSES = {
  pending: "Pending",
  needs_approval: "Needs Approval",
  approved: "Approved",
  denied: "Denied",
  processing: "Processing",
  sent: "Sent",
  completed: "Completed",
  returned: "Returned",
  failed: "Failed",
  reversed: "Reversed",
  cancelled: "Cancelled",
};

export const PAYMENT_ORDER_STATUS_OPTIONS = makeOptionsFromObject(
  PAYMENT_ORDER_STATUSES,
);

export const PAYMENT_ORDER_STATUS_TO_BADGE: Record<
  PaymentOrder__StatusEnum,
  BadgeType
> = {
  [PaymentOrder__StatusEnum.Approved]: BadgeType.Success,
  [PaymentOrder__StatusEnum.Cancelled]: BadgeType.Warning,
  [PaymentOrder__StatusEnum.Completed]: BadgeType.Success,
  [PaymentOrder__StatusEnum.Denied]: BadgeType.Critical,
  [PaymentOrder__StatusEnum.Failed]: BadgeType.Critical,
  [PaymentOrder__StatusEnum.NeedsApproval]: BadgeType.Cool,
  [PaymentOrder__StatusEnum.Pending]: BadgeType.Purple,
  [PaymentOrder__StatusEnum.Processing]: BadgeType.Cool,
  [PaymentOrder__StatusEnum.Returned]: BadgeType.Success,
  [PaymentOrder__StatusEnum.Reversed]: BadgeType.Warm,
  [PaymentOrder__StatusEnum.Sent]: BadgeType.Default,
};

export const TRANSACTION_MONITORING_ENABLED_STATUS = {
  enabled: "Enabled",
  disabled: "Disabled",
};

export const TRANSACTION_MONITORING_ENABLED_STATUS_OPTIONS =
  makeOptionsFromObject(TRANSACTION_MONITORING_ENABLED_STATUS);

export const PAPER_ITEM_STATUSES = {
  pending: "Pending",
  completed: "Completed",
  returned: "Returned",
};

export const PAPER_ITEM_STATUS_OPTIONS =
  makeOptionsFromObject(PAPER_ITEM_STATUSES);

export const INCOMING_PAYMENT_DETAILS_STATUSES = {
  pending: "Pending",
  completed: "Completed",
  returned: "Returned",
};

export const INCOMING_PAYMENT_DETAILS_STATUS_OPTIONS = makeOptionsFromObject(
  INCOMING_PAYMENT_DETAILS_STATUSES,
);

export const EXPECTED_PAYMENT_STATUSES = {
  unreconciled: "Unreconciled",
  partially_reconciled: "Partially Reconciled",
  reconciled: "Reconciled",
  archived: "Deleted",
};

export const EXPECTED_PAYMENT_STATUS_OPTIONS = makeOptionsFromObject(
  EXPECTED_PAYMENT_STATUSES,
);

export const EXPECTED_PAYMENT_STATUS_TO_BADGE: Record<
  ExpectedPayment__StatusEnum,
  BadgeType
> = {
  [ExpectedPayment__StatusEnum.Archived]: BadgeType.Warning,
  [ExpectedPayment__StatusEnum.PartiallyReconciled]: BadgeType.Cool,
  [ExpectedPayment__StatusEnum.Reconciled]: BadgeType.Success,
  [ExpectedPayment__StatusEnum.Unreconciled]: BadgeType.Default,
};

export const PRETTY_PAYMENT_TYPE_MAPPING: Record<string, string> = {
  ach: "ACH",
  au_becs: "AU BECS",
  bacs: "Bacs",
  bankgirot: "Bankgirot",
  book: "Book Transfer",
  card: "Card",
  chats: "CHATS",
  check: "Check",
  cross_border: "Cross Border",
  dk_nets: "DK Nets",
  eft: "EFT",
  hu_ics: "HU ICS",
  interac: "Interac",
  masav: "Masav EFT",
  mx_ccen: "MX CCEN",
  neft: "NEFT",
  nics: "NICS",
  nz_becs: "NZ BECS",
  pl_elixir: "PL ELIXIR",
  provxchange: "ProvXchange",
  ro_sent: "RO SENT",
  rtp: "RTP",
  sg_giro: "SG GIRO",
  sen: "SEN",
  sepa: "SEPA",
  sic: "SIC",
  sknbi: "SKNBI",
  signet: "Signet",

  wire: "Wire",
  zengin: "Zengin",
};

// Make sure you also add your payment type to:
// - `app/javascript/src/app/constants/index.ts`
// - `app/javascript/src/app/containers/payment_order_form/PaymentMethod.tsx`
// - `app/models/payment_order.rb
export const PRETTY_PAYMENT_TYPE_MAPPING_WITH_PRIORITY: Record<string, string> =
  {
    ach_high: "Same-Day ACH",
    ach: "ACH",
    au_becs: "AU BECS",
    bacs: "Bacs",
    bankgirot: "Bankgirot",
    book: "Book Transfer",
    chats: "CHATS",
    check_high: "Check (Overnight)",
    check: "Check (First-Class Mail)",
    cross_border: "Cross Border",
    dk_nets: "DK Nets",
    eft_high: "High Priority EFT",
    eft: "EFT",
    hu_ics: "HU ICS",
    interac: "Interac",
    masav: "Masav EFT",
    mx_ccen: "MX CCEN",
    neft: "NEFT",
    nics: "NICS",
    nz_becs: "NZ BECS",
    pl_elixir: "PL ELIXIR",
    provxchange: "ProvXchange",
    ro_sent: "RO SENT",
    rtp: "RTP",
    sg_giro: "SG GIRO",
    sen: "SEN",
    sepa: "SEPA",
    sic: "SIC",
    sknbi: "SKNBI",
    signet: "Signet",
    wire: "Wire",
    zengin: "Zengin",
  };

export const PRETTY_CROSS_BORDER_PAYMENT_SUBTYPE_MAPPING: Record<
  string,
  string
> = {
  au_becs: "AU BECS",
  bacs: "Bacs",
  bankgirot: "Bankgirot",
  chats: "CHATS",
  dk_nets: "DK Nets",
  eft: "EFT",
  hu_ics: "HU ICS",
  masav: "Masav EFT",
  mx_ccen: "MX CCEN",
  neft: "NEFT",
  nics: "NICS",
  nz_becs: "NZ BECS",
  pl_elixir: "PL ELIXIR",
  ro_sent: "RO SENT",
  sg_giro: "SG GIRO",
  sepa: "SEPA",
  sic: "SIC",
  sknbi: "SKNBI",
  zengin: "Zengin",
};

export const PRETTY_CROSS_BORDER_PAYMENT_SUBTYPE_MAPPING_WITH_CURRENCY: Record<
  string,
  Record<string, string>
> = {
  au_becs: {
    label: "AU BECS",
    currency: "AUD",
  },
  bacs: {
    label: "Bacs",
    currency: "GBP",
  },
  bankgirot: {
    label: "Bankgirot",
    currency: "SEK",
  },
  chats: {
    label: "CHATS",
    currency: "HKD",
  },
  dk_nets: {
    label: "DK Nets",
    currency: "DKK",
  },
  eft: {
    label: "EFT",
    currency: "CAD",
  },
  hu_ics: {
    label: "HU ICS",
    currency: "HUF",
  },
  masav: {
    label: "Masav EFT",
    currency: "ILS",
  },
  mx_ccen: {
    label: "MX CCEN",
    currency: "MXN",
  },
  neft: {
    label: "NEFT",
    currency: "INR",
  },
  nics: {
    label: "NICS",
    currency: "NOK",
  },
  nz_becs: {
    label: "NZ BECS",
    currency: "NZD",
  },
  pl_elixir: {
    label: "PL ELIXIR",
    currency: "PLN",
  },
  ro_sent: {
    label: "RO SENT",
    currency: "RON",
  },
  sg_giro: {
    label: "SG GIRO",
    currency: "SGD",
  },
  sepa: {
    label: "SEPA",
    currency: "EUR",
  },
  sic: {
    label: "SIC",
    currency: "CHF",
  },
  sknbi: {
    label: "SKNBI",
    currency: "IDR",
  },
  zengin: {
    label: "Zengin",
    currency: "JPY",
  },
};

export const PAYMENT_TYPE_OPTIONS = makeOptionsFromObject(
  PRETTY_PAYMENT_TYPE_MAPPING,
);
export const PAYMENT_TYPE_OPTIONS_WITH_PRIORITY = makeOptionsFromObject(
  PRETTY_PAYMENT_TYPE_MAPPING_WITH_PRIORITY,
);
export const PRETTY_CROSS_BORDER_PAYMENT_SUBTYPE_OPTIONS =
  makeOptionsFromObject(PRETTY_CROSS_BORDER_PAYMENT_SUBTYPE_MAPPING);

// Make sure you also add your return type to:
// - `app/javascript/src/app/constants/index.ts`
// - `app/models/return.rb
// - `swagger/v1/swagger.yaml`
export const PRETTY_RETURN_TYPE_MAPPING: Record<string, string> = {
  ach_noc: "ACH NOC",
  ach: "ACH",
  au_becs: "BECS",
  bacs: "Bacs",
  book: "Book",
  check: "Check",
  eft: "EFT",
  interac: "Interac",
  manual: "Manual",
  paper_item: "Paper Item",
  sepa: "Sepa",
  wire: "Wire",
};

export const RETURN_TYPE_OPTIONS = makeOptionsFromObject(
  PRETTY_RETURN_TYPE_MAPPING,
);

export const DIRECTION_OPTIONS = [
  { value: "credit", label: "Credit" },
  { value: "debit", label: "Debit" },
];

export const FOREIGN_EXCHANGE_INDICATOR_OPTIONS: Record<string, string>[] = [
  { value: "fixed_to_variable", label: "Fixed-to-Variable" },
  { value: "variable_to_fixed", label: "Variable-to-Fixed" },
];

export enum ForeignExchangeAmountEnum {
  BaseAmount = "baseAmount",
  TargetAmount = "targetAmount",
}

export const RECEIVING_ENTITY_TYPE_OPTIONS = [
  { value: "InternalAccount", label: "Internal Account" },
  { value: "ExternalAccount", label: "External Account" },
];

export const DECISION_SCORE_OPTIONS: Record<string, string>[] = [
  { value: "low", label: "Low Risk" },
  { value: "medium", label: "Medium Risk" },
  { value: "high", label: "High Risk" },
  { value: "very_high", label: "Very High Risk" },
];

export const DECISION_TYPE_OPTIONS: Record<string, string>[] = [
  { value: "user_onboarding", label: "User Onboarding" },
  { value: "transaction_monitoring", label: "Transaction Monitoring" },
];

export const CREATION_SOURCE_OPTIONS = [
  { value: "api", label: "Through the API" },
  { value: "public_dashboard", label: "On the Counterparty Form" },
  { value: "dashboard_form", label: "By a User Manually" },
  { value: "bulk_import", label: "Through a Bulk Import" },
  { value: "sweep_rule", label: "By an Automated Sweep" },
];

export const VERIFIED_BY_OPTIONS = [{ value: "plaid", label: "Plaid" }];

export const BUSINESS_NAME_OPTIONS: Record<string, string>[] = [
  { value: "verified", label: "Verified" },
  { value: "similar_match", label: "Similar Match" },
  { value: "alternate_name", label: "Alternate Name" },
  { value: "unverified", label: "Unverified" },
];

export const ADDRESS_VERIFICATION_OPTIONS: Record<string, string>[] = [
  { value: "verified", label: "Verified" },
  { value: "approximate_match", label: "Approximate Match" },
  { value: "similar_match", label: "Similar Match" },
  { value: "incomplete_match", label: "Incomplete Match" },
  { value: "unverified", label: "Unverified" },
];

export const TIN_OPTIONS: Record<string, string>[] = [
  { value: "found", label: "Found" },
  { value: "not_found", label: "Not Found" },
  { value: "mismatch", label: "Mismatch" },
  { value: "error", label: "Error" },
];

export const PEOPLE_VERIFICATION_OPTIONS: Record<string, string>[] = [
  { value: "verified", label: "Verified" },
  { value: "partial_match", label: "Partial Match" },
  { value: "unverified", label: "Unverified" },
];

export const WATCHLIST_OPTIONS: Record<string, string>[] = [
  { value: "no_hits", label: "No Hits" },
  { value: "hits", label: "Hits" },
];

export const SOS_DOMESTIC_OPTIONS: Record<string, string>[] = [
  { value: "domestic_active", label: "Domestic Active" },
  { value: "domestic_missing", label: "Domestic Missing" },
  { value: "domestic_inactive", label: "Domestic Inactive" },
  { value: "domestic_unknown", label: "Domestic Unknown" },
];

export const SOS_MATCH_OPTIONS: Record<string, string>[] = [
  { value: "submitted_active", label: "Submitted Active" },
  { value: "submitted_not_registered", label: "Submitted Not Registered" },
  { value: "submitted_inactive", label: "Submitted Inactive" },
  { value: "submitted_unknown", label: "Submitted Unknown" },
];

export const SOS_ACTIVE_OPTIONS: Record<string, string>[] = [
  { value: "active", label: "Active" },
];

export const SOS_INACTIVE_OPTIONS: Record<string, string>[] = [
  { value: "partially_inactive", label: "Partially Inactive" },
  { value: "inactive", label: "Inactive" },
  { value: "not_registered_or_inactive", label: "Not Registered or Inactive" },
];

export const SOS_UNKNOWN_OPTIONS: Record<string, string>[] = [
  { value: "partially_unknown", label: "Partially Unknown" },
];

export const SOS_NOT_FOUND_OPTIONS: Record<string, string>[] = [
  { value: "not_found", label: "Not Found" },
];

export const ADDRESS_PROPERTY_TYPE_OPTIONS: Record<string, string>[] = [
  { value: "commercial", label: "Commercial" },
  { value: "residential", label: "Residential" },
];

export const ADDRESS_REGISTERED_AGENT_OPTIONS: Record<string, string>[] = [
  { value: "registered_agent", label: "Registered Agent" },
];

export const ADDRESS_CMRA_OPTIONS: Record<string, string>[] = [
  { value: "cmra", label: "CMRA" },
];

export const ADDRESS_DELIVERABILITY_OPTIONS: Record<string, string>[] = [
  { value: "deliverable", label: "Deliverable" },
  { value: "undeliverable", label: "Undeliverable" },
];

export const WEBSITE_STATUS_OPTIONS: Record<string, string>[] = [
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

export const WEBSITE_VERIFICATION_OPTIONS: Record<string, string>[] = [
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
];

export const WEBSITE_PARKED_OPTIONS: Record<string, string>[] = [
  { value: "parking_page", label: "Parking Page" },
];

export const INDUSTRY_OPTIONS: Record<string, string>[] = [
  { value: "no_hits", label: "No Hits" },
  { value: "hits", label: "Hits" },
];

export const PHONE_OPTIONS: Record<string, string>[] = [
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
];

export const RULE_RESOURCE_TYPE_MAPPING: Record<
  string,
  { name: string; headerCrumbs: { name: string; path: string } }
> = {
  PaymentOrder: {
    name: "Payment Order",
    headerCrumbs: {
      name: "Approval Rules",
      path: "/settings/payments/rules?section=paymentOrders",
    },
  },
  ExternalAccount: {
    name: "External Account",
    headerCrumbs: {
      name: "Approval Rules",
      path: "/settings/payments/rules?section=externalAccounts",
    },
  },
  ComplianceCase: {
    name: "Compliance Case",
    headerCrumbs: {
      name: "Case Rules",
      path: "/settings/compliance/rules",
    },
  },
  ComplianceKybRule: {
    name: "Compliance Rule",
    headerCrumbs: {
      name: "Compliance Rules",
      path: "/settings/compliance/rules",
    },
  },
};

export const RULE_KEY_MAPPING: Record<string, Record<string, string>> = {
  PaymentOrder: {
    amount: "Amount",
    metadata_keys_and_values: "Metadata",
    payment_type: "Payment Type",
    direction: "Direction",
    originating_account_id: "Internal Account",
    created_by_user: "Created By",
    creation_source: "Creation Source",
    receiving_entity_type: "Receiving Account Type",
  },
  ExternalAccount: {
    metadata_keys_and_values: "Metadata",
    created_by_user: "Created By User",
    creation_source: "Creation Source",
    verified_by: "Verified By",
  },
  ComplianceCase: {
    decision_score: "Decision Score",
    decision_type: "Decision Type",
  },
  ComplianceKybRule: {
    business_name: "Name",
    tin: "TIN",
    people_verification: "People Verification",
    watchlist: "Watchlist",
    sos_domestic: "SOS Domestic",
    sos_match: "SOS Match",
    sos_active: "SOS Active",
    sos_inactive: "SOS Inactive",
    sos_unknown: "SOS Unknown",
    sos_not_found: "SOS Not Found",
    address_property_type: "Address Property Tye",
    address_registered_agent: "Address Registered Agent",
    address_cmra: "Address CMRA",
    address_deliverability: "Address Deliverability",
    website_status: "Website Status",
    website_verification: "Website Verification",
    website_parked: "Website Parked",
    industry: "True Industry",
    phone: "Phone",
  },
};

export const RULE_VALUE_MAPPING: Record<string, string> = {
  null: "null",
  any: "any",
};

export const RULE_OPERATOR_MAPPING: Record<string, string> = {
  contains: "contains",
  eql: "is equal to",
  in: "is one of",
  less_than: "is less than",
  greater_than: "is greater than",
};

export const NEGATED_RULE_OPERATOR_MAPPING: Record<string, string> = {
  contains: "does not contain",
  eql: "is not equal to",
  in: "is not one of",
  less_than: "greater than or equal to",
  greater_than: "less than or equal to",
};

export const REQUEST_LOGS_METHOD_OPTIONS = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
].map((option) => ({ value: option, label: option }));

const RESPONSE_STATUSES_MAPPING = {
  200: "200 OK",
  201: "201 Created",
  202: "202 Accepted",
  204: "204 No Content",
  404: "404 Not Found",
  403: "403 Forbidden",
  409: "409 Conflict",
  413: "413 Payload Too Large",
  422: "422 Unprocessable Entity",
  429: "429 Too Many Requests",
  500: "500 Internal Server Error",
};

export const RESPONSE_STATUS_OPTIONS = makeOptionsFromObject(
  RESPONSE_STATUSES_MAPPING,
);

export const LEDGER_SYNC_STATUS_OPTIONS = [
  { value: "unsynced", label: "Pending Sync" },
  { value: "synced", label: "Synced" },
  { value: "skipped", label: "Skipped" },
];

export const LEDGER_TRANSACTION_STATUS_MAPPING: Record<string, string> = {
  pending: "Pending",
  posted: "Posted",
  archived: "Archived",
};

export const LEDGER_TRANSACTION_STATUS_OPTIONS = makeOptionsFromObject(
  LEDGER_TRANSACTION_STATUS_MAPPING,
);

export const LEDGER_ACCOUNT_SETTLEMENT_STATUS_MAPPING: Record<string, string> =
  {
    processing: "Processing",
    pending: "Pending",
    posted: "Posted",
    archiving: "Archiving",
    archived: "Archived",
  };

export const LEDGER_ACCOUNT_SETTLEMENT_STATUS_OPTIONS = makeOptionsFromObject(
  LEDGER_ACCOUNT_SETTLEMENT_STATUS_MAPPING,
);

const EVENTS_RESOURCE_MAPPING = {
  balance_report: "Balance Report",
  expected_payment: "Expected Payment",
  "expected_payment.async": "Expected Payment Async",
  external_account: "External Account",
  incoming_payment_detail: "Incoming Payment Detail",
  ledger_transaction: "Ledger Transaction",
  ledger_account_payout: "Ledger Account Payout",
  ledger_account_settlement: "Ledger Account Settlement",
  ledgerable_event: "Ledgerable Event",
  ledger_event_handler: "Ledger Event Handler",
  paper_item: "Paper Item",
  payment_order: "Payment Order",
  payment_reference: "Payment Reference",
  return: "Return",
  reversal: "Reversal",
  transaction: "Transaction",
  user_onboarding: "User Onboarding",
  decision: "Decision",
  case: "Case",
  bulk_request: "Bulk Request",
  bulk_result: "Bulk Result",
};

export const EVENTS_RESOURCE_OPTIONS = makeOptionsFromObject(
  EVENTS_RESOURCE_MAPPING,
);

const EVENTS_NAME_MAPPING = {
  acknowledged: "acknowledged",
  approved: "approved",
  begin_processing: "begin_processing",
  cancelled: "cancelled",
  completed: "completed",
  confirmed: "confirmed",
  created: "created",
  denied: "denied",
  expired: "expired",
  failed_verification: "failed_verification",
  failed: "failed",
  finish_processing: "finish_processing",
  nsf_deferment: "nsf_deferment",
  nsf_plaid_error_but_processing: "nsf_plaid_error_but_processing",
  overdue: "overdue",
  partially_reconciled: "partially_reconciled",
  reconciled: "reconciled",
  return_failed: "return_failed",
  returned: "returned",
  reversed: "reversed",
  tentatively_reconciled: "tentatively_reconciled",
  updated: "updated",
  unreconciled: "unreconciled",
  verified: "verified",
};

export const EVENTS_NAME_OPTIONS = makeOptionsFromObject(EVENTS_NAME_MAPPING);

const RECONCILIATION_RULES_STATUS_MAPPING = {
  inactive: "Inactive",
  active: "Active",
};

export const RECONCILIATION_RULES_STATUS_OPTIONS = makeOptionsFromObject(
  RECONCILIATION_RULES_STATUS_MAPPING,
);

export const PAYMENT_REFERENCE_TYPE_MAPPING: Record<string, string> = {
  ach_original_trace_number: "ACH Original Trace Number",
  ach_trace_number: "ACH Trace Number",
  bankprov_payment_activity_date: "BankProv Payment Activity Date",
  bankprov_payment_id: "BankProv Payment ID",
  bnk_dev_prenotification_id: "Increase Prenotification ID",
  bnk_dev_transfer_id: "Increase Transfer ID",
  bofa_end_to_end_id: "Bank of America End To End ID",
  bofa_transaction_id: "Bank of America Transaction ID",
  check_number: "Check Number",
  column_transfer_id: "Column Transfer ID",
  column_fx_quote_id: "Column Foreign Exchange (FX) Quote ID",
  column_reversal_pair_transfer_id: "Column Reversal Pair Transfer ID",
  cross_river_payment_id: "Cross River Payment ID",
  cross_river_transaction_id: "Cross River Transaction ID",
  currencycloud_conversion_id: "Currencycloud Conversion ID",
  currencycloud_payment_id: "Currencycloud Payment ID",
  dc_bank_transaction_id: "DC Bank Transaction ID",
  dwolla_transaction_id: "Dwolla Transaction ID",
  eft_trace_number: "EFT Trace Number",
  evolve_transaction_id: "Evolve Transaction ID",
  fedwire_imad: "FedWire Input Message Accountability Data (IMAD)",
  fedwire_omad: "FedWire Output Message Accountability Data (OMAD)",
  first_republic_internal_id: "First Republic Internal ID",
  goldman_sachs_collection_request_id: "Goldman Sachs Collection Request ID",
  goldman_sachs_end_to_end_id: "Goldman Sachs End To End ID",
  goldman_sachs_payment_request_id: "Goldman Sachs Payment Request ID",
  goldman_sachs_request_id: "Goldman Sachs Request ID",
  goldman_sachs_unique_payment_id: "Goldman Sachs Unique Payment ID",
  interac_message_id: "Interac Message ID",
  jpmc_ccn: "JPMC CCN",
  jpmc_end_to_end_id: "JPMC End to End ID",
  jpmc_firm_root_id: "JPMC Firm Root ID",
  jpmc_p3_id: "JPMC P3 ID",
  jpmc_payment_batch_id: "JPMC Payment Batch ID",
  jpmc_payment_information_id: "JPMC Payment Information ID",
  jpmc_payment_returned_datetime: "JPMC Payment Returned Datetime",
  lob_check_id: "Lob Check ID",
  other: "Other",
  partial_swift_mir: "Partial SWIFT Message Input Reference (MIR)",
  pnc_clearing_reference: "PNC Clearing Reference",
  pnc_instruction_id: "PNC Instruction ID",
  pnc_multipayment_id: "PNC Multipayment ID",
  pnc_payment_trace_id: "PNC Trace ID",
  rtp_instruction_id: "RTP Instruction ID",
  signet_api_reference_id: "Signet Reference ID",
  signet_confirmation_id: "Signet Confirmation ID",
  signet_request_id: "Signet Request ID",
  silvergate_payment_id: "Silvergate Payment ID",
  swift_mir: "SWIFT Message Input Reference (MIR)",
  swift_uetr: "SWIFT Unique End-to-end Transaction Reference (UETR)",
  umb_product_partner_account_number: "UMB Product Partner Account Number",
  usbank_payment_id: "US Bank Payment ID",
  wells_fargo_payment_id: "Wells Fargo Payment ID",
  wells_fargo_trace_number: "Wells Fargo Trace Number",
};

export const PAYMENT_TYPES_WITH_NSF = ["ach", "eft"];

export const PAYMENT_TYPES_WITH_TM = ["ach", "wire", "check", "eft"];

export const TRANSACTION_LINE_ITEM_TRANSACTABLE_TYPE_MAPPING = {
  PaymentOrderAttempt: "Payment Order",
  PaperItem: "Paper Item",
  Reversal: "Reversal",
  Return: "Return",
  IncomingPaymentDetail: "Incoming Payment Detail",
};

export const BALANCE_REPORT_TYPES: Record<string, string> = {
  intraday: "Intraday",
  previous_day: "Previous Day",
  real_time: "Real Time",
  other: "Other",
};

export const BALANCE_REPORT_TYPE_OPTIONS =
  makeOptionsFromObject(BALANCE_REPORT_TYPES);

export const TRANSACTION_LINE_ITEM_TRANSACTABLE_TYPE_OPTIONS =
  makeOptionsFromObject(TRANSACTION_LINE_ITEM_TRANSACTABLE_TYPE_MAPPING);

export const AUDIT_RECORD_EVENT_NAME_SUGGESTION_MAPPING: {
  [value: string]: string;
} = {
  "account_collection.create": "account_collection.create",
  "account_detail.create": "account_detail.create",
  "account_detail.read": "account_detail.read",
  "accounting/ledger.delete": "ledger.delete",
  "accounting/ledger.update": "ledger.update",
  "address.create": "address.create",
  "api_key.create": "api_key.create",
  "api_key.delete": "api_key.delete",
  "api_key.read_secret": "api_key.read_secret",
  "api_key.update": "api_key.update",
  "bulk_import.download": "bulk_import.download",
  "counterparty.create": "counterparty.create",
  "counterparty.delete": "counterparty.delete",
  "counterparty.update": "counterparty.update",
  "counterparty.read": "counterparty.read",
  "email.failed_to_send": "email.failed_to_send",
  "email.sent": "email.sent",
  "document.create": "document.create",
  "document.delete": "document.delete",
  "expected_payment.create": "expected_payment.create",
  "expected_payment.mark_as_reconciled": "expected_payment.mark_as_reconciled",
  "expected_payment.reconcile": "expected_payment.reconcile",
  "expected_payment.unreconcile": "expected_payment.unreconcile",
  "expected_payment.update": "expected_payment.update",
  "exporting/export.create": "export.create",
  "exporting/export.download": "export.download",
  "external_account.create": "external_account.create",
  "external_account.delete": "external_account.delete",
  "external_account.update": "external_account.update",
  "group.create": "group.create",
  "group.update": "group.update",
  "group_user.create": "group_user.create",
  "group_user.update": "group_user.update",
  "incoming_payment_detail.read": "incoming_payment_detail.read",
  "internal_account.create": "internal_account.create",
  "internal_account.update": "internal_account.update",
  "invoices/invoice.create": "invoice.create",
  "invoices/invoice.update": "invoice.update",
  "ledger_account.create": "ledger_account.create",
  "ledger_account.delete": "ledger_account.delete",
  "ledger_account.update": "ledger_account.update",
  "ledger.create": "ledger.create",
  "ledger.delete": "ledger.delete",
  "ledger_transaction.create": "ledger_transaction.create",
  "ledger_transaction.update": "ledger_transaction.update",
  "ledger.update": "ledger.update",
  "line_item.create": "line_item.create",
  "line_item.update": "line_item.update",
  "notification_group.create": "notification_group.create",
  "notification_group.delete": "notification_group.delete",
  "organization.update": "organization.update",
  "organization_user.create": "organization_user.create",
  "organization_user.delete": "organization_user.delete",
  "organization_user.update": "organization_user.update",
  "paper_item.update": "paper_item.update",
  "payment_order.approve": "payment_order.approve",
  "payment_order.cancel": "payment_order.cancel",
  "payment_order.create": "payment_order.create",
  "payment_order.deny": "payment_order.deny",
  "payment_order.redraft": "payment_order.redraft",
  "payment_order.reversed": "payment_order.reversed",
  "payment_order.undo_approval": "payment_order.undo_approval",
  "payment_order.update": "payment_order.update",
  "reporting/folder.create": "report_folder.create",
  "reporting/folder.delete": "report_folder.delete",
  "reporting/folder.update": "report_folder.update",
  "reporting/report.create": "report.create",
  "reporting/report.delete": "report.delete",
  "reporting/reporting_permission.create": "reporting_permission.create",
  "reporting/reporting_permission.delete": "reporting_permission.delete",
  "reporting/report.update": "report.update",
  "return.read": "return.read",
  "reversal.create": "reversal.create",
  "routing_detail.create": "routing_detail.create",
  "rule.create": "rule.create",
  "rule.delete": "rule.delete",
  "rule.update": "rule.update",
  "session.create": "session.create",
  "transaction_line_item.create": "transaction_line_item.create",
  "transaction_line_item.update": "transaction_line_item.update",
  "transaction_line_item.read": "transaction_line_item.read",
  "transaction.reconcile": "transaction.reconcile",
  "transaction.unreconcile": "transaction.unreconcile",
  "transaction.update": "transaction.update",
  "user.create": "user.create",
  "user.delete": "user.delete",
  "user.update": "user.update",
  "verification_attempt.create": "verification_attempt.create",
  "verification_attempt.update": "verification_attempt.update",
  "virtual_account.create": "virtual_account.create",
  "virtual_account.delete": "virtual_account.delete",
  "virtual_account.update": "virtual_account.update",
  "webhook_endpoint.create": "webhook_endpoint.create",
  "webhook_endpoint.delete": "webhook_endpoint.delete",
  "webhook_event.resend": "webhook_event.resend",
};

export const AUDIT_RECORD_EVENT_NAME_SUGGESTION_OPTIONS = makeOptionsFromObject(
  AUDIT_RECORD_EVENT_NAME_SUGGESTION_MAPPING,
);

export const AUDIT_RECORD_ENTITY_TYPE_MAPPINGS = {
  AccountDetail: "Account Detail",
  "Accounting::Ledger": "Accounting Ledger",
  Address: "Address",
  APIKey: "API Key",
  BulkImport: "Bulk Import",
  "Compliance::Decision": "Compliance Decision",
  "Compliance::Case": "Compliance Case",
  Counterparty: "Counterparty",
  Document: "Document",
  ExpectedPayment: "Expected Payment",
  "Exporting::Export": "Export",
  ExternalAccount: "External Account",
  Group: "Group",
  GroupUser: "Group User",
  IncomingPaymentDetail: "Incoming Payment Detail",
  InternalAccount: "Internal Account",
  "Invoices::Invoice": "Invoice",
  Ledger: "Ledger",
  LedgerAccount: "Ledger Account",
  LedgerTransaction: "Ledger Transaction",
  LineItem: "Line Item",
  NotificationGroup: "Notification Group",
  Organization: "Organization",
  OrganizationUser: "Organization User",
  PaperItem: "Paper Item",
  PaymentOrder: "Payment Order",
  "Reporting::Report": "Report",
  "Reporting::ReportingPermission": "Reporting Permission",
  Reversal: "Reversal",
  RoutingDetail: "Routing Detail",
  Rule: "Rule",
  Transaction: "Transaction",
  TransactionLineItem: "Transaction Line Item",
  User: "User",
  "Compliance::UserOnboarding": "User Onboarding",
  VerificationAttempt: "Verification Attempt",
  VirtualAccount: "Virtual Account",
  WebhookEndpoint: "Webhook Endpoint",
};

export const AUDIT_RECORD_ACTOR_TYPE_MAPPINGS = {
  APIKey: "API",
  User: "User",
};

export const AUDIT_RECORD_ENTITY_TYPE_OPTIONS = makeOptionsFromObject(
  AUDIT_RECORD_ENTITY_TYPE_MAPPINGS,
);

export const AUDIT_RECORD_ACTOR_TYPE_OPTIONS = makeOptionsFromObject(
  AUDIT_RECORD_ACTOR_TYPE_MAPPINGS,
);

export enum CreateResourceHeadline {
  ExpectedPayments = "New Expected Payment",
  PaymentOrders = "New Payment Order",
  Counterparties = "New Counterparty",
}

export const PRETTY_DECISION_STATUSES = {
  pending: "Pending",
  needs_approval: "Needs Approval",
  approved: "Approved",
  denied: "Denied",
  cancelled: "Cancelled",
  completed: "Completed",
};

export const DECISIONS_SCORES = {
  low: "Low",
  medium: "Medium",
  high: "High",
  very_high: "Very High",
  pending: "Pending",
};

export const VERIFICATION_STATUS_TYPES = {
  verified: "Verified",
  unverified: "Pending Generation",
  failed: "Failed",
  verifying: "Pending Verification",
  removed: "Removed",
};

export const COMPLIANCE_DECISION_TYPES = {
  transaction_monitoring: "Transaction Monitoring",
  user_onboarding: "User Onboarding",
};

export const ALL_ACCOUNTS_ID = "all-accounts";
export const ALL_ACCOUNT_GROUPS_ID = "all-account-groups";
export const ALL_CONNECTIONS_ID = "all-connections";

const BULK_IMPORT_RESOURCE_MAPPING = {
  Counterparty: "Counterparty",
  PaymentOrder: "Payment Order",
  ExpectedPayment: "Expected Payment",
  "Invoices::Invoice": "Invoice",
};

export const BULK_IMPORT_RESOURCE_OPTIONS = makeOptionsFromObject(
  BULK_IMPORT_RESOURCE_MAPPING,
);

export const QUERY_KEYS_TO_OMIT = [
  "total",
  "page",
  "perPage",
  "endCursor",
  "startCursor",
  "paginationDirection",
  "reportType",
  "showShareModal",
  "section",
];

export const TIME_ZONE_OPTIONS = [
  ...moment.tz.names().map((timezoneString) => {
    const timezone = moment.tz(timezoneString);
    return {
      value: timezoneString,
      label: `${timezoneString} (${timezone.format("Z")})`,
    };
  }),
];

function getOrdinalFor(n: number): string {
  return ["st", "nd", "rd"][((((n + 90) % 100) - 10) % 10) - 1] || "th";
}

export function getOrdinalNumberOptions(upperBound: number) {
  const ordinalOptions: { value: number; label: string }[] = [];
  for (let i = 1; i <= upperBound; i += 1) {
    ordinalOptions.push({ value: i, label: `${i}${getOrdinalFor(i)}` });
  }
  return ordinalOptions;
}

export const DAY_OF_WEEK_OPTIONS = [
  { label: "Sunday", value: "sunday" },
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
];

// Should be a factor of 60.
export enum TimeOfDayIncrement {
  Hour = 1,
  HalfHour = 2,
  QuarterHour = 4,
}

export function getTimeOfDayOptions(increment: TimeOfDayIncrement) {
  const options: { value: number; label: string }[] = [];
  for (let i = 0; i < 24; i += 1) {
    const amOrPm = i < 12 ? "AM" : "PM";
    const hour = !(i % 12) ? 12 : i % 12;

    for (let j = 0; j < increment.valueOf(); j += 1) {
      const minute = (60 / increment.valueOf()) * j;
      const label = `${hour}:${minute === 0 ? "00" : minute} ${amOrPm}`;
      options.push({ label, value: i + minute / 60 });
    }
  }
  return options;
}

export const SCHEDULING_FREQUENCY_OPTIONS = [
  { label: "Daily", value: "day" },
  { label: "Weekly", value: "week" },
  { label: "Monthly", value: "month" },
];

export enum CellEnum {
  US000 = "us000",
  US001 = "us001",
  US002 = "us002",
  US005 = "us005",
}

export * from "../../common/constants";
