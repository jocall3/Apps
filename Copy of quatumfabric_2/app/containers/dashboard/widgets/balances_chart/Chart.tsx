import React from "react";
import {
  Text,
  Bar,
  BarChart,
  LabelList,
  LabelProps,
  Legend,
  LegendProps,
  ResponsiveContainer,
  Tooltip,
  TooltipProps,
  XAxis,
} from "recharts";
import { isEmpty, startCase } from "lodash";
import moment from "moment";
import { dateSearchMapper } from "~/app/components/search/DateSearch";
import PlaceholderLineChart from "~/app/components/PlaceholderLineChart";
import AccountGroupsEmptyState from "~/app/containers/account_groups/AccountGroupsEmptyState";
import { XAxisProps } from "~/common/styles/cash_management/charts";
import { ChartLoader } from "~/common/ui-components";
import { GroupTypeEnum } from "~/common/utilities/groupBy";
import {
  DateFilterInput,
  HistoricalBalancesByGroupsViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import abbreviateAmount from "../../../../../common/utilities/abbreviateAmount";
import { BalanceChartFilters } from "./hooks/useFilters";
import { getChartDataByBalanceType, getChartGroups } from "./hooks/useData";
import { BalanceTypeEnum, ChartDataPoint, chartColors, dateKey } from "./Utils";

interface CustomLabelProps extends LabelProps {
  fill?: string;
  currency?: string;
}

function Label({
  x,
  y,
  width,
  height,
  value,
  fill,
  currency,
}: CustomLabelProps) {
  const MIN_LABEL_HEIGHT = 14 * 2; // font-size * 2
  const MIN_LABEL_WIDTH = 25 * 2;

  if (
    !(
      x &&
      y &&
      height &&
      height >= MIN_LABEL_HEIGHT &&
      width &&
      width >= MIN_LABEL_WIDTH
    )
  ) {
    return null;
  }

  return (
    <Text
      x={x + 8}
      y={y + 18}
      textAnchor="start"
      className="text-xs font-medium"
      fill={fill}
    >
      {`${abbreviateAmount(value, currency)}`}
    </Text>
  );
}

interface CustomTooltipProps extends TooltipProps {
  groups: string[];
  currency: string;
}

function CustomTooltip({
  active,
  payload,
  groups,
  currency,
}: CustomTooltipProps) {
  if (!active || !payload) return null;

  const data = payload[0].payload as ChartDataPoint;
  const totalBalance = groups.reduce(
    (acc, group) => acc + ((data[group] as number) || 0.0),
    0,
  );

  return (
    <div className="rounded-md border bg-white p-4 drop-shadow-md">
      <div className="flex flex-col gap-2">
        <div>
          {groups.map((group) => (
            <span className="flex flex-row gap-2 font-medium">
              {group}:
              <code>
                {((data[group] as number) || "N/A").toLocaleString("en-US", {
                  style: "currency",
                  currency,
                })}
              </code>
            </span>
          ))}

          <span className="flex flex-row gap-2 font-medium">
            Total:
            <code>
              {totalBalance.toLocaleString("en-US", {
                style: "currency",
                currency,
              })}
            </code>
          </span>
        </div>
        <code>{data.dateShort}</code>
      </div>
    </div>
  );
}

function CustomLegend({ payload }: LegendProps) {
  if (!payload) {
    return null;
  }

  return (
    <div className="mt-6 flex flex-row flex-wrap gap-4">
      {payload.map((entry, index) => (
        <div
          key={`legend-item-${index.toString()}`}
          className="flex items-center gap-2"
        >
          <div
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: entry.color }}
          />
          <div className="text-xs font-medium text-gray-700">{entry.value}</div>
        </div>
      ))}
    </div>
  );
}

interface BalanceChartProps {
  data: ChartDataPoint[];
  currency: string;
  groups: string[];
  dateRange: DateFilterInput;
}

function BalancesChart({
  data,
  currency,
  groups,
  dateRange,
}: BalanceChartProps) {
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

function EmptyState({
  groupBy,
  accountGroupsExist,
  balanceType,
}: {
  groupBy: string;
  accountGroupsExist: boolean;
  balanceType: BalanceTypeEnum;
}) {
  if (groupBy === GroupTypeEnum.AccountGroups && !accountGroupsExist) {
    return <AccountGroupsEmptyState />;
  }

  return (
    <PlaceholderLineChart
      content={`${startCase(
        balanceType,
      )} balances not found in this date range.`}
    />
  );
}

interface BalancesChartWrapperProps {
  filters: BalanceChartFilters;
  data: HistoricalBalancesByGroupsViewQuery | undefined;
  loading: boolean;
}

export default function BalancesChartWrapper({
  filters,
  data,
  loading,
}: BalancesChartWrapperProps) {
  if (loading) {
    return (
      <ResponsiveContainer
        height={250}
        className="flex flex-row items-center justify-center"
      >
        <ChartLoader />
      </ResponsiveContainer>
    );
  }

  const chartDataByBalanceType = getChartDataByBalanceType(data);
  const groups = getChartGroups(data);
  const chartData = chartDataByBalanceType[filters.balanceType] || [];

  return (
    <ResponsiveContainer
      height={250}
      className="flex flex-row items-center justify-center"
    >
      {chartData.length ? (
        <BalancesChart
          data={chartData}
          currency={filters.currency}
          groups={groups}
          dateRange={dateSearchMapper(filters.dateRange)}
        />
      ) : (
        <EmptyState
          groupBy={filters.groupBy}
          accountGroupsExist={
            filters.groupBy === GroupTypeEnum.AccountGroups && !isEmpty(groups)
          }
          balanceType={filters.balanceType}
        />
      )}
    </ResponsiveContainer>
  );
}

interface AsOfDateCaptionProps {
  filters: BalanceChartFilters;
  data: HistoricalBalancesByGroupsViewQuery | undefined;
  loading: boolean;
}

export function AsOfDateCaption({
  filters,
  data,
  loading,
}: AsOfDateCaptionProps) {
  if (loading) {
    return null;
  }

  const chartDataByBalanceType = getChartDataByBalanceType(data);
  const chartData = chartDataByBalanceType[filters.balanceType] || [];

  if (!chartData.length) {
    return null;
  }

  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  return <span className="text-gray-500">As of: {timeStamp}</span>;
}
