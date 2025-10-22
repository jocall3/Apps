import { defaultTemplate } from "~/app/containers/dashboard/templates/default";
import { ledgersTemplate } from "~/app/containers/dashboard/templates/ledgers";
import { ledgersPaymentsTemplate } from "~/app/containers/dashboard/templates/ledgers_payments";
import { paymentsTemplate } from "~/app/containers/dashboard/templates/payments";
import { paymentsComplianceTemplate } from "~/app/containers/dashboard/templates/payments_compliance";
import { paymentsComplianceReconLedgersTemplate } from "~/app/containers/dashboard/templates/payments_compliance_ledgers";
import { complianceLedgersTemplate } from "~/app/containers/dashboard/templates/ledgers_compliance";
import { DashboardProps } from "~/common/ui-components/Dashboard/Dashboard";

/**
 * Dashboard layout configurations for specific combinations of Modern Treasury products.
 */
export const dashboardTemplates: {
  [key: string]: DashboardProps;
} = {
  default: defaultTemplate,
  payments: paymentsTemplate,
  payments_compliance: paymentsComplianceTemplate,
  payments_compliance_ledgers: paymentsComplianceReconLedgersTemplate,
  ledgers: ledgersTemplate,
  ledgers_payments: ledgersPaymentsTemplate,
  ledgers_compliance: complianceLedgersTemplate,
};
