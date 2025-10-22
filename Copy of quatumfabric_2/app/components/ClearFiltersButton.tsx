import React from "react";
import { Button, ButtonProps } from "../../common/ui-components";

export interface ClearFiltersButtonProps {
  disabled?: boolean;
  buttonHeight?: ButtonProps["buttonHeight"];
  onClick: () => void;
}

function ClearFiltersButton({
  disabled = false,
  buttonHeight = "extra-small",
  onClick,
}: ClearFiltersButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      buttonType="text"
      buttonHeight={buttonHeight}
      className="text-gray-700"
    >
      Clear Filters
    </Button>
  );
}

export default ClearFiltersButton;
