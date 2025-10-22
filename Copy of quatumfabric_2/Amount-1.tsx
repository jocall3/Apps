import React from "react";
import { cn } from "~/common/utilities/cn";
import OverflowTip from "../OverflowTip/OverflowTip";

interface AmountProps extends UIContainerProps {
  /** When `true`, applies red styling to the child contents. */
  difference?: boolean;
}

/**
 * Used to create right-aligned amount columns in tables.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-tables-display-column-helpers-amount--docs)
 */
export default function Amount({
  children,
  className,
  difference,
}: React.PropsWithChildren<AmountProps>) {
  return (
    <OverflowTip
      className={cn(
        "truncate text-right",
        difference && "font-medium text-orange-500",
        className,
      )}
      message={children as string}
    >
      {children}
    </OverflowTip>
  );
}
