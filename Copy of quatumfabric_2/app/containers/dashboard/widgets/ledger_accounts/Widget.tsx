import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
} from "~/common/ui-components/Card/Card";
import LedgersTable from "./Table";

export default function LedgerAccountsWidget() {
  return (
    <Card className="!p-0">
      <CardHeader className="items-center px-4 pt-4">
        <CardHeading>
          <CardTitle>Ledger Accounts</CardTitle>
        </CardHeading>
      </CardHeader>
      <CardContent>
        <LedgersTable />
      </CardContent>
    </Card>
  );
}
