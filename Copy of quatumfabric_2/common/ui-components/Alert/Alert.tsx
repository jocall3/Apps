import React from "react";
import { cn } from "~/common/utilities/cn";
import Icon, { IconProps } from "../Icon/Icon";
import Clickable from "../Clickable/Clickable";
import { ButtonClickEventTypes } from "../Button/Button";

export interface AlertProps extends UIContainerProps {
  /** Type of Alert. Will default to info styling if not passed. */
  alertType?: "danger" | "info" | "warning" | "success";
  /** If true, centers Alert contents. */
  centered?: boolean;
  /** Action performed when user hits close Alert.
   * Alerts won't render a close Alert without passing in an onClear function. */
  onClear?: (event: ButtonClickEventTypes) => void;
  /** Sets where icon is aligned relative to text content. */
  iconAlignment?: "center" | "start";
}

/**
 * Used at the tops of pages to show users short snippets of important
 * information. They should be used for things that require high affordance.
 *
 * Alerts should be short and reserved for important messages, such as bank holidays, or permissions-related messaging.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-notifications-indicators-alert--docs)
 */
export default function Alert(props: React.PropsWithChildren<AlertProps>) {
  const {
    alertType,
    centered,
    children,
    onClear,
    className,
    iconAlignment = "center",
  } = props;

  let backgroundColor: string;
  let borderColor: string;
  let iconColor: string;
  let icon: IconProps["iconName"];

  switch (alertType) {
    case "warning":
      backgroundColor = "bg-yellow-50";
      borderColor = "border-yellow-100";
      iconColor = "text-yellow-300";
      icon = "error";
      break;
    case "danger":
      backgroundColor = "bg-red-50";
      borderColor = "border-red-100";
      iconColor = "text-red-500";
      icon = "blocked";
      break;
    case "info":
      backgroundColor = "bg-blue-50";
      borderColor = "border-blue-100";
      iconColor = "text-blue-500";
      icon = "info";
      break;
    case "success":
      backgroundColor = "bg-green-50";
      borderColor = "border-green-100";
      iconColor = "text-green-500";
      icon = "checkmark_circle";
      break;
    default:
      backgroundColor = "bg-gray-50";
      borderColor = "border-gray-100";
      iconColor = "text-gray-400";
      icon = "info";
  }

  return (
    <div
      className={cn(
        "flex gap-4 rounded border px-4 py-2 text-xs font-medium text-gray-700",
        backgroundColor,
        borderColor,
        centered ? "justify-center" : "justify-between",
        className,
      )}
      role="alert"
    >
      <div
        className={cn(
          "flex",
          alertType !== undefined && "gap-2",
          centered ? "" : "w-full",
          iconAlignment === "center" ? "items-center" : "items-start",
        )}
      >
        {alertType !== undefined && (
          <span className="flex items-center">
            <Icon className={iconColor} iconName={icon} color="currentColor" />
          </span>
        )}
        <div>{children}</div>
      </div>
      {onClear && (
        <Clickable onClick={onClear}>
          <span className="flex items-center text-gray-500 hover:text-gray-800">
            <Icon iconName="clear" color="currentColor" />
          </span>
        </Clickable>
      )}
    </div>
  );
}
