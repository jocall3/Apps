import { DashboardProps } from "~/common/ui-components/Dashboard/Dashboard";

export const ledgersPaymentsTemplate: DashboardProps = {
  items: [
    {
      columns: [
        [
          { id: "balances_chart", width: "1/2" },
          { id: "bank_accounts", width: "1/2" },
          { id: "ledger_stats", width: "1/2" },
          { id: "ledger_transactions", width: "1/2" },
          { id: "ledger_accounts", width: "1/2" },
        ],
        [
          { id: "reconciliation_stats", width: "1/2" },
          { id: "payments_by_status_chart", width: "full" },
          { id: "cash_flow", width: "1/2" },
          { id: "cash_flow_metrics", width: "1/2" },
          { id: "ach_return_rate", width: "1/2" },
          { id: "ach_returns_by_type", width: "1/2" },
        ],
      ],
      width: "full",
    },
    { id: "explore", width: "full" },
  ],
};
