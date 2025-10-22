import React from "react";
import { Button, Icon } from "~/common/ui-components";

export enum DetailType {
  Account = "Account",
  Routing = "Routing",
}

interface DetailsFormSectionHeaderProps {
  detailType: DetailType;
  onAddClick: () => void;
}

function DetailsFormSectionHeader({
  detailType,
  onAddClick,
}: DetailsFormSectionHeaderProps) {
  return (
    <div className="flex flex-row items-center">
      <span className="text-base font-medium">{`${detailType} Details`}</span>

      <Button
        id="AddButton"
        className="ml-auto font-normal"
        buttonHeight="small"
        buttonType="text"
        onClick={onAddClick}
      >
        <Icon iconName="add" />
        {`Add ${detailType} Detail`}
      </Button>
    </div>
  );
}

export default DetailsFormSectionHeader;
