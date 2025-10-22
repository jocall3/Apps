import React, { useState } from "react";
import {
  Bar,
  Cell,
  CartesianGrid,
  CartesianGridProps,
  ComposedChart,
  Legend,
  ReferenceLine,
  ReferenceLineProps,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  XAxisProps,
  YAxis,
  YAxisProps,
} from "recharts";
import { isEqual } from "lodash";
import { cn } from "~/common/utilities/cn";
import colors from "../../styles/colors";
import { ButtonClickEventTypes } from "../Button/Button";

export interface DataMap {
  key: string;
  color: string;
  stackId: string;
}

export interface StackedBarChartProps extends UIContainerProps {
  /** Aspect ratio for the height (height will be calculated by width / aspect) */
  aspect?: number;
  /** Width of the bars set in pixels  */
  barSize?: number;
  /** Styling to apply to the bars */
  barStyle?: object;
  /** Properties for the background cartesian grid */
  cartesianGridProps?: CartesianGridProps;
  /** Data to populate the chart */
  data: object[];
  /** Allows user to set a color and stack id for each key within data object */
  dataMapping: DataMap[];
  /** When true, excludes cartesian grid */
  excludeCartesianGrid?: boolean;
  /** EWhen true, excludes tooltip */
  excludeTooltip?: boolean;
  /** Height of the chart */
  height?: number | string;
  /** Callback triggered when a specific bar is clicked */
  onStackClick?: (date, node, event) => void;
  /** Callback triggered when a specific bar is hovered */
  onStackHover?: (key, hoveredEntryData) => void;
  /** When true, includes legend */
  includeLegend?: boolean;
  /** When true, separates stacked bars with same stack ids into separate bars */
  separateBars?: boolean;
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
}

const axisColor = colors.gray["300"];
const focusOpacity = "100%";
const outOfFocusOpacity = "20%";

/**
 * Displays vertical data markers to compare individual values, grouped or ungrouped. Use ChartView for display options.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-stackedbarchart--docs)
 */
export default function StackedBarChart({
  aspect = 3,
  barSize,
  barStyle,
  cartesianGridProps = { vertical: false },
  children,
  className,
  data,
  dataMapping,
  excludeCartesianGrid = false,
  excludeTooltip = false,
  height = 330,
  includeLegend = false,
  onStackClick,
  onStackHover,
  referenceLineProps = {
    stroke: colors.orange["300"],
    strokeWidth: 2,
    strokeDasharray: "5 5",
  },
  separateBars = false,
  tooltipComponent,
  width = "100%",
  xAxisProps = { stroke: colors.gray["300"] },
  yAxisProps = { axisLine: false, tickLine: false, stroke: colors.gray["300"] },
}: React.PropsWithChildren<StackedBarChartProps>) {
  const [hoveredBar, setHoveredBar] = useState<{
    xPoint: string;
    node: DataMap;
  } | null>(null);

  function getOpacity(xPoint: string, node: DataMap): string {
    if (hoveredBar === null) return focusOpacity;

    if (hoveredBar.xPoint === xPoint && isEqual(hoveredBar.node, node))
      return focusOpacity;

    return outOfFocusOpacity;
  }

  return (
    <ResponsiveContainer
      className={className}
      width={width}
      height={height}
      aspect={height ? undefined : aspect}
      debounce={1}
    >
      <ComposedChart data={data} barSize={barSize}>
        <XAxis stroke={axisColor} {...xAxisProps} />
        <YAxis
          axisLine={false}
          tickLine={false}
          stroke={axisColor}
          {...yAxisProps}
        />

        <ReferenceLine
          stroke={colors.orange["300"]}
          strokeWidth={2}
          strokeDasharray="5 5"
          {...referenceLineProps}
        />

        {!excludeCartesianGrid && (
          <CartesianGrid vertical={false} {...cartesianGridProps} />
        )}
        {!excludeTooltip && <Tooltip content={tooltipComponent} />}
        {includeLegend && <Legend />}

        {dataMapping.map((node: DataMap) => (
          <Bar
            key={node.key}
            dataKey={node.key}
            stackId={separateBars ? node.key : node.stackId}
            fill={node.color}
            style={barStyle}
          >
            {data.map((entry) => {
              const xPoint = entry[xAxisProps.dataKey as string] as string;
              return (
                <Cell
                  key={xPoint + node.key}
                  fillOpacity={getOpacity(xPoint, node)}
                  onMouseEnter={() => {
                    setHoveredBar({
                      xPoint,
                      node,
                    });
                    if (onStackHover) onStackHover(node.key, entry);
                  }}
                  onMouseLeave={() => setHoveredBar(null)}
                  onClick={(event: ButtonClickEventTypes) =>
                    onStackClick?.(entry, node, event)
                  }
                  className={cn(onStackClick && "cursor-pointer")}
                />
              );
            })}
          </Bar>
        ))}

        {children}
      </ComposedChart>
    </ResponsiveContainer>
  );
}
