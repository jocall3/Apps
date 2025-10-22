import React from "react";
import { useHistory } from "react-router";
import { Button } from "~/common/ui-components";
import RepollAccountTransactionsForm from "./RepollAccountTransactionsForm";

interface AccountsInternalToolsViewProps {
  internalAccountId: string;
}

export default function AccountsInternalToolsView({
  internalAccountId,
}: AccountsInternalToolsViewProps) {
  const history = useHistory();

  return (
    <div className="flex flex-col gap-2">
      <Button
        buttonType="primary"
        onClick={() =>
          history.push(`/operations/internal_accounts/${internalAccountId}`)
        }
      >
        View In Operations Hub
      </Button>
      <RepollAccountTransactionsForm internalAccountId={internalAccountId} />
    </div>
  );
}
