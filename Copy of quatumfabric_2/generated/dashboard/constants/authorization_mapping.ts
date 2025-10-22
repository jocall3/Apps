/**********************************************************************
  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  !!!       This is a generated file, do not manually edit it!      !!!
  !!!       In order to modify this file, change the code in        !!!
  !!!       `app/models/policies`                                   !!!
  !!!       or `lib/tasks/generate_js_constants.rake`               !!!
  !!!       and run `yarn generate-constants`.                      !!!
  !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  ********************************************************************/

export interface AuthorizationResourceAttributes {
  [key: string]: {
    resourceLabel: string;
    permits: Array<string>;
  };
}
export const AUTHORIZATION_RESOURCE_FIELDS_FOR_API: AuthorizationResourceAttributes =
  {
    account_detail: {
      resourceLabel: "Account Details for External Accounts",
      permits: ["read"],
    },
    case: {
      resourceLabel: "Cases",
      permits: ["create", "read", "update", "delete"],
    },
    compliance_rule: {
      resourceLabel: "Compliance Rules",
      permits: ["create", "read", "update", "delete"],
    },
    connection: { resourceLabel: "Connections", permits: ["read"] },
    connection_legal_entity: {
      resourceLabel: "Connection Legal Entities",
      permits: ["create", "read", "update", "delete"],
    },
    counterparty: {
      resourceLabel: "Counterparties",
      permits: ["create", "read", "update", "delete"],
    },
    decision: {
      resourceLabel: "Decisions",
      permits: ["create", "read", "update", "delete"],
    },
    decision_feedback: {
      resourceLabel: "Decision Feedbacks",
      permits: ["create", "read", "update", "delete"],
    },
    document: {
      resourceLabel: "Documents",
      permits: ["read", "create", "delete"],
    },
    event: {
      resourceLabel: "Events",
      permits: ["read", "create", "update", "delete"],
    },
    expected_payment: {
      resourceLabel: "Expected Payments",
      permits: ["create", "read", "update", "delete"],
    },
    external_account: {
      resourceLabel: "External Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    flow: {
      resourceLabel: "Flows",
      permits: ["create", "read", "update", "delete"],
    },
    flow_configuration: {
      resourceLabel: "Flow Configurations",
      permits: ["create", "read", "update", "delete"],
    },
    incoming_payment_detail: {
      resourceLabel: "Incoming Payment Details",
      permits: ["create", "read", "update", "delete"],
    },
    internal_account: {
      resourceLabel: "Internal Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    invoice: {
      resourceLabel: "Invoices",
      permits: ["create", "read", "update", "delete"],
    },
    ledger: {
      resourceLabel: "Ledgers",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account: {
      resourceLabel: "Ledger Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_category: {
      resourceLabel: "Ledger Account Categories",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_settlement: {
      resourceLabel: "Ledger Account Settlements",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_statement: {
      resourceLabel: "Ledger Account Statements",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_entry: {
      resourceLabel: "Ledger Entries",
      permits: ["read", "create", "update", "delete"],
    },
    ledger_event_handler: {
      resourceLabel: "Ledger Event Handlers",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_transaction: {
      resourceLabel: "Ledger Transactions",
      permits: ["create", "read", "update", "delete"],
    },
    ledgerable_event: {
      resourceLabel: "Ledgerable Events",
      permits: ["create", "read", "update", "delete"],
    },
    legal_entity: {
      resourceLabel: "Legal Entities",
      permits: ["create", "read", "update", "delete"],
    },
    legal_entity_association: {
      resourceLabel: "Legal Entity Associations",
      permits: ["create", "read", "update", "delete"],
    },
    paper_item: {
      resourceLabel: "Paper Items",
      permits: ["create", "read", "update", "delete"],
    },
    payment_flow: {
      resourceLabel: "Payment Flows",
      permits: ["create", "read", "update", "delete"],
    },
    payment_order: {
      resourceLabel: "Payment Orders",
      permits: ["create", "read", "update", "delete"],
    },
    publishable_key: {
      resourceLabel: "Publishable Keys",
      permits: ["create", "read", "update", "delete"],
    },
    quote: {
      resourceLabel: "FX Quotes",
      permits: ["create", "read", "update", "delete"],
    },
    return: {
      resourceLabel: "Returns",
      permits: ["create", "read", "update", "delete"],
    },
    reversal: {
      resourceLabel: "Reversals",
      permits: ["create", "read", "update", "delete"],
    },
    screening_result: {
      resourceLabel: "Screening Results",
      permits: ["create", "read", "update", "delete"],
    },
    transaction: {
      resourceLabel: "Transactions",
      permits: ["create", "read", "update", "delete"],
    },
    transaction_line_item: {
      resourceLabel: "Transaction Line Items",
      permits: ["create", "read", "update", "delete"],
    },
    user_onboarding: {
      resourceLabel: "User Onboardings",
      permits: ["create", "read", "update", "delete"],
    },
    verification: {
      resourceLabel: "Verifications",
      permits: ["create", "read", "update", "delete"],
    },
    virtual_account: {
      resourceLabel: "Virtual Accounts",
      permits: ["create", "read", "update", "delete"],
    },
  };

export const AUTHORIZATION_RESOURCE_FIELDS_FOR_DASHBOARD: AuthorizationResourceAttributes =
  {
    account_collection_flow: {
      resourceLabel: "Account Collection Flows",
      permits: ["read", "create", "update", "delete"],
    },
    account_detail: {
      resourceLabel: "Account Details for External Accounts",
      permits: ["read"],
    },
    account_group: {
      resourceLabel: "Account Groups",
      permits: ["create", "read", "update", "delete"],
    },
    api_key: {
      resourceLabel: "API Keys",
      permits: ["create", "read", "update", "delete"],
    },
    balance_report: { resourceLabel: "Balance Reports", permits: ["read"] },
    bulk_error: { resourceLabel: "Bulk Errors", permits: ["read"] },
    bulk_request: { resourceLabel: "Bulk Requests", permits: ["read"] },
    bulk_result: { resourceLabel: "Bulk Results", permits: ["read"] },
    case: {
      resourceLabel: "Cases",
      permits: ["create", "read", "update", "delete"],
    },
    compliance_rule: {
      resourceLabel: "Compliance Rules",
      permits: ["create", "read", "update", "delete"],
    },
    connection: { resourceLabel: "Connections", permits: ["read"] },
    connection_legal_entity: {
      resourceLabel: "Connection Legal Entities",
      permits: ["create", "read", "update", "delete"],
    },
    counterparty: {
      resourceLabel: "Counterparties",
      permits: ["create", "read", "update", "delete"],
    },
    custom_email_domain: {
      resourceLabel: "Custom Email Domains",
      permits: ["create", "read", "update", "delete"],
    },
    decision: {
      resourceLabel: "Decisions",
      permits: ["create", "read", "update", "delete"],
    },
    decision_feedback: {
      resourceLabel: "Decision Feedbacks",
      permits: ["create", "read", "update", "delete"],
    },
    document: {
      resourceLabel: "Documents",
      permits: ["read", "create", "update", "delete"],
    },
    event: {
      resourceLabel: "Events",
      permits: ["read", "create", "update", "delete"],
    },
    expected_payment: {
      resourceLabel: "Expected Payments",
      permits: ["create", "read", "update", "delete"],
    },
    expected_payment_custom_identifier_key: {
      resourceLabel: "Expected Payment Custom Identifier Keys",
      permits: ["read"],
    },
    external_account: {
      resourceLabel: "External Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    file_transfer: { resourceLabel: "File Transfers", permits: ["read"] },
    flow: {
      resourceLabel: "Flows",
      permits: ["create", "read", "update", "delete"],
    },
    flow_configuration: {
      resourceLabel: "Flow Configurations",
      permits: ["create", "read", "update", "delete"],
    },
    incoming_payment_detail: {
      resourceLabel: "Incoming Payment Details",
      permits: ["create", "read", "update", "delete"],
    },
    internal_account: {
      resourceLabel: "Internal Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    invoice: {
      resourceLabel: "Invoices",
      permits: ["create", "read", "update", "delete"],
    },
    invoice_line_item: {
      resourceLabel: "Invoice Line Items",
      permits: ["read"],
    },
    ledger: {
      resourceLabel: "Ledgers",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account: {
      resourceLabel: "Ledger Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_category: {
      resourceLabel: "Ledger Account Categories",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_settlement: {
      resourceLabel: "Ledger Account Settlements",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_account_statement: {
      resourceLabel: "Ledger Account Statements",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_entry: {
      resourceLabel: "Ledger Entries",
      permits: ["read", "create", "update", "delete"],
    },
    ledger_event_handler: {
      resourceLabel: "Ledger Event Handlers",
      permits: ["create", "read", "update", "delete"],
    },
    ledger_transaction: {
      resourceLabel: "Ledger Transactions",
      permits: ["create", "read", "update", "delete"],
    },
    ledgerable_event: {
      resourceLabel: "Ledgerable Events",
      permits: ["create", "read", "update", "delete"],
    },
    legal_entity: {
      resourceLabel: "Legal Entities",
      permits: ["create", "read", "update", "delete"],
    },
    legal_entity_association: {
      resourceLabel: "Legal Entity Associations",
      permits: ["create", "read", "update", "delete"],
    },
    organization_user: {
      resourceLabel: "Organization Users",
      permits: ["read"],
    },
    paper_item: {
      resourceLabel: "Paper Items",
      permits: ["create", "read", "update", "delete"],
    },
    payment_flow: {
      resourceLabel: "Payment Flows",
      permits: ["create", "read", "update", "delete"],
    },
    payment_order: {
      resourceLabel: "Payment Orders",
      permits: ["create", "read", "update", "delete"],
    },
    publishable_key: {
      resourceLabel: "Publishable Keys",
      permits: ["create", "read", "update", "delete"],
    },
    quote: {
      resourceLabel: "FX Quotes",
      permits: ["create", "read", "update", "delete"],
    },
    reconciliation_rule: {
      resourceLabel: "Reconciliation Rules",
      permits: ["create", "read", "update", "delete"],
    },
    request_log: { resourceLabel: "Request Logs", permits: ["read"] },
    return: {
      resourceLabel: "Returns",
      permits: ["create", "read", "update", "delete"],
    },
    reversal: {
      resourceLabel: "Reversals",
      permits: ["create", "read", "update", "delete"],
    },
    rule: {
      resourceLabel: "Payment Rules",
      permits: ["create", "read", "update", "delete"],
    },
    screening_result: {
      resourceLabel: "Screening Results",
      permits: ["create", "read", "update", "delete"],
    },
    spof_organization: {
      resourceLabel: "Spof Organizations",
      permits: ["update", "read"],
    },
    sweep_rule: {
      resourceLabel: "Sweep Rules",
      permits: ["create", "read", "update", "delete"],
    },
    transaction: {
      resourceLabel: "Transactions",
      permits: ["create", "read", "update", "delete"],
    },
    transaction_categorization_rule: {
      resourceLabel: "Transaction Categorization Rules",
      permits: ["read", "create", "update", "delete"],
    },
    transaction_line_item: {
      resourceLabel: "Transaction Line Items",
      permits: ["create", "read", "update", "delete"],
    },
    user_invitation: {
      resourceLabel: "User Invitations",
      permits: ["read", "create", "update", "delete"],
    },
    user_onboarding: {
      resourceLabel: "User Onboardings",
      permits: ["create", "read", "update", "delete"],
    },
    verification: {
      resourceLabel: "Verifications",
      permits: ["create", "read", "update", "delete"],
    },
    virtual_account: {
      resourceLabel: "Virtual Accounts",
      permits: ["create", "read", "update", "delete"],
    },
    webhook_endpoint: {
      resourceLabel: "Webhook Endpoints",
      permits: ["create", "read", "update", "delete"],
    },
    webhook_event: {
      resourceLabel: "Webhook Events",
      permits: ["read", "create", "update", "delete"],
    },
  };
