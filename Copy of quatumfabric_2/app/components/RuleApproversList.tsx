import React from "react";
import { Button, Stack } from "~/common/ui-components";
import { RequiredReviewer } from "../../generated/dashboard/graphqlSchema";

function RuleApproversList({
  requiredReviewers,
}: {
  requiredReviewers: RequiredReviewer[];
}) {
  return (
    <Stack className="gap-4">
      {requiredReviewers?.map(
        (
          requiredReviewer: RequiredReviewer,
          requiredReviewerIndex: number,
          requiredReviewerArray: RequiredReviewer[],
        ) => {
          const lastReviewer =
            requiredReviewerArray.length - 1 === requiredReviewerIndex;
          const groups = requiredReviewer.conditionalGroups?.map(
            (group, groupIndex, groupArray) => {
              const lastElement = groupArray.length - 1 === groupIndex;
              return (
                <>
                  <Button
                    buttonType="link"
                    display="inline-block"
                    onClick={(): void => {
                      window.open(group?.path, "_blank");
                    }}
                  >
                    {group?.name}
                  </Button>
                  {!lastElement && " or "}
                </>
              );
            },
          );

          return (
            <>
              <span>
                {requiredReviewer.numberOfReviewers}
                {requiredReviewer.numberOfReviewers > 1
                  ? " Approvals"
                  : " Approval"}{" "}
                from {groups}
              </span>
              {!lastReviewer && (
                <div className="flex items-center">
                  <div className="w-fit gap-1 rounded bg-gray-50 px-2 py-1 capitalize">
                    And
                  </div>
                  <div className="h-px w-full bg-gray-100" />
                </div>
              )}
            </>
          );
        },
      )}
    </Stack>
  );
}

export default RuleApproversList;
