import React from "react";
import { cn } from "~/common/utilities/cn";
import {
  ButtonClickEventTypes,
  Clickable,
} from "../../../common/ui-components";

interface ResourceCardProps {
  /** The left side icon */
  icon: React.ReactNode;
  /** Title for the resource card */
  title: React.ReactNode;
  /** Adds classes to the ResourceCard container. */
  className?: string;
  /** Function for when the resource card is clicked  */
  onClick?: (event: ButtonClickEventTypes) => void;
}

function ResourceCard({
  children,
  className,
  icon,
  title,
  onClick,
}: React.PropsWithChildren<ResourceCardProps>) {
  let resourceCard = (
    <div
      className={cn(
        "flex rounded bg-white p-4",
        onClick && "hover:bg-gray-25",
        className,
      )}
    >
      <div>{icon}</div>
      <div className="relative h-full w-full flex-col pl-4">
        <div className="pb-2 align-middle text-sm font-medium text-gray-700">
          {title}
        </div>
        {children}
      </div>
    </div>
  );

  if (onClick) {
    resourceCard = <Clickable onClick={onClick}>{resourceCard}</Clickable>;
  }

  return resourceCard;
}

export default ResourceCard;
