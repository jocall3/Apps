import React from "react";
import { cn } from "~/common/utilities/cn";
import Icon from "../Icon/Icon";
import { PopoverPanel, PopoverTrigger, Popover } from "../Popover/Popover";
import ActionItem, {
  ActionItemProps as ActionItemPropsType,
} from "../ActionItem/ActionItem";
import { ButtonClickEventTypes, ButtonType } from "../Button/Button";

export type BadgeAction = {
  disabled?: boolean;
  label: string;
  onClick: (event: ButtonClickEventTypes) => void;
} & ActionItemPropsType;

export interface BadgeProps extends UIContainerProps {
  /** Populates items within the dropdown. */
  actions?: BadgeAction[];
  /** Anchor point for list of actions in dropdown */
  anchorOrigin?: {
    vertical?: "bottom" | "top";
    horizontal?: "left" | "right";
  };
  /** Allows you to pass custom styles to the outer div of the component. */
  className?: string;
  /** When `true`, disables the Badge. */
  disabled?: boolean;
  /** Allows you to pass a custom icon */
  icon?: React.ReactNode;
  /** When `true`, preserves casing of innerText.
   *
   * When `false`, changes text to upper case. */
  keepCaseFormat?: boolean;
  /** Populates the innerText of the component. */
  text?: string;
  /** Sets the styling and kind of badge. */
  type: BadgeType;
}

export enum BadgeType {
  Default = "default",
  Warm = "warm",
  Cool = "cool",
  Purple = "purple",
  Internal = "internal",
  Success = "success",
  Warning = "warning",
  Critical = "critical",
}

const badgeColors = (type: BadgeType): string => {
  switch (type) {
    case BadgeType.Cool:
      return "bg-blue-25 text-blue-800 border-blue-100";
    case BadgeType.Purple:
      return "bg-purple-50 text-purple-800 border-purple-100";
    case BadgeType.Internal:
      return "bg-purple-50 text-purple-800 border-purple-100";
    case BadgeType.Success:
      return "bg-green-25 text-green-800 border-green-100";
    case BadgeType.Warning:
      return "bg-yellow-25 text-yellow-800 border-yellow-100";
    case BadgeType.Critical:
      return "bg-red-25 text-red-800 border-red-100";
    case BadgeType.Warm:
      return "bg-gray-25 text-gray-800 border-gray-100";
    case BadgeType.Default:
    default:
      return "bg-gray-25 border-gray-100";
  }
};

const buttonType = (badgeType: BadgeType): ButtonType =>
  badgeType === BadgeType.Internal ? "internal" : "primary";

/**
 * Renders a button with a popover.
 *
 * When no actions are passed, renders a colored box.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-forms-actions-badge--docs)
 */
export default function Badge({
  actions,
  anchorOrigin = { horizontal: "right" },
  children,
  className,
  disabled = false,
  icon,
  keepCaseFormat = false,
  text,
  type,
}: React.PropsWithChildren<BadgeProps>): JSX.Element {
  const hasActions = actions && actions.length > 0;
  if (!hasActions) {
    return (
      <span
        className={cn(
          "flex h-6 items-center gap-1 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-medium",
          badgeColors(type),
          className,
        )}
      >
        {children}
        {keepCaseFormat ? text : text?.toUpperCase()}
      </span>
    );
  }

  return (
    <Popover className={className}>
      <PopoverTrigger
        buttonType={icon ? undefined : buttonType(type)}
        disabled={disabled}
      >
        {text && <span>{text}</span>}
        {icon || (
          <Icon
            iconName="chevron_down"
            color="currentColor"
            className="text-white"
          />
        )}
      </PopoverTrigger>
      <PopoverPanel
        anchorOrigin={anchorOrigin}
        className="badge-action-dropdown"
      >
        {(panelProps: { close: () => void }) => (
          <>
            {actions.map((action) => (
              <ActionItem
                key={action.label}
                type={action.type}
                onClick={(e: ButtonClickEventTypes) => {
                  action.onClick(e);
                  e.stopPropagation();
                  panelProps.close();
                }}
                startIcon={action.startIcon}
                endIcon={action.endIcon}
                disabled={action.disabled}
              >
                {action.label}
              </ActionItem>
            ))}
          </>
        )}
      </PopoverPanel>
    </Popover>
  );
}
