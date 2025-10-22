import React from "react";
import LedgerForm from "./LedgerForm";

function LedgerFormContainer() {
  const initialValues = {
    metadata: {},
    name: "",
    description: "",
  };

  return <LedgerForm initialValues={initialValues} />;
}

export default LedgerFormContainer;
