import React from "react";
import {
  ReviewActionEnum,
  RuleReviewers,
} from "../../../generated/dashboard/graphqlSchema";
import {
  AdminOverrideApprovalBlock,
  ApprovalBlock,
} from "../../components/ApprovalBlock";

interface ReviewableApprovalActionsProps {
  allRuleReviewers: RuleReviewers[];
  canAdminOverride?: boolean;
  disableActions?: boolean;
  onReview: (
    reviewAction: ReviewActionEnum,
    reviewAsGroupId: string | null,
    reviewerId: string | null,
    reviewAsAdminOverride: boolean,
  ) => void;
}

function ReviewableApprovalActions({
  allRuleReviewers,
  canAdminOverride,
  disableActions,
  onReview,
}: ReviewableApprovalActionsProps): JSX.Element | null {
  const canReviewAsReviewer = allRuleReviewers
    .map(
      (ruleReviewers) =>
        ruleReviewers.reviewers?.map(
          (reviewer) => reviewer.canReviewAsGroups.length > 0,
        ),
    )
    .flat()
    .some(Boolean);

  const reviewActions = allRuleReviewers?.map((ruleReviewers) => {
    // we only want the reviewers that the user is allowed to review
    const canReviewReviewers = ruleReviewers?.reviewers?.filter(
      (reviewer) => reviewer?.canReviewAsGroups.length > 0,
    );

    if (canReviewReviewers && canReviewReviewers?.length > 0) {
      return (
        <ApprovalBlock
          renderReviewerDetails
          rules={[
            {
              id: ruleReviewers.rule?.id,
              activeRule: true,
              requiredReviewDescription: "Review Required",
              name: ruleReviewers.rule?.name as string,
              path: ruleReviewers.rule?.path,
              reviewers: canReviewReviewers,
            },
          ]}
          onReview={onReview}
          disableActions={disableActions}
        />
      );
    }

    return null;
  });

  return (
    <div id="reviewableApprovalActions" className="w-[36rem] bg-white">
      {canReviewAsReviewer && reviewActions}
      {canAdminOverride && (
        <AdminOverrideApprovalBlock
          onReview={onReview}
          disableActions={disableActions}
        />
      )}
    </div>
  );
}

export default ReviewableApprovalActions;
