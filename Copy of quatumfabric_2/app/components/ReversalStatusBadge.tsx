import { startCase } from "lodash";
import React from "react";
import { Reversal__StatusEnum } from "../../generated/dashboard/graphqlSchema";
import { Badge, BadgeType } from "../../common/ui-components";

interface ReversalStatusBadgeProps {
  status: Reversal__StatusEnum;
  keepCaseFormat?: boolean;
}

function ReversalStatusBadge({
  status,
  keepCaseFormat = false,
}: ReversalStatusBadgeProps): JSX.Element {
  let badgeType: BadgeType;
  switch (status) {
    case Reversal__StatusEnum.Completed: {
      badgeType = BadgeType.Success;
      break;
    }
    case Reversal__StatusEnum.Failed: {
      badgeType = BadgeType.Critical;
      break;
    }
    case Reversal__StatusEnum.Pending: {
      badgeType = BadgeType.Cool;
      break;
    }
    case Reversal__StatusEnum.Processing: {
      badgeType = BadgeType.Default;
      break;
    }
    case Reversal__StatusEnum.Returned: {
      badgeType = BadgeType.Warning;
      break;
    }
    case Reversal__StatusEnum.Sent: {
      badgeType = BadgeType.Purple;
      break;
    }
    default: {
      badgeType = BadgeType.Warning;
      break;
    }
  }

  return (
    <Badge
      text={startCase(status)}
      type={badgeType}
      keepCaseFormat={keepCaseFormat}
    />
  );
}

export default ReversalStatusBadge;
