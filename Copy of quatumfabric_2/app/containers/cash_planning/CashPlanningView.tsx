import React, { useState } from "react";
import moment from "moment";
import {
  DATE_RANGE_FILTER_OPTIONS,
  HistoricalBalanceType,
} from "./CashPlanningUtils";
import {
  ExpectedCashFlow,
  TimeFormatEnum,
  TimeUnitEnum,
  useExpectedCashFlowQuery,
  useHistoricalCashFlowWithBalancesQuery,
} from "../../../generated/dashboard/graphqlSchema";
import DateSearch, {
  dateSearchMapper,
} from "../../components/search/DateSearch";
import { DateRangeFormValues, Layout } from "../../../common/ui-components";
import { useDispatchContext } from "../../MessageProvider";
import CashPlanningTable from "./CashPlanningTable";
import CashPlanningChartContainer from "./CashPlanningChartContainer";
import { ACCOUNT_ACTIONS } from "../../../common/constants/analytics";
import trackEvent from "../../../common/utilities/trackEvent";

interface Props {
  internalAccountId: string;
  currency: string;
}

export default function CashPlanningView({
  internalAccountId,
  currency,
}: Props) {
  const { dispatchError } = useDispatchContext();

  const INITIAL_EXPECTED_QUERY: {
    internalAccountId: string;
    dateRange: DateRangeFormValues;
  } = {
    internalAccountId,
    dateRange: DATE_RANGE_FILTER_OPTIONS[0].dateRange,
  };

  const INITIAL_HISTORICAL_QUERY = {
    dateRange: {
      format: TimeFormatEnum.Duration,
      inTheLast: { unit: TimeUnitEnum.Days, amount: "2" },
    },
    currency,
    entityId: internalAccountId,
    entityType: "InternalAccount",
  };

  // TODO: Add historical query state later. Right now, just show last 2 days.
  const [expectedQuery, setExpectedQuery] = useState(INITIAL_EXPECTED_QUERY);

  const {
    data: expectedQueryData,
    refetch: refetchExpected,
    loading: loadingExpected,
  } = useExpectedCashFlowQuery({
    variables: {
      ...INITIAL_EXPECTED_QUERY,
      dateRange: dateSearchMapper(INITIAL_EXPECTED_QUERY.dateRange),
    },
    notifyOnNetworkStatusChange: true,
  });

  const { data: historicalQueryData, loading: loadingHistorical } =
    useHistoricalCashFlowWithBalancesQuery({
      variables: {
        ...INITIAL_HISTORICAL_QUERY,
        dateRange: dateSearchMapper(INITIAL_HISTORICAL_QUERY.dateRange),
      },
      notifyOnNetworkStatusChange: true,
    });

  const { expectedCashFlow } = expectedQueryData || {
    expectedCashFlow: undefined,
  };
  const {
    historicalCashFlow,
    historicalBalances: unformattedHistoricalBalances,
  } = historicalQueryData || { historicalCashFlow: [], historicalBalances: [] };

  const historicalBalances: HistoricalBalanceType[] =
    unformattedHistoricalBalances?.map((obj) => ({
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

  const chartSearchComponents = [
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

  // Parse BigInt values from the payload into numbers.
  const formatByDate =
    expectedCashFlow?.byDate.map((byDate) => {
      const categoryType = [
        byDate.expectedInflows,
        byDate.expectedOutflows,
      ].map((type) => ({
        total: Number(type.total),
        categories: type.categories?.map(({ category, amount }) => ({
          category,
          amount: Number(amount),
        })),
      }));

      return {
        ...byDate,
        netChange: Number(byDate.netChange),
        startingBalance: Number(byDate.startingBalance),
        expectedInflows: categoryType[0],
        expectedOutflows: categoryType[1],
      };
    }) || [];

  return (
    <>
      <CashPlanningChartContainer
        historicalCashFlow={historicalCashFlow}
        historicalBalances={historicalBalances}
        expectedCashFlow={{ ...expectedCashFlow, byDate: formatByDate }}
        searchComponents={chartSearchComponents}
        currency={currency}
        loading={loadingExpected || loadingHistorical}
      />
      <div className="pt-5">
        <Layout
          primaryContent={
            <CashPlanningTable
              singleAccount={
                expectedQueryData?.expectedCashFlow as ExpectedCashFlow
              }
              loading={loadingExpected || loadingHistorical}
            />
          }
        />
      </div>
    </>
  );
}
