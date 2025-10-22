import React, { useMemo, useState } from "react";
import moment from "moment";
import { uniq } from "lodash";
import { ALL_ACCOUNT_GROUPS_ID, ALL_CONNECTIONS_ID } from "../../constants";
import {
  AccountGroupsHistoricalBalancesViewQuery,
  ConnectionsHistoricalBalancesViewQuery,
  CurrencyEnum,
  GroupedExpectedCashFlow,
  TimeFormatEnum,
  TimeUnitEnum,
  useAccountGroupsHistoricalBalancesViewQuery,
  useConnectionsHistoricalBalancesViewQuery,
  useGroupedExpectedCashFlowQuery,
  useHistoricalCashFlowQuery,
} from "../../../generated/dashboard/graphqlSchema";
import {
  DATE_RANGE_FILTER_OPTIONS,
  GenericJoinedDataType,
  HistoricalBalanceType,
} from "./CashPlanningUtils";
import {
  DateRangeFormValues,
  Layout,
  SelectField,
} from "../../../common/ui-components";
import DateSearch, {
  dateSearchMapper,
} from "../../components/search/DateSearch";
import ButtonTextSearch from "../../components/search/ButtonTextSearch";
import CashPlanningTable from "./CashPlanningTable";
import { useDispatchContext } from "../../MessageProvider";
import CashPlanningChartContainer from "./CashPlanningChartContainer";
import {
  GroupTypeEnum,
  GroupTypeOptions,
} from "../../../common/utilities/groupBy";
import ROMASelectField from "../../../common/ui-components/Select/ROMASelectField";
import {
  ACCOUNT_ACTIONS,
  CASH_PLANNING_ACTIONS,
} from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";
import { BalanceTypeEnum } from "../internal_account_view/InternalAccountBalanceChartUtil";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

interface Props {
  groupIds: string[];
  groupType: string;
}

type HistoricalBalanceGroup =
  | ConnectionsHistoricalBalancesViewQuery["connectionsHistoricalBalances"][0]
  | AccountGroupsHistoricalBalancesViewQuery["accountGroupsHistoricalBalances"][0];

const DEFAULT_CURRENCIES = [CurrencyEnum.Usd];

const HISTORICAL_DATE_RANGE = {
  format: TimeFormatEnum.Duration,
  inTheLast: { unit: TimeUnitEnum.Days, amount: "2" },
};

// Cash Planning Home for groups
export default function CashPlanningHome({
  groupIds = [ALL_CONNECTIONS_ID],
  groupType = "Connection",
}: Props) {
  const [groupBy, setGroupBy] = useState(GroupTypeEnum.Banks);
  const { dispatchError } = useDispatchContext();

  // The expected data query returns results for all currencies.
  const EXPECTED_QUERY: {
    dateRange: DateRangeFormValues;
    accountSearchName: string;
  } & Props = {
    groupIds,
    groupType,
    dateRange: DATE_RANGE_FILTER_OPTIONS[0].dateRange,
    accountSearchName: "",
  };

  const HISTORICAL_CASH_FLOW_QUERY = {
    asOfDate: HISTORICAL_DATE_RANGE,
    currency: DEFAULT_CURRENCIES[0],
  };

  const HISTORICAL_BALANCES_QUERY = {
    dateRange: HISTORICAL_DATE_RANGE,
    currency: DEFAULT_CURRENCIES[0],
    ids:
      groupBy === GroupTypeEnum.AccountGroups
        ? [ALL_ACCOUNT_GROUPS_ID]
        : [ALL_CONNECTIONS_ID],
  };

  const [expectedQuery, setExpectedQuery] = useState(EXPECTED_QUERY);
  const [historicalCashFlowQuery, setHistoricalCashFlowQuery] = useState(
    HISTORICAL_CASH_FLOW_QUERY,
  );
  const [historicalBalancesQuery, setHistoricalBalancesQuery] = useState(
    HISTORICAL_BALANCES_QUERY,
  );

  const {
    data: groupedData,
    loading: loadingExpected,
    refetch: refetchExpected,
  } = useGroupedExpectedCashFlowQuery({
    variables: {
      ...EXPECTED_QUERY,
      dateRange: dateSearchMapper(EXPECTED_QUERY.dateRange),
    },
    notifyOnNetworkStatusChange: true,
  });

  const { data: historicalQueryData, refetch: refetchHistoricalCashFlow } =
    useHistoricalCashFlowQuery({
      variables: {
        ...HISTORICAL_CASH_FLOW_QUERY,
        asOfDate: dateSearchMapper(HISTORICAL_CASH_FLOW_QUERY.asOfDate),
      },
    });

  // We calculate historical balances & cash flow separately for now.
  const useHistoricalBalancesQuery =
    groupBy === GroupTypeEnum.Banks
      ? useConnectionsHistoricalBalancesViewQuery
      : useAccountGroupsHistoricalBalancesViewQuery;

  const {
    data: historicalBalancesQueryData,
    refetch: refetchHistoricalBalances,
  } = useHistoricalBalancesQuery({
    variables: {
      ...HISTORICAL_BALANCES_QUERY,
      dateRange: dateSearchMapper(HISTORICAL_BALANCES_QUERY.dateRange),
    },
  });

  const rawBalancesData = useMemo(
    () =>
      groupBy === GroupTypeEnum.AccountGroups
        ? (
            historicalBalancesQueryData as AccountGroupsHistoricalBalancesViewQuery
          )?.accountGroupsHistoricalBalances
        : (
            historicalBalancesQueryData as ConnectionsHistoricalBalancesViewQuery
          )?.connectionsHistoricalBalances,
    [groupBy, historicalBalancesQueryData],
  );

  const availableCurrencies =
    uniq(groupedData?.groupedExpectedCashFlow.map((group) => group.currency)) ||
    DEFAULT_CURRENCIES;

  const { historicalCashFlow } = historicalQueryData || {
    historicalCashFlow: [],
  };

  const historicalBalances =
    rawBalancesData?.map((obj: HistoricalBalanceGroup) => ({
      ...obj,
      amount: Number(obj.amount),
      // Historical balances have datetime format (at the db level) so we need to convert
      asOfDate: moment(obj.asOfDate).format("YYYY-MM-DD"),
    })) || [];

  const handleRefetch = (
    newQueryFields: Record<string, unknown> & {
      dateRange?: DateRangeFormValues;
    },
  ) => {
    // Update the internal query state
    setExpectedQuery((query) => ({
      ...query,
      ...newQueryFields,
      dateRange: newQueryFields.dateRange ?? query.dateRange,
    }));

    // Make the actual request
    refetchExpected({
      ...expectedQuery,
      ...newQueryFields,
      dateRange: dateSearchMapper(
        newQueryFields.dateRange ?? expectedQuery.dateRange,
      ),
    }).catch(() => {
      dispatchError("An error has occurred");
    });
  };

  // Sum the expected cash flow & balance totals by date.
  const sumExpectedTotalsByDate = () => {
    const byDate: Record<string, GenericJoinedDataType> = {};
    groupedData?.groupedExpectedCashFlow
      .filter((group) => group.currency === historicalCashFlowQuery.currency)
      .forEach((group) => {
        group.byDate.forEach((obj) => {
          const existing = byDate[obj.date];
          const currentEnding: number = Number(obj.endingBalance) || 0;
          const currentNetChange = Number(obj.totalNetChange) || 0;

          byDate[obj.date] = {
            __typename: obj.__typename,
            date: obj.date,
            endingBalance: currentEnding + (existing?.endingBalance || 0),
            expectedInflows: {
              total:
                Number(obj.totalInflow) +
                (existing?.expectedInflows.total || 0),
            },
            expectedOutflows: {
              total:
                Number(obj.totalOutflow) +
                (existing?.expectedOutflows.total || 0),
            },
            netChange: currentNetChange + (existing?.netChange || 0),
          };
        });
      });

    return {
      byDate: Object.values(byDate),
    };
  };

  // Sums the historical balances totals by date.
  const sumHistoricalBalancesByDate = () => {
    const byDate: Record<string, HistoricalBalanceType> = {};
    historicalBalances
      .filter((obj) => obj.balanceType === BalanceTypeEnum.ClosingLedger)
      .forEach((balanceObj) => {
        const existing = byDate[balanceObj.asOfDate];

        byDate[balanceObj.asOfDate] = {
          ...existing,
          amount: (existing?.amount || 0) + Number(balanceObj.amount) * 100,
          asOfDate: balanceObj.asOfDate,
        };
      });

    return Object.values(byDate);
  };

  const chartCurrencyOptions = availableCurrencies.map((currency) => ({
    label: currency.toUpperCase(),
    value: currency.toUpperCase(),
  }));

  const chartSearchComponents = [
    {
      options: chartCurrencyOptions,
      selectValue: historicalCashFlowQuery.currency,
      isSearchable: false,
      component: SelectField,
      placeholder: "N/A",
      handleChange: (value: string) => {
        // Currency change retriggers a historical query fetch.
        // The expected query is not refetched, we filter client side for that for now.
        setHistoricalCashFlowQuery((oldQuery) => ({
          ...oldQuery,
          currency: value as CurrencyEnum,
        }));

        setHistoricalBalancesQuery((oldQuery) => ({
          ...oldQuery,
          currency: value as CurrencyEnum,
        }));

        // TODO(aaron): calculate cash flow & balances together
        refetchHistoricalCashFlow({
          ...historicalCashFlowQuery,
          asOfDate: dateSearchMapper(historicalCashFlowQuery.asOfDate),
          currency: value,
        }).catch(dispatchError);

        refetchHistoricalBalances({
          ...historicalBalancesQuery,
          dateRange: dateSearchMapper(historicalBalancesQuery.dateRange),
          currency: value,
        }).catch(dispatchError);
      },
      containerClasses: "w-20",
    },
    {
      key: "date_range",
      field: "dateRange",
      options: DATE_RANGE_FILTER_OPTIONS,
      component: DateSearch,
      query: { dateRange: expectedQuery.dateRange },
      validateRange: true,
      updateQuery: (input: Record<string, unknown>) => {
        trackEvent(null, ACCOUNT_ACTIONS.CHANGED_WIDGET_DATE_FILTER, {
          widget: "Expected Cash Flow",
        });
        handleRefetch(input);
      },
      autoWidth: true,
    },
  ];

  const tableSearchComponents = [
    {
      key: "search",
      field: "accountSearchName",
      component: ButtonTextSearch,
      showSearchBarAtStart: true,
      query: expectedQuery,
      label: "Search by account name or number",
      updateQuery: ({ accountSearchName }: { accountSearchName: string }) => {
        handleRefetch({
          accountSearchName,
        });
      },
    },
    {
      options: GroupTypeOptions,
      selectValue: groupBy,
      isSearchable: false,
      component: ROMASelectField,
      handleChange: (_, field: { value: string }) => {
        const { value } = field;

        if (value === GroupTypeEnum.AccountGroups) {
          handleRefetch({
            groupIds: [ALL_ACCOUNT_GROUPS_ID],
            groupType: "AccountGroup",
          });
        } else {
          handleRefetch({
            groupIds: [ALL_CONNECTIONS_ID],
            groupType: "Connection",
          });
        }

        trackEvent(null, CASH_PLANNING_ACTIONS.TABLE_CHANGED_GROUP_FILTER);
        setGroupBy(value as GroupTypeEnum);
      },
    },
  ];

  return (
    <PageHeader hideBreadCrumbs title="Cash Planning">
      <CashPlanningChartContainer
        historicalCashFlow={historicalCashFlow}
        historicalBalances={sumHistoricalBalancesByDate()}
        expectedCashFlow={sumExpectedTotalsByDate()}
        searchComponents={chartSearchComponents}
        currency={historicalCashFlowQuery.currency}
        // So when we receive cached data, we don't trigger the loading status.
        loading={loadingExpected && !groupedData}
      />
      <Layout
        primaryContent={
          <CashPlanningTable
            accountGroups={
              groupedData?.groupedExpectedCashFlow as GroupedExpectedCashFlow[]
            }
            loading={loadingExpected && !groupedData}
            searchComponents={tableSearchComponents}
          />
        }
        ratio="3/3"
      />
    </PageHeader>
  );
}
