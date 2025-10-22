import React from "react";
import { Badge, BadgeType } from "../../../common/ui-components";
import { CustomDomain__VerificationStatusEnum } from "../../../generated/dashboard/graphqlSchema";
import { VERIFICATION_STATUS_TYPES } from "../../constants";

interface DnsVerificationStatusBadgeProps {
  status: CustomDomain__VerificationStatusEnum;
}

function DnsVerificationStatusBadge({
  status,
}: DnsVerificationStatusBadgeProps) {
  let badgeType;
  switch (status) {
    case "verified":
      badgeType = BadgeType.Success;
      break;
    case "verifying":
      badgeType = BadgeType.Cool;
      break;
    case "failed":
      badgeType = BadgeType.Critical;
      break;
    case "unverified":
      badgeType = BadgeType.Warning;
      break;
    default:
      badgeType = BadgeType.Default;
      break;
  }

  return (
    <div className="flex">
      <Badge
        text={VERIFICATION_STATUS_TYPES[status] || "N/A"}
        type={badgeType as BadgeType}
        keepCaseFormat
      />
    </div>
  );
}

export default DnsVerificationStatusBadge;
