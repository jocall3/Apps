import React from "react";
import { PageHeader } from "../../../common/ui-components";
import BankFileImports from "./BankFileImports";

const CRUMBS = [
  { name: "Accounts", path: "/accounts" },
  { name: "Bank File Imports" },
];

export default function FileIngestionHome() {
  return (
    <PageHeader title="Bank File Imports" crumbs={CRUMBS}>
      <BankFileImports />
    </PageHeader>
  );
}
