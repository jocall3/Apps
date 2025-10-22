import React from "react";
import {
  ResponsiveContainer,
  LineChart as RechartLineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Line,
  XAxisProps,
  YAxisProps,
  CartesianGridProps,
  ReferenceLine,
  ReferenceLineProps,
  DotProps,
} from "recharts";
import colors from "../../styles/colors";

export interface DataMap {
  key: string;
  color: string;
}

export interface LineChartProps extends UIContainerProps {
  /** The reference line will always be in view regardless of the data */
  alwaysShowReferenceLine?: boolean;
  /** Aspect ratio for the height (height will be calculated by width / aspect) */
  aspect?: number;
  /** Properties for the background cartesian grid */
  cartesianGridProps?: CartesianGridProps;
  /** Data to populate the chart */
  data: object[];
  /** Allows user to set a color for each key within data object */
  dataMapping: DataMap[];
  /** Properties for the dots representing data points on lines */
  dotProps?: DotProps | boolean;
  /** When true, excludes cartesian grid */
  excludeCartesianGrid?: boolean;
  /** When true, excludes tooltip */
  excludeTooltip?: boolean;
  /** Height of the chart */
  height?: number | string;
  /** When true, includes legend */
  includeLegend?: boolean;
  /** Stroke width of each data line on the chart */
  strokeWidth?: number;
  /** Custom tooltip component to be render on tooltip events */
  tooltipComponent?: React.ReactElement;
  /** Properties for the reference line */
  referenceLineProps?: ReferenceLineProps;
  /** Unit for the data (shown on the tooltip) */
  unit?: string | number;
  /** Width of the chart */
  width?: number | string;
  /** Properties for the X axis */
  xAxisProps?: XAxisProps;
  /** Properties for the Y axis */
  yAxisProps?: YAxisProps;
  /** When true, reference line is dashes else a straight line */
  referenceLineDash?: boolean;
}

const axisColor = colors.gray["300"];

/**
 * Plots data at regular intervals connected by lines. Use to show trends over time and compare several data sets.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-linechart--docs)
 */
export default function LineChart({
  aspect = 3,
  cartesianGridProps = { vertical: false },
  className,
  data,
  dataMapping,
  dotProps = false,
  excludeTooltip = false,
  excludeCartesianGrid = false,
  height = 330,
  includeLegend = false,
  strokeWidth = 2,
  tooltipComponent,
  alwaysShowReferenceLine = false,
  referenceLineProps = {
    stroke: colors.orange["300"],
    strokeWidth: 2,
    strokeDasharray: "5 5",
  },
  unit,
  width = "100%",
  xAxisProps = { stroke: colors.gray["300"] },
  yAxisProps = {
    axisLine: false,
    tickLine: false,
    stroke: colors.gray["300"],
  },
  referenceLineDash = true,
}: LineChartProps) {
  return (
    <ResponsiveContainer
      className={className}
      width={width}
      height={height}
      aspect={height ? undefined : aspect}
    >
      <RechartLineChart data={data}>
        <XAxis stroke={axisColor} {...xAxisProps} />
        <YAxis
          axisLine={false}
          tickLine={false}
          stroke={axisColor}
          {...yAxisProps}
        />
        {!excludeCartesianGrid && (
          <CartesianGrid vertical={false} {...cartesianGridProps} />
        )}
        {!excludeTooltip && <Tooltip content={tooltipComponent} />}
        {includeLegend && <Legend />}

        <ReferenceLine
          stroke={colors.orange["300"]}
          strokeWidth={strokeWidth}
          strokeDasharray={referenceLineDash ? "5 5" : ""}
          alwaysShow={alwaysShowReferenceLine}
          {...referenceLineProps}
        />

        {dataMapping.map((dataMap: DataMap) => (
          <Line
            id={dataMap.key}
            key={dataMap.key}
            dataKey={dataMap.key}
            stroke={dataMap.color}
            strokeWidth={strokeWidth}
            unit={unit}
            dot={dotProps}
          />
        ))}
      </RechartLineChart>
    </ResponsiveContainer>
  );
}
