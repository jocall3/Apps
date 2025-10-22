import React from "react";
import Button, { ButtonClickEventTypes, ButtonProps } from "./Button";

interface CreateEntityButtonProps extends UIContainerProps {
  entityToCreate: string;
  onClick: (event: ButtonClickEventTypes) => void;
  type?: ButtonProps["buttonType"];
}

function CreateEntityButton({
  className,
  entityToCreate,
  onClick,
  type = "primary",
}: CreateEntityButtonProps) {
  return (
    <Button buttonType={type} onClick={onClick} className={className}>
      Create New {entityToCreate}
    </Button>
  );
}

export default CreateEntityButton;
