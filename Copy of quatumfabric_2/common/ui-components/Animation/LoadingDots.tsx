import * as React from "react";
import { cn } from "~/common/utilities/cn";

const DOT_CLASSES = "animate-fadeInOut rounded-full";

/**
 * Creates a loading dot. Will default to the current css text color.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-animation-loadingdots--docs)
 */
export default function LoadingDots({ className }: UIContainerProps) {
  return (
    <div className="flex gap-px">
      <div className={cn(DOT_CLASSES, "[animation-delay:-0.3s]", className)}>
        .
      </div>
      <div className={cn(DOT_CLASSES, "[animation-delay:-0.15s]", className)}>
        .
      </div>
      <div className={cn(DOT_CLASSES, className)}>.</div>
    </div>
  );
}
