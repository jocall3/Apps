import { Group, Reviewer } from "../../../generated/dashboard/graphqlSchema";

export const combinedReviewers = (
  reviewers: Reviewer[] | null | undefined,
): string | null => {
  if (reviewers == null || reviewers.length === 0) {
    return null;
  }

  return reviewers
    .map((reviewer: Reviewer): string | undefined => {
      const noUserReviewed = !reviewer.userId;
      const groupNames = reviewer?.groups?.map(
        (group: Group): string => group?.name,
      );

      if (!groupNames || !noUserReviewed) {
        return undefined;
      }

      return groupNames.join(" or ");
    })
    .filter((name: string | undefined) => name)
    .join(", ");
};
