import React from "react";
import { startCase } from "lodash";
import { Alert } from "~/common/ui-components";
import { useCurrentOrganizationQuery } from "~/generated/dashboard/graphqlSchema";

function ProposedChangeNotice({
  entityType,
  action,
}: {
  entityType: string;
  action?: string | undefined;
}) {
  const { data, loading, error } = useCurrentOrganizationQuery();
  const adminApprovalsEnabled =
    !loading && !error && data?.currentOrganization?.adminApprovalRuleEnabled;

  if (!adminApprovalsEnabled) {
    return null;
  }

  let message = "Changes will not be active until approved by an admin.";
  if (action === "create") {
    message = `${startCase(
      entityType,
    )} will not be created until approved by an admin.`;
  }

  return (
    <div className="float-end -mt-6">
      {!!action && <Alert alertType="info">{message}</Alert>}
    </div>
  );
}

export default ProposedChangeNotice;
