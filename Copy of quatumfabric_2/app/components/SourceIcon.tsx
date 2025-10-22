import React from "react";
import ReactTooltip from "react-tooltip";
import { Icon } from "../../common/ui-components";

export default function SourceIcon({
  createdFromDirectory,
  entityType,
}: {
  createdFromDirectory: boolean;
  entityType: string;
}) {
  const dataTip = `This ${entityType} is ${
    createdFromDirectory ? "" : "not "
  }managed by directory sync`;
  return (
    <>
      <span data-tip={dataTip}>
        <Icon
          iconName={createdFromDirectory ? "lock" : "lock_open_outlined"}
          size="s"
        />
      </span>
      <ReactTooltip className="whitespace-pre-wrap" multiline />
    </>
  );
}
