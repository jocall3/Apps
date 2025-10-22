import React from "react";
import Stack from "~/common/ui-components/Stack/Stack";

interface ChartTooltipProps {
  /* The rows to display in the tooltip. */
  rows?: { label: string; value: string }[];
}

/**
 * A tooltip for displaying additional info about dotplots on a chart.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-chart-tooltip--docs)
 */
export default function ChartTooltip({
  children,
  rows,
}: React.PropsWithChildren<ChartTooltipProps>) {
  if (!rows?.length && !children) return null;

  return (
    <Stack className="gap-1 rounded bg-white p-4 drop-shadow-md">
      {rows?.map(({ label, value }) => (
        <div className="grid grid-cols-[1fr_2fr] gap-4">
          <div className="font-medium text-gray-700">{label}</div>
          <div className="text-gray-700">{value}</div>
        </div>
      ))}
      {children}
    </Stack>
  );
}
