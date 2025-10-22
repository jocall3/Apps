import React from "react";
import {
  Bar,
  BarChart,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import abbreviateAmount from "../../../../common/utilities/abbreviateAmount";
import {
  ChartDataPoint,
  CustomTooltip,
  CustomLegend,
  chartColors,
  Label,
  dateKey,
} from "./HistoricalBalanceChartForGroupsUtils";
import { DateFilterInput } from "../../../../generated/dashboard/graphqlSchema";
import { XAxisProps } from "../../../../common/styles/cash_management/charts";

interface HistoricalBalanceBarChartForGroupsProps {
  data: ChartDataPoint[];
  currency: string;
  groups: string[];
  dateRange: DateFilterInput;
}

function HistoricalBalanceBarChartForGroups({
  data,
  currency,
  groups,
  dateRange,
}: HistoricalBalanceBarChartForGroupsProps) {
  const dateFormatKey = dateKey(dateRange);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <XAxis
          dataKey={dateFormatKey}
          {...XAxisProps}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          cursor={{ fill: "#FAFAF9" }}
          content={<CustomTooltip groups={groups} currency={currency} />}
        />
        <Legend
          verticalAlign="bottom"
          align="left"
          iconSize={14}
          content={<CustomLegend />}
        />
        {groups.map((group, index) => (
          <Bar
            key={group}
            dataKey={group}
            stackId="a"
            fill={chartColors[index % chartColors.length].category}
            name={group}
            radius={index === groups.length - 1 ? [2, 2, 0, 0] : [0, 0, 0, 0]}
            isAnimationActive={false}
          >
            <LabelList
              dataKey={group}
              position="insideTopLeft"
              formatter={(value) => abbreviateAmount(value, currency)}
              content={
                <Label
                  fill={chartColors[index % chartColors.length].text}
                  currency={currency}
                />
              }
            />
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export default HistoricalBalanceBarChartForGroups;
