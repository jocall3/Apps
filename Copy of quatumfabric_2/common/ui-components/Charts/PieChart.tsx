import React from "react";
import { PieChart as RechartPieChart, Pie, Tooltip, Cell } from "recharts";

export interface ColorMap {
  color: string;
  key: string;
}

export interface PieChartProps extends UIContainerProps {
  /** Data to populate the chart */
  data: object[];
  /** Key to use for data */
  dataKey: string;
  /** Allows user to set a color for each key within data object */
  dataMapping: ColorMap[];
  /** Inner radius of pie chart */
  innerRadius?: number;
  /** Key to use for names */
  nameKey: string;
  /** Outer radius of pie chart */
  outerRadius?: number;
  /** When true, includes tooltip */
  includeTooltip?: boolean;
  /** Height of the chart */
  height?: number;
  /** Custom tooltip component to be render on tooltip events */
  tooltipComponent?: React.ReactElement;
  /** Width of the chart */
  width?: number;
  /** Padding angle of the chart */
  paddingAngle?: number;
  /** Centering in the x dimension */
  cx?: string;
  /** Centering in the y dimension */
  cy?: string;
}

/**
 * Plots data as parts of a whole.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-piechart--docs)
 */
export default function PieChart({
  className,
  cx = "50%",
  cy = "50%",
  data,
  dataKey,
  dataMapping,
  height = 250,
  includeTooltip = true,
  innerRadius = 0,
  nameKey,
  outerRadius = 80,
  paddingAngle = 1,
  tooltipComponent,
  width = 250,
}: React.PropsWithChildren<PieChartProps>) {
  return (
    <RechartPieChart width={width} height={height} className={className}>
      <Pie
        data={data}
        dataKey={dataKey}
        nameKey={nameKey}
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        paddingAngle={paddingAngle}
      >
        {dataMapping.map((entry) => (
          <Cell key={`cell-${entry.key}`} fill={entry.color} />
        ))}
      </Pie>
      {includeTooltip && tooltipComponent && (
        <Tooltip content={tooltipComponent} />
      )}
      {includeTooltip && !tooltipComponent && <Tooltip />}
    </RechartPieChart>
  );
}
