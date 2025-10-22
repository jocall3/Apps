import React from "react";
import { Badge, BadgeType } from "~/common/ui-components";
import { OperationalStatusEnum } from "~/generated/dashboard/graphqlSchema";

export interface OperationalStatusBadgeProps {
  status: OperationalStatusEnum;
  discarded?: boolean;
}

function OperationalStatusBadge({
  status,
  discarded,
}: OperationalStatusBadgeProps) {
  let badgeType: BadgeType;
  let text: string;
  if (discarded) {
    text = "Deleted";
    badgeType = BadgeType.Critical;
  } else {
    text = status as string;
    if (status === OperationalStatusEnum.Operational) {
      badgeType = BadgeType.Success;
    } else if (status === OperationalStatusEnum.Deactivated) {
      badgeType = BadgeType.Critical;
    } else {
      badgeType = BadgeType.Cool;
    }
  }
  return <Badge text={text?.toUpperCase()} type={badgeType} />;
}

export default OperationalStatusBadge;
