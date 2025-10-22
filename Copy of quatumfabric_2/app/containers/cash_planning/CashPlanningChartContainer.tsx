import React, { useState } from "react";
import moment from "moment";
import { uniqBy } from "lodash";
import { Tabs } from "../../../common/ui-components";
import {
  GenericJoinedDataType,
  HistoricalBalanceType,
} from "./CashPlanningUtils";
import {
  ExpectedCashFlow,
  HistoricalCashFlow,
} from "../../../generated/dashboard/graphqlSchema";
import ExpectedBalanceAreaChart from "./expected_balance/ExpectedBalanceAreaChart";
import ExpectedCashFlowBarChart from "./expected_cash_flow/ExpectedCashFlowBarChart";

interface Props {
  historicalCashFlow: HistoricalCashFlow[];
  historicalBalances: HistoricalBalanceType[];
  // Both types require a "byDate" field.
  expectedCashFlow:
    | ExpectedCashFlow
    | Record<"byDate", GenericJoinedDataType[]>;
  searchComponents: Array<
    Required<{
      component: React.ElementType;
    }> & {
      className?: string;
    }
  >;
  currency: string;
  loading: boolean;
}

// Tab identifiers
const EXPECTED_BALANCE = "expected_balance";
const EXPECTED_CASH_FLOW = "expected_cash_flow";

function LoadingWrapper({
  loading,
  children,
}: {
  loading: boolean;
  children: JSX.Element;
}) {
  return (
    <div
      className={`${
        loading ? "pointer-events-none select-none opacity-30" : "opacity-100"
      } transition-opacity`}
    >
      {children}
    </div>
  );
}

export default function CashPlanningChartContainer({
  historicalCashFlow,
  historicalBalances,
  expectedCashFlow,
  searchComponents,
  currency,
  loading,
}: Props) {
  const [selectedTab, setSelectedTab] = useState<string>(EXPECTED_CASH_FLOW);

  // Combine historical cash flow & historical balances together
  // We remove the last data point because it's today, which is covered by our
  // expected cash flow / balances.
  const historicalData: GenericJoinedDataType[] = historicalCashFlow
    .slice(0, historicalCashFlow.length - 1)
    .map((obj) => ({
      __typename: obj.__typename,
      date: obj.asOfDate,
      endingBalance:
        Number(
          historicalBalances.find((o) => o.asOfDate === obj.asOfDate)?.amount,
        ) || undefined,
      expectedInflows: {
        total: Number(obj.inflow),
      },
      expectedOutflows: {
        total: Number(obj.outflow),
      },
      netChange: Number(obj.inflow) - Number(obj.outflow),
    }));

  const expectedData = expectedCashFlow.byDate;

  const lastUpdatedAt = React.useMemo(
    () =>
      moment(
        Math.max(
          ...historicalBalances.map(
            (e) => moment(e.asOfDate) as unknown as number,
          ),
        ),
      ).format("M/D"),
    [historicalBalances],
  );

  // Combine historical with expected data
  const joinedData: GenericJoinedDataType[] = uniqBy(
    historicalData.concat(expectedData),
    "date",
  );

  function renderTab() {
    switch (selectedTab) {
      case EXPECTED_CASH_FLOW:
        return (
          <LoadingWrapper loading={loading}>
            <ExpectedCashFlowBarChart data={joinedData} currency={currency} />
          </LoadingWrapper>
        );
      case EXPECTED_BALANCE:
        return (
          <LoadingWrapper loading={loading}>
            <ExpectedBalanceAreaChart data={joinedData} currency={currency} />
          </LoadingWrapper>
        );
      default:
        return null;
    }
  }

  const renderSearchComponents = searchComponents.map(
    ({ component: Component, ...options }) => <Component {...options} />,
  );

  return (
    <div className="rounded border border-gray-100 bg-background-default px-6 py-4">
      <div className="flex flex-row items-center justify-between">
        <span className="flex flex-row items-baseline gap-2">
          <p className="text-base font-medium">Expected Cash Flow </p>
          <p className="text-gray-300">as of {lastUpdatedAt}</p>
        </span>
        <div className="flex flex-row items-center gap-2">
          {renderSearchComponents}
        </div>
      </div>
      <Tabs
        selected={selectedTab}
        onClick={setSelectedTab}
        tabs={{
          [EXPECTED_CASH_FLOW]: "Money In/Out",
          [EXPECTED_BALANCE]: "Cash Balance",
        }}
        showBorder={false}
      />
      <div className="pt-5">{renderTab()}</div>
    </div>
  );
}
