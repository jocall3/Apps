import React, { useState } from "react";
import moment from "moment";
import PieChart from "../../../common/ui-components/Charts/PieChart";
import { Icon, ExpandableCard } from "../../../common/ui-components";
import DateSearch, {
  dateSearchMapper,
} from "../../components/search/DateSearch";
import SearchContainer from "../SearchContainer";
import {
  Decision__DecisionTypeEnum,
  useDecisionAnalyticsViewQuery,
  DecisionAnalytics,
  TimeUnitEnum,
  TimeFormatEnum,
  ComplianceAnalytics,
  useComplianceAnalyticsViewQuery,
} from "../../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../../../common/ui-components/DateRangeSelectField/DateRangeSelectField";
import colors from "../../../common/styles/colors";
import ComplianceTransactionMonitoringWidget from "../dashboard/widgets/compliance_transaction_monitoring/Widget";
import ComplianceUserOnboardingsWidget from "../dashboard/widgets/compliance_user_onboardings/Widget";

type QueryType = {
  created_at?: DateRangeFormValues;
};

type PieChartDataMap = {
  name: string;
  value: number;
};

const CASES_LINK = "/compliance/cases";
const DEFAULT_AMOUNT = "1";

const INITIAL_QUERY: QueryType = {
  created_at: {
    inTheLast: {
      unit: TimeUnitEnum.Months,
      amount: DEFAULT_AMOUNT,
    },
    format: TimeFormatEnum.Duration,
  },
};

const STATUS_COLORS_PIE_CHART = [
  {
    color: colors.cyan["300"],
    key: "Accurate",
  },
  {
    color: colors.cyan["500"],
    key: "False Positive",
  },
  {
    color: colors.cyan["700"],
    key: "False Negative",
  },
];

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

const DEFAULT_SEARCH_COMPONENTS = [
  {
    key: "created_at",
    field: "created_at",
    label: "Time",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
    validateRange: true,
    maxDate: moment().format("YYYY-MM-DD"),
  },
];

function MapPieChartValues(element: ComplianceAnalytics) {
  return [
    {
      name: "Accurate",
      value: element.accurate,
    },
    {
      name: "False Positive",
      value: element.falsePositive,
    },
    {
      name: "False Negative",
      value: element.falseNegative,
    },
  ];
}

function ComplianceAnalyticsView() {
  const [query, setQuery] = useState<QueryType>(INITIAL_QUERY);

  const {
    data: decisionAnalyticsData,
    loading: decisionAnalyticsLoading,
    error: decisionAnalyticsError,
  } = useDecisionAnalyticsViewQuery({
    variables: {
      createdAt: dateSearchMapper(query.created_at),
    },
  });

  const {
    data: complianceAnalyticsTransactionsData,
    loading: complianceAnalyticsTransactionsLoading,
    error: complianceAnalyticsTransactionsError,
  } = useComplianceAnalyticsViewQuery({
    variables: {
      createdAt: dateSearchMapper(query.created_at),
      decisionType: Decision__DecisionTypeEnum.TransactionMonitoring,
    },
  });

  const {
    data: complianceAnalyticsUsersData,
    loading: complianceAnalyticsUsersLoading,
    error: complianceAnalyticsUsersError,
  } = useComplianceAnalyticsViewQuery({
    variables: {
      createdAt: dateSearchMapper(query.created_at),
      decisionType: Decision__DecisionTypeEnum.UserOnboarding,
    },
  });

  const decisionAnalytics: DecisionAnalytics =
    decisionAnalyticsLoading || !decisionAnalyticsData || decisionAnalyticsError
      ? ({} as DecisionAnalytics)
      : decisionAnalyticsData.decisionAnalytics;

  const complianceAnalyticsUsers: PieChartDataMap[] =
    complianceAnalyticsUsersLoading ||
    !complianceAnalyticsUsersData ||
    complianceAnalyticsUsersError
      ? []
      : MapPieChartValues(complianceAnalyticsUsersData.complianceAnalytics);

  const complianceAnalyticsTransactions: PieChartDataMap[] =
    complianceAnalyticsTransactionsLoading ||
    !complianceAnalyticsTransactionsData ||
    complianceAnalyticsTransactionsError
      ? []
      : MapPieChartValues(
          complianceAnalyticsTransactionsData.complianceAnalytics,
        );

  function complianceAnalyticsDataIsEmpty(data: ComplianceAnalytics) {
    return (
      data?.accurate === 0 &&
      data?.falseNegative === 0 &&
      data?.falsePositive === 0
    );
  }
  return (
    <>
      <SearchContainer
        defaultSearchComponents={DEFAULT_SEARCH_COMPONENTS}
        query={query}
        updateQuery={(filterUpdate: QueryType) => {
          setQuery({ ...query, ...filterUpdate });
        }}
      />
      <div className="grid grid-flow-row gap-6">
        {decisionAnalytics && (
          <ExpandableCard heading="">
            <div className="grid w-full grid-cols-4 gap-x-6 gap-y-3 text-left">
              <div className="text-sm text-gray-500">Total Decisions</div>
              <div className="text-sm text-gray-500">Approval Rate</div>
              <div className="text-sm text-gray-500">Automated Decisions</div>
              <div className="text-sm text-gray-500">Open Cases</div>

              <div className="text-xl">
                {decisionAnalytics && decisionAnalytics.total}
              </div>
              <div className="text-xl">
                {decisionAnalytics && decisionAnalytics.approvalRate} %
              </div>
              <div className="text-xl">
                {decisionAnalytics && decisionAnalytics.automatedDecisionsRate}{" "}
                %
              </div>
              <div className="text-xl">
                {decisionAnalytics && decisionAnalytics.openCases} <br />
                <div className="mt-2 text-sm">
                  <a
                    href={CASES_LINK}
                    className="text-blue-500"
                    rel="noreferrer"
                  >
                    Review Open Cases{" "}
                    <Icon
                      iconName="arrow_forward"
                      size="s"
                      color="currentColor"
                      alignment="baseline"
                      className="font-medium text-blue-500"
                    />
                  </a>
                </div>
              </div>
            </div>
          </ExpandableCard>
        )}
        <div className="grid grid-flow-row gap-4">
          <p className="text-base font-medium">User Onboarding</p>
          <div className="grid gap-4 mint-xl:grid-cols-2">
            <ComplianceUserOnboardingsWidget titleClassName="text-gray-500 text-sm" />
            <ExpandableCard heading="" className="relative h-full px-6 py-2">
              {!complianceAnalyticsUsersData ||
              complianceAnalyticsDataIsEmpty(
                complianceAnalyticsUsersData.complianceAnalytics,
              ) ? (
                <div className="h-screenr flex items-center justify-center">
                  No data available
                </div>
              ) : (
                <div className="grid grid-cols-2">
                  <div>
                    <h1 className="text-sm text-gray-500">Decision Accuracy</h1>
                    <div className="text-xl">
                      {complianceAnalyticsUsersData &&
                        complianceAnalyticsUsersData.complianceAnalytics &&
                        complianceAnalyticsUsersData.complianceAnalytics
                          .decisionAccuracy}{" "}
                      %
                    </div>
                    <div className="grid grid-cols-2 pt-10">
                      <div>Accurate</div>
                      <div>
                        {complianceAnalyticsUsersData &&
                          complianceAnalyticsUsersData.complianceAnalytics
                            .accurate}
                      </div>
                      <div>False Positive</div>
                      <div>
                        {complianceAnalyticsUsersData &&
                          complianceAnalyticsUsersData.complianceAnalytics
                            .falsePositive}
                      </div>
                      <div>False Negative</div>
                      <div>
                        {complianceAnalyticsUsersData &&
                          complianceAnalyticsUsersData.complianceAnalytics
                            .falseNegative}
                      </div>
                    </div>
                  </div>
                  <div className="relative w-full text-center">
                    <PieChart
                      data={complianceAnalyticsUsers}
                      nameKey="name"
                      dataKey="value"
                      dataMapping={STATUS_COLORS_PIE_CHART}
                      innerRadius={50}
                      outerRadius={80}
                    />
                  </div>
                </div>
              )}
            </ExpandableCard>
          </div>
        </div>
        <div className="grid grid-flow-row gap-4">
          <div className="text-base font-medium">Transaction Monitoring</div>
          <div className="grid gap-4 mint-xl:grid-cols-2">
            <ComplianceTransactionMonitoringWidget titleClassName="text-gray-500 text-sm" />
            <ExpandableCard heading="" className="relative h-full px-6 py-2">
              {!complianceAnalyticsTransactionsData ||
              complianceAnalyticsDataIsEmpty(
                complianceAnalyticsTransactionsData.complianceAnalytics,
              ) ? (
                <div className="h-screenr flex items-center justify-center">
                  No data available
                </div>
              ) : (
                <div className="grid grid-cols-2">
                  <div>
                    <h1 className="text-sm text-gray-500">Decision Accuracy</h1>
                    <div className="text-xl">
                      {complianceAnalyticsTransactionsData &&
                        complianceAnalyticsTransactionsData.complianceAnalytics &&
                        complianceAnalyticsTransactionsData.complianceAnalytics
                          .decisionAccuracy}{" "}
                      %
                    </div>
                    <div className="grid grid-cols-2 pt-10">
                      <div>Accurate</div>
                      <div>
                        {complianceAnalyticsTransactionsData &&
                          complianceAnalyticsTransactionsData
                            .complianceAnalytics.accurate}
                      </div>
                      <div>False Positive</div>
                      <div>
                        {complianceAnalyticsTransactionsData &&
                          complianceAnalyticsTransactionsData
                            .complianceAnalytics.falsePositive}
                      </div>
                      <div>False Negative</div>
                      <div>
                        {complianceAnalyticsTransactionsData &&
                          complianceAnalyticsTransactionsData
                            .complianceAnalytics.falseNegative}
                      </div>
                    </div>
                  </div>
                  <div className="relative w-full text-center">
                    <PieChart
                      data={complianceAnalyticsTransactions}
                      nameKey="name"
                      dataKey="value"
                      dataMapping={STATUS_COLORS_PIE_CHART}
                      innerRadius={50}
                      outerRadius={80}
                    />
                  </div>
                </div>
              )}
            </ExpandableCard>
          </div>
        </div>
      </div>
    </>
  );
}

export default ComplianceAnalyticsView;
