import React, { SyntheticEvent } from "react";
import { cn } from "~/common/utilities/cn";
import Icon, { IconProps } from "../Icon/Icon";
import Button, { ButtonProps } from "../Button/Button";

export interface ActionItemProps
  extends UIContainerProps,
    Omit<ButtonProps, "onClick"> {
  /** Sets the end icon. */
  endIcon?: IconProps["iconName"];
  onClick?(event?: SyntheticEvent): void;
  /** Sets the start icon. */
  startIcon?: IconProps["iconName"];
  /** Sets the type of action item. Defaults to `default`. */
  type?: "default" | "danger";
}

/**
 * Dropdown menu action items.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-forms-actions-actionitem--docs)
 */
function ActionItem({
  children,
  className,
  endIcon,
  onClick,
  startIcon,
  type = "default",
  ...rest
}: React.PropsWithChildren<ActionItemProps>) {
  return (
    <Button
      alignment="left"
      onClick={onClick}
      className={cn(
        "w-full whitespace-nowrap border-none text-left font-normal",
        type === "danger" && "text-red-500",
        className,
      )}
      {...rest}
    >
      {startIcon && (
        <Icon
          color="currentColor"
          className={type}
          iconName={startIcon}
          size="s"
        />
      )}
      {children}
      {endIcon && (
        <Icon
          className={type}
          color="currentColor"
          iconName={endIcon}
          size="s"
        />
      )}
    </Button>
  );
}

export default ActionItem;
