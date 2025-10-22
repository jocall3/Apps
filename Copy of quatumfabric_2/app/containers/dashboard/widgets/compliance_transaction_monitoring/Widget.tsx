import React, { useState } from "react";
import ChartView, {
  SearchComponent,
} from "~/common/ui-components/Charts/ChartView";
import {
  LineChart,
  DateRangeFormValues,
  DateRangeSelectField,
} from "~/common/ui-components";
import colors from "~/common/styles/colors";
import {
  useDecisionAnalyticsByDateViewQuery,
  Decision__DecisionTypeEnum,
  TimeUnitEnum,
  TimeFormatEnum,
  DecisionAnalyticsByDate,
} from "~/generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "~/app/components/search/DateSearch";

function MapLineChartValues(element: DecisionAnalyticsByDate) {
  return {
    "Open Cases": element.openCases,
    Approved: element.approved,
    Denied: element.denied,
    date: element.date,
  };
}
const DEFAULT_AMOUNT = "1";

const DATE_SEARCH_FILTER_OPTIONS = [
  {
    value: "pastWeek",
    label: "Past Week",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Weeks, amount: DEFAULT_AMOUNT },
    },
  },
  {
    value: "pastMonth",
    label: "Past Month",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: DEFAULT_AMOUNT },
    },
  },
  {
    value: "pastTwoMonths",
    label: "Past 2 Months",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: 2 },
    },
  },
];

const STATUS_COLORS_LINE_CHART = [
  {
    color: colors.green["400"],
    key: "Approved",
  },
  {
    color: colors.red["400"],
    key: "Denied",
  },
  {
    color: colors.yellow["300"],
    key: "Open Cases",
  },
];

type QueryType = {
  created_at?: DateRangeFormValues;
};

const INITIAL_QUERY: QueryType = {
  created_at: {
    inTheLast: {
      unit: TimeUnitEnum.Months,
      amount: DEFAULT_AMOUNT,
    },
    format: TimeFormatEnum.Duration,
  },
};

type LineChartDataMap = {
  "Open Cases": number;
  Denied: number;
  Approved: number;
};

/**
 * A widget to display Compliance user onboardings.
 */
export default function ComplianceTransactionMonitoringWidget({
  createdAt,
  filters = [],
  titleClassName = "",
  title,
}: {
  createdAt?: DateRangeFormValues;
  filters?: Array<string>;
  titleClassName?: string;
  title?: string;
}) {
  const [query, setQuery] = useState<QueryType>(
    createdAt ? { created_at: createdAt } : INITIAL_QUERY,
  );
  const {
    data: decisionAnalyticsByDateTransactionsData,
    loading: decisionAnalyticsByDateTransactionsLoading,
    error: decisionAnalyticsByDateTransactionsError,
  } = useDecisionAnalyticsByDateViewQuery({
    variables: {
      createdAt: dateSearchMapper(query.created_at),
      decisionType: Decision__DecisionTypeEnum.TransactionMonitoring,
    },
  });

  const decisionAnalyticsByDateTransactions: LineChartDataMap[] =
    decisionAnalyticsByDateTransactionsLoading ||
    !decisionAnalyticsByDateTransactionsData ||
    decisionAnalyticsByDateTransactionsError
      ? []
      : decisionAnalyticsByDateTransactionsData.decisionAnalyticsByDate.map(
          MapLineChartValues,
        );

  const searchComponents: Array<SearchComponent> = [];

  if (filters.includes("dateRange")) {
    searchComponents.push({
      field: "dateRange",
      options: DATE_SEARCH_FILTER_OPTIONS,
      labelClassName: "!font-medium",
      component: DateRangeSelectField,
      selectValue: DATE_SEARCH_FILTER_OPTIONS[0].value,
      isSearchable: false,
      onChange: (newDate: DateRangeFormValues) =>
        setQuery({ ...query, created_at: newDate }),
    });
  }

  return (
    <ChartView
      titleClassName={titleClassName}
      fileNamePrefix="total_transactions_by_volume"
      loaderBarWidthClass="w-8"
      loaderNumberOfBars={5}
      title={title || "Total Transactions by Volume"}
      minHeightClass="250"
      searchComponents={searchComponents}
    >
      <div className="w-11/12">
        <LineChart
          cartesianGridProps={undefined}
          data={decisionAnalyticsByDateTransactions}
          dataMapping={STATUS_COLORS_LINE_CHART}
          height={200}
          includeLegend
          strokeWidth={2}
          unit=""
          width="100%"
          xAxisProps={{
            dataKey: "date",
          }}
        />
      </div>
    </ChartView>
  );
}
