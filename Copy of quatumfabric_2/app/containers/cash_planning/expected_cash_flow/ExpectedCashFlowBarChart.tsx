import React from "react";
import moment from "moment";
import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Bar,
  Cell,
} from "recharts";
import colors from "../../../../common/styles/colors";
import {
  HatchPattern,
  GenericJoinedDataType,
  CustomTooltip,
  renderLegend,
  intervalFrequency,
} from "../CashPlanningUtils";
import abbreviateAmount from "../../../../common/utilities/abbreviateAmount";
import {
  XAxisProps,
  YAxisProps,
} from "../../../../common/styles/cash_management/charts";

interface Props {
  data: GenericJoinedDataType[];
  currency: string;
}

const LEGEND_KEYS = {
  Inflow: {
    stroke: colors.categorical["7"],
    fill: colors.categorical["7"],
  },
  Outflow: {
    stroke: colors.qualitative.neutral,
    fill: colors.qualitative.neutral,
  },
  "Expected Inflow": {
    stroke: colors.categorical["7"],
    fill: "url(#expected_inflow)",
  },
  "Expected Outflow": {
    stroke: colors.qualitative.neutral,
    fill: "url(#expected_outflow)",
  },
};

export default function ExpectedCashFlowBarChart({ data, currency }: Props) {
  const historicalDataPoints = data.filter(
    (obj) => obj.__typename === "HistoricalCashFlow",
  );

  const outflowFillColor = (index: number) =>
    index < historicalDataPoints.length
      ? colors.qualitative.neutral
      : "url(#expected_outflow)";

  const inflowFillColor = (index: number) =>
    index < historicalDataPoints.length
      ? colors.categorical["7"]
      : "url(#expected_inflow)";

  const tickFormatter = (date: string) => {
    const dateObj = moment(date);

    if (data.length <= 9) {
      return dateObj.format("MMM D");
    }

    return dateObj.format("M/D");
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <defs>
          <HatchPattern />
        </defs>
        <XAxis
          dataKey="date"
          tickFormatter={tickFormatter}
          interval={intervalFrequency(data.length)}
          {...XAxisProps}
        />
        <YAxis
          tickFormatter={(amount: number) =>
            abbreviateAmount(amount / 100.0, currency)
          }
          {...YAxisProps}
        />
        <Tooltip
          cursor={{ fill: "#FAFAF9" }}
          content={
            <CustomTooltip
              mappings={{
                Inflow: "expectedInflows.total",
                Outflow: "expectedOutflows.total",
                "Net Change": "netChange",
              }}
              currency={currency}
            />
          }
        />
        <Legend content={renderLegend(LEGEND_KEYS, 15, 15)} />
        <Bar
          dataKey="expectedInflows.total"
          radius={[2, 2, 0, 0]}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${entry.date}-inflow`}
              fill={inflowFillColor(index)}
              stroke={colors.categorical["7"]}
              strokeWidth={1}
            />
          ))}
        </Bar>
        <Bar
          dataKey="expectedOutflows.total"
          radius={[2, 2, 0, 0]}
          strokeWidth={2}
        >
          {data.map((entry, index) => (
            <Cell
              key={`cell-${entry.date}-outflow`}
              fill={outflowFillColor(index)}
              stroke={colors.qualitative.neutral}
              strokeWidth={1}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
