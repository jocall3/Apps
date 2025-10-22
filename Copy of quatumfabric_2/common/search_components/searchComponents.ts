import { getAuditTrailSearchComponents } from "./auditTrailSearchComponents";
import { getBalanceReportSearchComponents } from "./balanceReportSearchComponents";
import { getBulkImportSearchComponents } from "./bulkImportSearchComponents";
import { getCounterpartySearchComponents } from "./counterpartySearchComponents";
import { getEventSearchComponents } from "./eventSearchComponents";
import { getExpectedPaymentReportSearchComponents } from "./expectedPaymentReportSearchComponents";
import { getExpectedPaymentSearchComponents } from "./expectedPaymentSearchComponents";
import { getExternalAccountSearchComponents } from "./externalAccountSearchComponents";
import { getGroupSearchComponents } from "./groupSearchComponents";
import { getIncomingPaymentDetailSearchComponents } from "./incomingPaymentDetailSearchComponents";
import { getInternalAccountSearchComponents } from "./internalAccountSearchComponents";
import { getInvoiceSearchComponents } from "./invoiceSearchComponents";
import { getLedgerAccountSearchComponents } from "./ledgerAccountSearchComponents";
import { getLedgerEntrySearchComponents } from "./ledgerEntrySearchComponents";
import { getLedgerTransactionSearchComponents } from "./ledgerTransactionSearchComponents";
import { getPaperItemSearchComponents } from "./paperItemSearchComponents";
import { getPaymentOrderReportSearchComponents } from "./paymentOrderReportSearchComponents";
import { getPaymentOrderSearchComponents } from "./paymentOrderSearchComponents";
import { getRequestLogSearchComponents } from "./requestLogSearchComponents";
import { getReturnReportSearchComponents } from "./returnReportSearchComponents";
import { getReturnSearchComponents } from "./returnSearchComponents";
import { SearchComponent } from "./searchComponentsHelper";
import { getSuperAdminSearchComponents } from "./superAdminSearchComponents";
import { getTransactionLineItemReportSearchComponents } from "./transactionLineItemReportSearchComponents";
import { getTransactionReportSearchComponents } from "./transactionReportSearchComponents";
import { getTransactionSearchComponents } from "./transactionSearchComponents";
import { getUserSearchComponents } from "./userSearchComponents";
import { getWebhookDeliveryAttemptSearchComponents } from "./webhookDeliveryAttemptSearchComponents";

export function getSearchComponents(
  objectType: string,
  params?: Record<string, unknown>,
  disabled?: boolean,
  isReport?: boolean,
): {
  defaultComponents: SearchComponent[];
  additionalComponents?: SearchComponent[];
} {
  switch (objectType) {
    case "audit_record":
      return getAuditTrailSearchComponents(
        params?.actor as Record<string, string>,
        disabled,
      );
    case "balance_report":
      return getBalanceReportSearchComponents(disabled);
    case "bulk_import":
      return getBulkImportSearchComponents(disabled);
    case "counterparty":
      return getCounterpartySearchComponents(disabled);
    case "event":
      return getEventSearchComponents(disabled);
    case "expected_payment":
      return isReport
        ? getExpectedPaymentReportSearchComponents(disabled)
        : getExpectedPaymentSearchComponents(disabled);
    case "external_account":
      return getExternalAccountSearchComponents(false, disabled);
    case "group":
    case "group_user":
      return getGroupSearchComponents(disabled);
    case "incoming_payment_detail":
      return getIncomingPaymentDetailSearchComponents(disabled);
    case "internal_account":
      return getInternalAccountSearchComponents(disabled);
    case "ledger_account":
      return getLedgerAccountSearchComponents(
        params?.uniqueLedgerAccountCurrencies as Map<string, number>,
        params?.currencyFilter as string,
        disabled,
      );
    case "ledger_entry":
      return getLedgerEntrySearchComponents(disabled);
    case "ledger_transaction":
      return getLedgerTransactionSearchComponents(disabled);
    case "organization":
      return getSuperAdminSearchComponents(disabled);
    case "organization_user":
      return getUserSearchComponents(disabled);
    case "paper_item":
      return getPaperItemSearchComponents(disabled);
    case "payment_order":
      return isReport
        ? getPaymentOrderReportSearchComponents(disabled)
        : getPaymentOrderSearchComponents(disabled);
    case "request_log":
      return getRequestLogSearchComponents(disabled);
    case "return":
      return isReport
        ? getReturnReportSearchComponents(disabled)
        : getReturnSearchComponents(disabled);
    case "transaction":
      return isReport
        ? getTransactionReportSearchComponents(disabled)
        : getTransactionSearchComponents(disabled);
    case "transaction_line_item":
      return getTransactionLineItemReportSearchComponents(disabled);
    case "webhook_delivery_attempt":
      return getWebhookDeliveryAttemptSearchComponents(disabled);
    case "invoice":
      return getInvoiceSearchComponents(disabled);
    default:
      return { defaultComponents: [] };
  }
}
