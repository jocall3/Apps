import { DashboardProps } from "~/common/ui-components/Dashboard/Dashboard";

export const paymentsComplianceReconLedgersTemplate: DashboardProps = {
  items: [
    {
      columns: [
        [
          { id: "balance_stats", width: "1/2" },
          { id: "balances_chart", width: "1/2" },
          { id: "bank_accounts", width: "1/2" },
          { id: "ledger_stats", width: "1/2" },
          { id: "ledger_transactions", width: "1/2" },
          { id: "ledger_accounts", width: "1/2" },
          {
            id: "compliance_user_onboardings",
            width: "1/2",
            props: {
              filters: ["dateRange"],
              title: "User Onboarding Decisions",
            },
          },
          {
            id: "compliance_transaction_monitoring",
            width: "1/2",
            props: {
              filters: ["dateRange"],
              title: "Transaction Decisions",
            },
          },
        ],
        [
          { id: "reconciliation_stats", width: "1/2" },
          { id: "payments_by_status_chart", width: "full" },
          { id: "cash_flow", width: "1/2" },
          { id: "cash_flow_metrics", width: "1/2" },
          { id: "ach_return_rate", width: "1/2" },
          { id: "ach_returns_by_type", width: "1/2" },
          { id: "compliance_stats", width: "1/2" },
          { id: "compliance_cases", width: "1/2" },
          { id: "compliance_decisions", width: "1/2" },
        ],
      ],
      width: "full",
    },
    { id: "explore", width: "full" },
  ],
};
