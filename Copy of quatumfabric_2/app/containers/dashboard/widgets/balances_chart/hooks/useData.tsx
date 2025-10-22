import { groupBy, sortBy, startCase, uniq } from "lodash";
import moment from "moment";
import { BalancesChartQuery } from "./useFilters";
import {
  HistoricalBalancesByGroups,
  HistoricalBalancesByGroupsViewQuery,
  useHistoricalBalancesByGroupsViewQuery,
} from "../../../../../../generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "../../../../../components/search/DateSearch";
import {
  BalanceByDate,
  BalanceTypeEnum,
  ChartDataPoint,
  HistoricalBalance,
  defaultBalanceTypeOptions,
} from "../Utils";

// map balances to chart data points
const mapBalancesToChartDataPoint = (balances: HistoricalBalance[]) => {
  const balancesByDate: BalanceByDate = balances.reduce((acc, balance) => {
    const groupName = balance.entityName;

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

export const getChartDataByBalanceType = (
  data: HistoricalBalancesByGroupsViewQuery | undefined,
) => {
  const rawData =
    (data as HistoricalBalancesByGroupsViewQuery)?.historicalBalancesByGroups ||
    ([] as HistoricalBalancesByGroups[]);

  const chartDataByBalanceType = toChartData(
    [...(rawData || [])].reverse() as HistoricalBalance[],
  ) as {
    [balanceType: string]: ChartDataPoint[];
  };

  return chartDataByBalanceType;
};

export const getDefaultBalanceType = (
  data: HistoricalBalancesByGroupsViewQuery | undefined,
) => {
  const historicalBalances =
    (data as HistoricalBalancesByGroupsViewQuery)?.historicalBalancesByGroups ||
    ([] as HistoricalBalancesByGroups[] as HistoricalBalance[]);

  const balance = historicalBalances.find(
    (historicalBalance) => Number(historicalBalance.amount) > 0.0,
  );

  return balance
    ? (balance.balanceType as BalanceTypeEnum)
    : BalanceTypeEnum.CurrentAvailable;
};

export const getChartGroups = (
  data: HistoricalBalancesByGroupsViewQuery | undefined,
) => {
  const rawData =
    (data as HistoricalBalancesByGroupsViewQuery)?.historicalBalancesByGroups ||
    ([] as HistoricalBalancesByGroups[]);

  return uniq(
    rawData.map((balance: HistoricalBalancesByGroups) => balance.entityName),
  );
};

export const getChartBalanceTypeOptions = (
  data: HistoricalBalancesByGroupsViewQuery | undefined,
) => {
  const rawData =
    (data as HistoricalBalancesByGroupsViewQuery)?.historicalBalancesByGroups ||
    ([] as HistoricalBalancesByGroups[]);

  const balanceTypes = uniq(
    rawData.map(
      (balance: HistoricalBalancesByGroups) =>
        balance.balanceType as BalanceTypeEnum,
    ),
  );

  const balanceTypeOptions = balanceTypes.map(
    (balanceType: BalanceTypeEnum) => ({
      value: balanceType,
      label: startCase(balanceType),
    }),
  );

  if (!balanceTypeOptions.length) {
    return defaultBalanceTypeOptions;
  }

  return balanceTypeOptions;
};

interface UseBalancesChartDataProps {
  query: BalancesChartQuery;
}

export default function useBalancesChartData({
  query,
}: UseBalancesChartDataProps) {
  const { data, loading, error } = useHistoricalBalancesByGroupsViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      ...query,
      dateRange: dateSearchMapper(query.dateRange),
    },
  });

  return { data, loading, error };
}
