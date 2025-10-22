import React from "react";
import {
  Bar,
  BarChart,
  LabelList,
  LabelProps,
  Legend,
  LegendProps,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from "recharts";
import PlaceholderLineChart from "~/app/components/PlaceholderLineChart";
import { ChartLoader } from "~/common/ui-components";
import { XAxisProps } from "~/common/styles/cash_management/charts";
import colors from "~/common/styles/colors";
import { HistoricalCashFlowQuery } from "~/generated/dashboard/graphqlSchema";
import abbreviateAmount from "../../../../../common/utilities/abbreviateAmount";
import { HistoricalCashflowChartDataPoint, toChartData } from "./hooks/useData";
import { HistoricalCashFlowFilters } from "./hooks/useFilters";

const CHART_HEIGHT = 300;

export function CustomLegend({ payload }: LegendProps) {
  if (!payload) {
    return null;
  }

  return (
    <ul className="mt-4 flex flex-row gap-4">
      {payload.map((entry, index) => (
        <li
          key={`legend-item-${index.toString()}`}
          className="flex items-center gap-1 text-xs font-medium text-gray-700"
        >
          <svg height={12} width={12}>
            <rect width={12} height={12} fill={entry.color} rx={1} />
          </svg>
          <span>{entry.value}</span>
        </li>
      ))}
    </ul>
  );
}

const renderCustomizedLabel = (props: LabelProps) => {
  const { x, y, width, height, value } = props;

  if (!x || !y || !width || !height || !value) {
    return null;
  }
  // Don't show the label if we're below a certain height (a % of the container)
  if (height < 20 && height > -20) {
    return null;
  }

  // Pad the distance away from the Y-axis reference line
  const fromAxis = Number(value) < 0 ? 5 : -5;

  // This heuristic seems to work okay for the font size:
  // 1/4 of the width of the bar, with a min of 5 and max of 12
  const fontSize = Math.min(Math.max(Math.round(width / 4.0), 5), 12);

  return (
    <g>
      <text
        x={x + width / 2}
        y={y + height + fromAxis}
        fill="#1F2222"
        textAnchor="middle"
        dominantBaseline={Number(value) < 0 ? "hanging" : "auto"}
        fontSize={fontSize}
      >
        {abbreviateAmount(value, "USD")}
      </text>
    </g>
  );
};

export function tooltipFormatter(
  value: string | number | Array<string | number>,
  currency: string,
): string {
  if (typeof value === "string" || value instanceof Array) {
    return "N/A";
  }

  return Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(value);
}

interface CustomTooltipProps extends TooltipProps {
  categories: string[];
  currency: string;
}

function CustomTooltip({
  active,
  payload,
  categories,
  currency,
}: CustomTooltipProps) {
  if (!active || !payload) return null;

  const data = payload[0].payload as HistoricalCashflowChartDataPoint;

  return (
    <div className="rounded-md border bg-white p-4 drop-shadow-md">
      <div className="flex flex-col gap-2">
        <div>
          {categories.map((category) => (
            <span className="flex flex-row gap-2 font-medium">
              {category}:
              <code>
                {Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency,
                }).format(data[`prettyDirectional${category}`] as bigint)}
              </code>
            </span>
          ))}
        </div>
        <code>{data.dateShort}</code>
      </div>
    </div>
  );
}

function getDateFormatKey(numTicks) {
  if (numTicks < 8) {
    return "dateLong";
  }

  if (numTicks === 8) {
    return "dateShort";
  }

  return "dateShortest";
}

interface HistoricalCashFlowChartProps {
  currency: string;
  chartData: HistoricalCashflowChartDataPoint[];
}

function HistoricalCashFlowChart({
  currency,
  chartData,
}: HistoricalCashFlowChartProps) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={chartData} stackOffset="sign" height={CHART_HEIGHT}>
        <XAxis
          dataKey={getDateFormatKey(chartData.length)}
          {...XAxisProps}
          interval={0}
        />
        <YAxis hide />
        <Tooltip
          cursor={{ fill: "#FAFAF9" }}
          formatter={(value) => tooltipFormatter(value, currency)}
          content={
            <CustomTooltip
              currency={currency}
              categories={["Inflow", "Outflow"]}
            />
          }
        />
        <Legend
          verticalAlign="bottom"
          align="left"
          iconSize={14}
          content={<CustomLegend />}
        />
        <ReferenceLine y={0} stroke={colors.gray["100"]} />
        <Bar
          dataKey="prettyDirectionalInflow"
          name="Inflow"
          fill={colors.categorical["7"]}
          stackId="stack"
          isAnimationActive={false}
          radius={[2, 2, 0, 0]}
        >
          <LabelList
            dataKey="prettyDirectionalInflow"
            content={renderCustomizedLabel}
          />
        </Bar>
        <Bar
          dataKey="prettyDirectionalOutflow"
          name="Outflow"
          fill={colors.qualitative.neutral}
          stackId="stack"
          isAnimationActive={false}
          radius={[2, 2, 0, 0]}
        >
          <LabelList
            dataKey="prettyDirectionalOutflow"
            content={renderCustomizedLabel}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface HistoricalCashFlowChartWrapperProps {
  data: HistoricalCashFlowQuery | undefined;
  filters: HistoricalCashFlowFilters;
  loading: boolean;
}

export default function HistoricalCashFlowChartWrapper({
  data,
  filters,
  loading,
}: HistoricalCashFlowChartWrapperProps) {
  if (loading) {
    return (
      <ResponsiveContainer
        height={CHART_HEIGHT}
        className="flex flex-row items-center justify-center"
      >
        <ChartLoader />
      </ResponsiveContainer>
    );
  }

  if (!data || data.historicalCashFlow.length === 0) {
    return (
      <ResponsiveContainer
        height={CHART_HEIGHT}
        className="flex flex-row items-center justify-center text-gray-700"
      >
        <PlaceholderLineChart content="There is no data in this date range." />
      </ResponsiveContainer>
    );
  }

  const chartData = toChartData(data.historicalCashFlow);

  return (
    <HistoricalCashFlowChart
      currency={filters.currency}
      chartData={chartData}
    />
  );
}
