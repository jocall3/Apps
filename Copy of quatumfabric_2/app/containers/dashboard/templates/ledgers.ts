import { DashboardProps } from "~/common/ui-components/Dashboard/Dashboard";

export const ledgersTemplate: DashboardProps = {
  items: [
    {
      columns: [
        [
          { id: "ledger_stats", width: "1/2" },
          { id: "ledger_transactions", width: "1/2" },
        ],
        [{ id: "ledger_accounts", width: "1/2" }],
      ],
      width: "full",
    },
    { id: "explore", width: "full" },
  ],
};
