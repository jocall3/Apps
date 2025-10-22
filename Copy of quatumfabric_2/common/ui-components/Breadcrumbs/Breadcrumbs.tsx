import React from "react";
import { Link } from "react-router-dom";
import { cn } from "~/common/utilities/cn";
import Icon from "../Icon/Icon";
import OverflowTip from "../OverflowTip/OverflowTip";

export interface LinkProps {
  name: string;
  path?: string;
}

interface BreadcrumbsProps extends UIContainerProps {
  /** Sets the data for each item in the breadcrumbs. */
  crumbs: LinkProps[];
}

/**
 * Breadcrumbs render the link tree for a particular page.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-navigation-headers-breadcrumbs--docs)
 */
export default function Breadcrumbs({ className, crumbs }: BreadcrumbsProps) {
  return (
    <div className={cn("flex items-center", className)}>
      {crumbs.map(({ name, path }, index) => {
        const content = (
          <OverflowTip className="max-w-40 truncate" message={name}>
            {name}
          </OverflowTip>
        );

        return (
          <div className="flex items-center text-gray-500" key={name}>
            {path ? <Link to={path}>{content}</Link> : content}
            {index !== crumbs.length - 1 && (
              <Icon
                iconName="forward_slash"
                size="s"
                color="currentColor"
                className="mx-1"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
