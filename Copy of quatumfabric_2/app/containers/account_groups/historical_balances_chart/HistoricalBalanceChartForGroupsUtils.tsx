import React from "react";
import moment, { Moment } from "moment";
import { groupBy, sortBy, startCase } from "lodash";
import { LabelProps, LegendProps, Text, TooltipProps } from "recharts";
import colors from "../../../../common/styles/colors";
import abbreviateAmount from "../../../../common/utilities/abbreviateAmount";
import {
  DateFilterInput,
  TimeFormatEnum,
  TimeUnitEnum,
} from "../../../../generated/dashboard/graphqlSchema";

export enum BalanceTypeEnum {
  CurrentAvailable = "current_available",
  ClosingAvailable = "closing_available",
  CurrentLedger = "current_ledger",
  ClosingLedger = "closing_ledger",
}

const defaultBalanceTypeOptions = [
  { value: BalanceTypeEnum.CurrentAvailable, label: "Current Available" },
  { value: BalanceTypeEnum.ClosingAvailable, label: "Closing Available" },
  { value: BalanceTypeEnum.CurrentLedger, label: "Current Ledger" },
  { value: BalanceTypeEnum.ClosingLedger, label: "Closing Ledger" },
];

export const DATE_RANGE_FILTER_OPTIONS = [
  {
    value: "pastWeek",
    label: "Past Week",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Weeks, amount: "1" },
      format: TimeFormatEnum.Duration,
    },
  },
  {
    value: "pastMonth",
    label: "Past Month",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: "1" },
      format: TimeFormatEnum.Duration,
    },
  },
  {
    value: "pastQuarter",
    label: "Past Quarter",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: "3" },
      format: TimeFormatEnum.Duration,
    },
  },
  {
    value: "pastYear",
    label: "Past Year",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Years, amount: "1" },
      format: TimeFormatEnum.Duration,
    },
  },
];

export interface BalanceByDate {
  [asOfDate: string]: {
    [groupName: string]: number | string;
  };
}

export interface ChartDataPoint {
  [groupName: string]: unknown;
  date: Moment;
  dateShort: string;
  dateShortest: string;
  dayOfWeekShort: string;
  dayOfWeek: string;
  month: string;
}

export interface HistoricalBalance {
  accountGroupId?: string;
  accountGroupName?: string;
  connectionEntity?: string;
  balanceType: string;
  connectionId?: string;
  amount?: number | null | undefined;
  prettyAmount: string;
  asOfDate: string;
  [key: string]: unknown; // optional additional properties
}

// map balances to chart data points
const mapBalancesToChartDataPoint = (balances: HistoricalBalance[]) => {
  const balancesByDate: BalanceByDate = balances.reduce((acc, balance) => {
    const groupName = balance.accountGroupName ?? balance.connectionEntity;

    if (!groupName) {
      return acc;
    }

    const amount = Number(balance.amount);
    const asOfDate = new Date(balance.asOfDate).toISOString();

    if (!acc[asOfDate]) {
      acc[asOfDate] = {};
    }

    acc[asOfDate][groupName] = amount;

    return acc;
  }, {} as BalanceByDate);

  return Object.entries(balancesByDate).map(([asOfDate, balance]) => {
    const date = moment(asOfDate);
    return {
      date,
      dateShortest: date.format("MM/DD"),
      dateShort: date.format("ddd, MMM D"),
      dayOfWeekShort: date.format("ddd"),
      dayOfWeek: date.format("dddd").toLowerCase(),
      month: date.format("MMM"),
      ...balance,
    };
  });
};

// transform data to chart data points
export const toChartData = (
  historicalBalances: HistoricalBalance[],
): { [key: string]: ChartDataPoint[] } => {
  const balancesByBalanceType = groupBy(historicalBalances, "balanceType");

  const balancesByBalanceTypeAndDate = {};

  Object.keys(balancesByBalanceType).forEach((balanceType) => {
    const balances = balancesByBalanceType[balanceType];

    balancesByBalanceTypeAndDate[balanceType] = sortBy(
      mapBalancesToChartDataPoint(balances),
      (balance) => balance.date,
    );
  });

  // chart data points per balance type
  return balancesByBalanceTypeAndDate;
};

export const extractBalanceTypeOptions = (balancesByBalanceType: {
  [balanceType: string]: ChartDataPoint[];
}) => {
  const balanceTypes = Object.keys(balancesByBalanceType);

  if (!balanceTypes.length) {
    return defaultBalanceTypeOptions;
  }

  return Object.keys(balancesByBalanceType).map((balanceType) => ({
    label: startCase(balanceType),
    value: balanceType as BalanceTypeEnum,
  }));
};

export const extractDefaultBalanceType = (
  historicalBalances: HistoricalBalance[],
) => {
  const balance = historicalBalances.find(
    (historicalBalance) => Number(historicalBalance.amount) > 0.0,
  );

  return balance
    ? (balance.balanceType as BalanceTypeEnum)
    : BalanceTypeEnum.CurrentAvailable;
};

export const dateKey = (dateRange: DateFilterInput) => {
  const { inTheLast, gte, lte } = dateRange;

  if (inTheLast) {
    if (
      inTheLast.unit === TimeUnitEnum.Months &&
      inTheLast.amount &&
      inTheLast.amount > 3
    ) {
      return "month";
    }
    if (
      inTheLast.unit === TimeUnitEnum.Months &&
      inTheLast.amount &&
      inTheLast.amount >= 1
    ) {
      return "dateShortest";
    }
    if (inTheLast.unit === TimeUnitEnum.Years) {
      return "month";
    }
  }

  if (gte) {
    const end = lte || moment();
    const diff = moment(end).diff(moment(gte), "days");

    if (diff >= 90) {
      return "month";
    }
    if (diff > 30) {
      return "dayShortest";
    }
  }

  return "dateShort";
};

export const chartColors = [
  { category: "#007788", text: colors.white },
  { category: "#89C6C6", text: colors.gray[900] },
  { category: "#6D3C7C", text: colors.white },
  { category: "#7479E6", text: colors.white },
  { category: "#A22C70", text: colors.white },
  { category: "#F97F50", text: colors.gray[900] },
  { category: "#7E9983", text: colors.gray[900] },
  { category: "#F9BC4D", text: colors.gray[900] },
];

export interface CustomLabelProps extends LabelProps {
  fill?: string;
  currency?: string;
}

export function Label({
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

export interface CustomTooltipProps extends TooltipProps {
  groups: string[];
  currency: string;
}

export function CustomTooltip({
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

export function lastUpdatedAt(dateValue: string | null | undefined) {
  if (!dateValue) {
    return "N/A";
  }
  const localTime = new Date(dateValue).toLocaleString();

  return (
    <div>
      <span data-tip={localTime}>{`As of ${moment(dateValue).format(
        "M/D",
      )}`}</span>
    </div>
  );
}
