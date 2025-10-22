import React from "react";
import { useHistory } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  LoadingLine,
} from "~/common/ui-components";
import {
  CardButton,
  CardButtonContainer,
} from "~/common/ui-components/CardButton/CardButton";
import { useComplianceCasesWidgetQuery } from "~/generated/dashboard/graphqlSchema";

function LoadingState() {
  return (
    <div className="grid h-8 items-center gap-4 mint-sm:grid-cols-2">
      <LoadingLine />
      <LoadingLine />
    </div>
  );
}

/**
 * A widget to display Compliance decisions.
 */
export default function ComplianceDecisionsWidget() {
  const history = useHistory();

  const { data, loading } = useComplianceCasesWidgetQuery();

  const pendingMyApprovalCount = data?.pendingMyApproval.totalCount || 0;
  const pendingOthersApprovalCount =
    data?.pendingOthersApproval.totalCount || 0;
  const totalCount = data?.totalCount.totalCount || 0;

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <div className="flex items-start gap-1">
            <CardTitle>Open Compliance Cases ({totalCount}) </CardTitle>
          </div>
        </CardHeading>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState />
        ) : (
          <CardButtonContainer>
            <CardButton
              count={pendingMyApprovalCount}
              text="Pending My Approval"
              onClick={() =>
                history.push(
                  "/compliance/cases?scopeByPendingMyApproval=true&caseable_status=needs_approval",
                )
              }
              icon="user"
            />
            <CardButton
              count={pendingOthersApprovalCount}
              text="Pending Others Approval"
              onClick={() =>
                history.push(
                  "/compliance/cases?scopeByPendingMyApproval=false&caseable_status=needs_approval",
                )
              }
              icon="user_outlined"
            />
          </CardButtonContainer>
        )}
      </CardContent>
    </Card>
  );
}
