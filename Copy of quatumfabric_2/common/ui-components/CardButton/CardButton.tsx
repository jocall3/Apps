import React from "react";
import { Icon, IconProps } from "~/common/ui-components";
import { cn } from "~/common/utilities/cn";

export interface CardButtonContainerProps {
  /** Classes to apply to the outer div. */
  className?: string;
}

/**
 * Card button container.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-content-presentation-card-cardbutton--docs)
 */
export function CardButtonContainer({
  className,
  children,
}: React.PropsWithChildren<CardButtonContainerProps>) {
  return (
    <div className={cn("grid gap-4 mint-sm:grid-cols-2", className)}>
      {children}
    </div>
  );
}

export interface CardButtonProps {
  /** Classes to apply to the outer div. */
  className?: string;
  /** The number to place in the item. */
  count?: number | string;
  /** The href to link to. */
  href?: string;
  /** The icon to display. */
  icon?: IconProps["iconName"];
  /** The indicator to display. */
  indicatorColor?: string;
  /** The onClick handler. */
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** The text to display. */
  text?: string;
}

/**
 * Button with optional count.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-content-presentation-card-cardbutton--docs)
 */
export function CardButton({
  className,
  count,
  href,
  icon,
  indicatorColor,
  onClick,
  text,
}: CardButtonProps) {
  return (
    <a
      className={cn(
        "flex cursor-pointer items-center justify-between rounded bg-gray-25 p-2 text-xs font-medium text-gray-700 transition-all duration-75 ease-in-out hover:bg-gray-50 active:bg-gray-100",
        className,
      )}
      href={href}
      onClick={onClick}
    >
      <div className="flex items-center gap-2">
        {icon && <Icon color="currentColor" iconName={icon} size="s" />}
        {indicatorColor && (
          <div
            className={cn("h-2.5 w-2.5 rounded-full")}
            style={{ backgroundColor: indicatorColor }}
          />
        )}
        {text}
      </div>
      {count && <div className="font-medium">{count}</div>}
    </a>
  );
}
