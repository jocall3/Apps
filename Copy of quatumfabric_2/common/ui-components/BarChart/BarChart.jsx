import React from "react";
import {
  BarChart as RechartsBarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

/**
 * Bar charts use vertical data markers to compare individual values.
 *
 * You can also make grouped Bar charts, which compares values across multiple categories.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations)
 */
export default function BarChart({
  data,
  excludeLegend = false,
  legendProps,
  lines,
  tooltipProps,
  width,
  xAxisProps,
  yAxisProps,
}) {
  return (
    <ResponsiveContainer debounce={100} width={width || "100%"} height={225}>
      <RechartsBarChart
        data={data}
        margin={{
          top: 5,
          right: 5,
          left: 0,
          bottom: 5,
        }}
      >
        <XAxis {...xAxisProps} dataKey="name" />
        <CartesianGrid vertical={false} stroke="#E4E8ED" />
        <YAxis {...yAxisProps} />
        <Tooltip {...tooltipProps} />
        {!excludeLegend && <Legend {...legendProps} />}
        {lines.map((line) => (
          <Bar {...line} stackId="reconciled" />
        ))}
      </RechartsBarChart>
    </ResponsiveContainer>
  );
}
