import { DashboardProps } from "~/common/ui-components/Dashboard/Dashboard";

export const complianceLedgersTemplate: DashboardProps = {
  items: [
    {
      columns: [
        [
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
          { id: "compliance_stats", width: "1/2" },
        ],
        [
          { id: "ledger_stats", width: "1/2" },
          { id: "ledger_transactions", width: "1/2" },
          { id: "compliance_cases", width: "1/2" },
          { id: "compliance_decisions", width: "1/2" },
        ],
      ],
      width: "full",
    },
    { id: "explore", width: "full" },
  ],
};
