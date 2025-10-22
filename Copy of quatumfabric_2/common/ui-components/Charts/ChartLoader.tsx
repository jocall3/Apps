import React, { useMemo } from "react";
import { range, sample } from "lodash";
import { cn } from "~/common/utilities/cn";

interface ChartLoaderProps extends UIContainerProps {
  /** A tailwind width class to set width of bars */
  barWidthClass?: "w-4" | "w-8" | "w-12" | string;
  /** Number of bars to display */
  numberOfBars?: number;
}

const HEIGHTS = ["h-2/5", "h-3/5", "h-1/2", "h-2/3", "h-4/5", "h-full"];

/**
 * ChartLoader is a skeleton loader for charts.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-chartloader--docs)
 */
export default function ChartLoader({
  barWidthClass = "w-4",
  className,
  numberOfBars = 10,
}: ChartLoaderProps) {
  const sharedClasses = `animate-pulse bg-gray-100 rounded ${barWidthClass}`;

  const randomHeights = useMemo(
    () => range(numberOfBars).map(() => sample(HEIGHTS)),
    [numberOfBars],
  );

  return (
    <div className={cn("h-full w-full", className)}>
      <div className="flex h-full w-full flex-col">
        <div className="flex h-full w-full">
          {/* Y-axis */}
          <div className="h-full w-2 animate-pulse rounded-t bg-gray-100" />
          {/* Data bars */}
          <div className="flex h-full w-full items-end justify-between p-6">
            {range(numberOfBars).map((num, index) => (
              <div
                className={`${sharedClasses} ${randomHeights[index] ?? ""}`}
                key={num}
              />
            ))}
          </div>
        </div>
        {/* X-axis */}
        <div className="h-2 w-full animate-pulse rounded-r bg-gray-100" />
      </div>
    </div>
  );
}
