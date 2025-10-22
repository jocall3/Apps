import React, { useEffect, useMemo, useState } from "react";
import { startCase, uniq } from "lodash";
import { v4 } from "uuid";
import { DateRangeFormValues } from "../../../../common/ui-components";
import ChartView from "../../../../common/ui-components/Charts/ChartView";

import {
  AccountGroupsHistoricalBalancesViewQuery,
  AccountGroupHistoricalBalances,
  ConnectionHistoricalBalances,
  ConnectionsHistoricalBalancesViewQuery,
  useAccountGroupsHistoricalBalancesViewQuery,
  useConnectionsHistoricalBalancesViewQuery,
  useAccountGroupSelectOptionsQuery,
  useOverviewMetricsQuery,
  TimeUnitEnum,
  TimeFormatEnum,
} from "../../../../generated/dashboard/graphqlSchema";
import DateSearch, {
  dateSearchMapper,
} from "../../../components/search/DateSearch";
import { ALL_ACCOUNT_GROUPS_ID, ALL_CONNECTIONS_ID } from "../../../constants";
import MultiAccountGroupSearch from "../../../components/search/MultiAccountGroupSearch";
import MultiConnectionSearch from "../../../components/search/MultiConnectionSearch";
import PlaceholderLineChart from "../../../components/PlaceholderLineChart";
import HistoricalBalanceBarChartForGroups from "./HistoricalBalanceBarChartForGroups";
import {
  lastUpdatedAt,
  BalanceTypeEnum,
  ChartDataPoint,
  HistoricalBalance,
  extractBalanceTypeOptions,
  toChartData,
  extractDefaultBalanceType,
} from "./HistoricalBalanceChartForGroupsUtils";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "../../reconciliation/utils";
import {
  GroupTypeEnum,
  GroupTypeOptions,
} from "../../../../common/utilities/groupBy";
import AccountGroupsEmptyState from "../AccountGroupsEmptyState";
import ROMASelectField from "../../../../common/ui-components/Select/ROMASelectField";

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

interface HistoricalBalancesForGroupsQuery {
  dateRange: DateRangeFormValues;
  ids: Array<string>;
  currency: string;
}

function HistoricalBalanceChartForGroups({
  currency,
  dateRange,
  setGlobalDateFilterLabel,
  defaultGroupBy,
  defaultEntityId,
  showGroupByDropdown = true,
  showEntitySelectorDropdown = true,
}: {
  currency: string;
  dateRange?: DateRangeFormValues;
  setGlobalDateFilterLabel?: () => void;
  defaultGroupBy?: GroupTypeEnum;
  defaultEntityId?: string;
  showGroupByDropdown?: boolean;
  showEntitySelectorDropdown?: boolean;
}) {
  const [balanceType, setBalanceType] = useState(
    BalanceTypeEnum.CurrentAvailable,
  );

  const getEntityIds = () => {
    if (defaultEntityId) return [defaultEntityId];
    if (defaultGroupBy === GroupTypeEnum.AccountGroups)
      return [ALL_ACCOUNT_GROUPS_ID];

    return [ALL_CONNECTIONS_ID];
  };

  const [groupBy, setGroupBy] = useState(defaultGroupBy || GroupTypeEnum.Banks);

  const [query, setQuery] = useState<HistoricalBalancesForGroupsQuery>({
    dateRange: dateRange || ACCOUNT_DATE_RANGE_FILTER_OPTIONS[1].dateRange,
    ids: getEntityIds(),
    currency,
  });

  const queryHook =
    groupBy === GroupTypeEnum.AccountGroups
      ? useAccountGroupsHistoricalBalancesViewQuery
      : useConnectionsHistoricalBalancesViewQuery;

  const { data, loading, error, refetch } = queryHook({
    notifyOnNetworkStatusChange: true,
    variables: {
      ...query,
      dateRange: dateSearchMapper(query.dateRange),
    },
  });

  const handleRefetch = async (newQuery: HistoricalBalancesForGroupsQuery) => {
    await refetch({
      ...newQuery,
      dateRange: dateSearchMapper(newQuery.dateRange),
    });
    setQuery(newQuery);
  };

  useEffect(() => {
    void handleRefetch({
      ...query,
      currency,
      ...(dateRange && { dateRange }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, dateRange]);

  const rawData = useMemo(
    () =>
      groupBy === GroupTypeEnum.AccountGroups
        ? ((data as AccountGroupsHistoricalBalancesViewQuery)
            ?.accountGroupsHistoricalBalances as AccountGroupHistoricalBalances[])
        : ((data as ConnectionsHistoricalBalancesViewQuery)
            ?.connectionsHistoricalBalances as ConnectionHistoricalBalances[]),
    [groupBy, data],
  );

  const chartDataByBalanceType = useMemo(
    () =>
      loading || error || !data
        ? {}
        : (toChartData(
            [...(rawData || [])].reverse() as HistoricalBalance[],
          ) as { [balanceType: string]: ChartDataPoint[] }),
    [loading, error, data, rawData],
  );

  useEffect(() => {
    const defaultBalanceType = extractDefaultBalanceType([
      ...(rawData || []),
    ] as HistoricalBalance[]);
    setBalanceType(defaultBalanceType);
  }, [rawData]);

  let searchComponents = [
    {
      options: extractBalanceTypeOptions(chartDataByBalanceType),
      component: ROMASelectField,
      selectValue: balanceType,
      placeholder: "Select Balance Type",
      handleChange: (_, field: { value: string }) => {
        const { value } = field;
        setBalanceType(value as BalanceTypeEnum);
      },
    },

    {
      field: "dateRange",
      query,
      options: ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
      component: DateSearch,
      updateQuery: (input: Record<string, DateRangeFormValues>) => {
        void handleRefetch({ ...query, dateRange: input.dateRange });
      },
      setGlobalDateFilterLabel,
      // so cascading date filter label updates when date range changes
      key: v4(),
      autoWidth: true,
      showStartAndEndDateArrow: false,
    },
    {
      name: "groupBy",
      options: GroupTypeOptions,
      selectValue: groupBy,
      placeholder: "Group By",
      component: ROMASelectField,
      handleChange: (_, field: { value: string }) => {
        const { value } = field;

        if (value === GroupTypeEnum.AccountGroups) {
          setQuery({ ...query, ids: [ALL_ACCOUNT_GROUPS_ID] });
        } else {
          setQuery({ ...query, ids: [ALL_CONNECTIONS_ID] });
        }

        setGroupBy(value as GroupTypeEnum);
      },
    },
    {
      name: "ids",
      query,
      field: "ids",
      component:
        groupBy === GroupTypeEnum.AccountGroups
          ? MultiAccountGroupSearch
          : MultiConnectionSearch,
      currencies: [currency],
      updateQuery: (input: Record<string, unknown>) => {
        void handleRefetch({
          ...query,
          ids: input.ids as Array<string>,
        });
      },
    },
  ];

  // remove groupBy dropdown if groupBy is not allowed
  if (!showGroupByDropdown) {
    searchComponents = searchComponents.filter(
      (component) => component.name !== "groupBy",
    );
  }

  // remove entity selector dropdown if entity selector is not allowed
  if (!showEntitySelectorDropdown) {
    searchComponents = searchComponents.filter(
      (component) => component.name !== "ids",
    );
  }

  const groups =
    loading || error || !data
      ? []
      : uniq(
          rawData.map(
            (
              balance:
                | AccountGroupHistoricalBalances
                | ConnectionHistoricalBalances,
            ) =>
              (balance as AccountGroupHistoricalBalances).accountGroupName ??
              (balance as ConnectionHistoricalBalances).connectionEntity,
          ),
        );

  const chartData =
    chartDataByBalanceType[balanceType] ?? ([] as ChartDataPoint[]);

  const [accountGroupsExist, setAccountGroupsExist] = useState(false);

  const { data: metricsData } = useOverviewMetricsQuery({
    variables: {
      ...query,
      dateRange: dateSearchMapper({
        inTheLast: { unit: TimeUnitEnum.Days, amount: "1" },
        format: TimeFormatEnum.Duration,
      }),
    },
  });

  const asOfDateCaption = lastUpdatedAt(
    metricsData?.cashBalanceTotal.updatedAt,
  );

  const { data: accountGroupsData } = useAccountGroupSelectOptionsQuery({
    notifyOnNetworkStatusChange: true,
  });

  useEffect(() => {
    // The first option is the "All Account Groups" option
    // If there is more than 1 option, then there are account groups
    if (
      accountGroupsData &&
      accountGroupsData?.accountGroupSelectOptions.length > 1
    ) {
      setAccountGroupsExist(true);
    }
  }, [accountGroupsData]);

  return (
    <ChartView
      title="Balances"
      titleClassName="font-medium text-base text-gray-700"
      className="bg-background-default"
      inlineCaption={asOfDateCaption}
      filterWidthClass="w-48"
      loading={loading}
      searchComponents={searchComponents}
      childrenContainerClassName="flex flex-grow items-center justify-center"
      hasChartOptions
    >
      {chartData.length ? (
        <HistoricalBalanceBarChartForGroups
          data={chartData}
          currency={currency}
          groups={groups}
          dateRange={dateSearchMapper(query.dateRange)}
        />
      ) : (
        <EmptyState
          groupBy={groupBy}
          accountGroupsExist={accountGroupsExist}
          balanceType={balanceType}
        />
      )}
    </ChartView>
  );
}

export default HistoricalBalanceChartForGroups;
