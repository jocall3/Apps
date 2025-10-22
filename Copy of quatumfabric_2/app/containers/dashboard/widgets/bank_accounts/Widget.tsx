import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
} from "~/common/ui-components/Card/Card";
import BankAccountsTable from "./Table";

export default function BankAccountsWidget() {
  return (
    <Card className="!p-0">
      <CardHeader className="px-4 pt-4">
        <CardHeading>
          <CardTitle>Accounts</CardTitle>
        </CardHeading>
      </CardHeader>
      <CardContent>
        <BankAccountsTable />
      </CardContent>
    </Card>
  );
}
