import React from "react";
import upperFirst from "lodash/upperFirst";
import { Tag } from "~/common/ui-components";
import { TagColors } from "~/common/ui-components/Tag/Tag";
import { LedgerTransaction__StatusEnum } from "../../generated/dashboard/graphqlSchema";

function LedgerStatusBadge({
  status,
}: {
  status: LedgerTransaction__StatusEnum;
}) {
  let color: TagColors = "gray";
  if (status === LedgerTransaction__StatusEnum.Posted) {
    color = "green";
  } else if (status === LedgerTransaction__StatusEnum.Archived) {
    color = "red";
  }
  return (
    <Tag size="small" color={color}>
      {upperFirst(status)}
    </Tag>
  );
}

export default LedgerStatusBadge;
