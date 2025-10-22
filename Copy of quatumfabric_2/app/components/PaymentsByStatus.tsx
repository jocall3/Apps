import React, { useState, useEffect, useMemo } from "react";
import {
  Bar,
  BarChart,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import { v4 } from "uuid";
import ChartView from "../../common/ui-components/Charts/ChartView";
import DateSearch, { dateSearchMapper } from "./search/DateSearch";
import { Clickable, DateRangeFormValues } from "../../common/ui-components";
import { useToggle } from "../../common/utilities/useToggle";
import { tooltipFormatter } from "./transaction_cash_flow/HistoricalCashFlowBarChart";
import CheckboxWithLabel from "./CheckBoxWithLabel";
import { stringify } from "../../common/utilities/queryString";
import PlaceholderLineChart from "./PlaceholderLineChart";
import { formatAmount } from "../../common/utilities/formatAmount";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "../containers/reconciliation/utils";
import { usePaymentsByStatusQuery } from "../../generated/dashboard/graphqlSchema";
import { ACCOUNT_ACTIONS } from "../../common/constants/analytics";
import trackEvent from "../../common/utilities/trackEvent";

function redirectToPaymentOrders(
  query: PaymentsByStatusQueryFilter,
  status: string,
  currency: string,
  originatingAccountId?: string,
  direction?: string,
) {
  window.open(
    `/payment_orders?${stringify({
      effective_date: query.effectiveDate,
      status,
      currency,
      ...(originatingAccountId && {
        originating_account_ids: originatingAccountId,
      }),
      ...(direction && { direction }),
    })}`,
    "_blank",
  );
}

interface MetaData {
  color: string;
  label: string;
}

interface AlertTypeKeys {
  needs_approval: MetaData;
  reversed: MetaData;
  returned: MetaData;
  failed: MetaData;
}
const alertTypes: AlertTypeKeys = {
  needs_approval: { color: "#007787", label: "Needs Approval" },
  reversed: { color: "#71b79a", label: "Reversed" },
  returned: { color: "#ffbf34", label: "Returned" },
  failed: { color: "#e35263", label: "Failed" },
};

function PaymentsByStatusBarChart({
  all,
  query,
  currency,
  entityId,
}: {
  all: Alert[];
  query: PaymentsByStatusQueryFilter;
  currency: string;
  entityId?: string;
}) {
  let direction = "";

  const newData: Record<keyof AlertTypeKeys, number> = all.reduce(
    (acc, obj) => {
      if (alertTypes[obj.label]) {
        acc[obj.label] = obj.floatTotal;
        if (obj.direction === "debit" || obj.direction === "credit") {
          // only care about debit or credit, ignore all other directions
          direction = obj.direction;
        }
      }
      return acc;
    },
    {} as Record<keyof AlertTypeKeys, number>,
  );

  // delete all the keys that have 0 value
  Object.keys(newData).forEach((key) => {
    if (newData[key as keyof AlertTypeKeys] === 0) {
      delete newData[key as keyof AlertTypeKeys];
    }
  });

  const final = [newData];
  return (
    <div className="-ml-2">
      <ResponsiveContainer width="100%" height={65}>
        <BarChart
          width={600}
          height={40}
          data={final}
          layout="vertical"
          style={{
            stroke: "#fff",
            strokeWidth: 5,
            padding: "0 0",
          }}
        >
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip
            formatter={(value) => tooltipFormatter(value, currency)}
            cursor={{ fill: "transparent" }}
          />
          {Object.keys(newData).map((key, index) => {
            const borderRad = 4;
            let radius = [0, 0, 0, 0];
            if (index === 0) radius = [borderRad, 0, 0, borderRad];
            if (index === Object.keys(newData).length - 1)
              radius = [0, borderRad, borderRad, 0];
            if (Object.keys(newData).length === 1)
              radius = [borderRad, borderRad, borderRad, borderRad];

            return (
              <Bar
                className="cursor-pointer active:cursor-wait"
                key={key}
                dataKey={key}
                name={alertTypes[key as keyof AlertTypeKeys].label}
                fill={alertTypes[key as keyof AlertTypeKeys].color}
                stackId="a"
                radius={radius}
                isAnimationActive={false}
                onClick={() =>
                  redirectToPaymentOrders(
                    query,
                    key,
                    currency,
                    entityId,
                    direction,
                  )
                }
              />
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
function LegendforGraph({
  all,
  query,
  currency,
  entityId,
}: {
  all: Alert[];
  query: PaymentsByStatusQueryFilter;
  currency: string;
  entityId?: string;
}) {
  const newData: Record<keyof AlertTypeKeys, string> = all.reduce(
    (acc, obj) => {
      if (alertTypes[obj.label]) {
        acc[obj.label] = obj.prettyCount;
      }
      return acc;
    },
    {} as Record<keyof AlertTypeKeys, string>,
  );

  return (
    <div className="-mx-2 -my-2 flex flex-wrap">
      {Object.keys(alertTypes).map((key) => (
        <div className="w-full mint-lg:w-6/12">
          <Clickable
            onClick={() =>
              redirectToPaymentOrders(query, key, currency, entityId)
            }
          >
            <div
              key={key}
              className="m-2 rounded-sm py-1"
              style={{
                backgroundColor: "#FAFAF9",
              }}
            >
              <div className="m-3">
                <div className="flex justify-between gap-3">
                  <div className="flex flex-row items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          alertTypes[key as keyof AlertTypeKeys].color,
                      }}
                    />
                    <div>{alertTypes[key as keyof AlertTypeKeys].label}</div>
                  </div>
                  <div>{newData[key]} payments</div>
                </div>
              </div>
            </div>
          </Clickable>
        </div>
      ))}
    </div>
  );
}

type Alert = {
  direction: string;
  label: string;
  total: number;
  count: number;
  prettyTotal: string;
  prettyCount: string;
  floatTotal: number;
};
interface PaymentsByStatusQueryFilter {
  currency: string;
  entityId?: string;
  entityType?: string;
  effectiveDate: DateRangeFormValues;
}
function PaymentsByStatus({
  entityId,
  entityType,
  currency = "USD",
  dateRange,
  setGlobalDateFilterLabel,
}: {
  entityId?: string;
  entityType?: string;
  currency: string;
  dateRange?: DateRangeFormValues;
  setGlobalDateFilterLabel?: () => void;
}) {
  const [totalInflows, setTotalInFlows] = useState<string | null | undefined>();
  const [totalOutFlows, setTotalOutFlows] = useState<
    string | null | undefined
  >();
  const [totals, setTotals] = useState<string | null | undefined>();
  const [direction, toggle] = useToggle(true);
  const [query, setQuery] = useState<PaymentsByStatusQueryFilter>({
    effectiveDate: dateRange || ACCOUNT_DATE_RANGE_FILTER_OPTIONS[1].dateRange,
    entityId,
    entityType,
    currency,
  });

  const { data, loading, error, refetch } = usePaymentsByStatusQuery({
    variables: {
      ...query,
      effectiveDate: dateSearchMapper(query.effectiveDate),
    },
    notifyOnNetworkStatusChange: true,
  });
  const handleRefetch = async (newQuery: PaymentsByStatusQueryFilter) => {
    setQuery({ ...newQuery, currency, effectiveDate: newQuery.effectiveDate });

    await refetch({
      ...newQuery,
      effectiveDate: dateSearchMapper(newQuery.effectiveDate),
      currency,
    });
  };

  const alerts: Alert[] = useMemo(() => {
    if (loading || !data || error) {
      return [];
    }
    if (!data || !data.paymentsByStatus) {
      return [];
    }

    return data.paymentsByStatus.map(
      (alert) =>
        ({
          direction: alert.direction,
          label: alert.status,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          total: alert.total,
          floatTotal: alert.floatTotal,
          count: alert.count,
          prettyTotal: alert.prettyTotal,
          prettyCount: alert.count?.toLocaleString(undefined, {
            style: "decimal",
          }),
        }) as Alert,
    );
  }, [loading, data, error]);

  useEffect(() => {
    let inflows = 0;
    let outflows = 0;

    alerts.forEach((obj) => {
      if (obj.direction === "debit") {
        inflows += Number(obj.total);
      }
      if (obj.direction === "credit") {
        outflows += Number(obj.total);
      }
    });
    if (currency != null) {
      setTotalInFlows(formatAmount(inflows, currency));
      setTotalOutFlows(formatAmount(outflows, currency));
      setTotals(formatAmount(outflows + inflows, currency));
    }
  }, [alerts, currency]);

  useEffect(() => {
    void handleRefetch({
      ...query,
      currency,
      ...(dateRange && { effectiveDate: dateRange }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currency, dateRange]);

  const searchComponents = [
    {
      field: "effectiveDate",
      // so cascading date filter label updates when date range changes
      key: v4(),
      query,
      options: ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
      component: DateSearch,
      isSearchable: false,
      updateQuery: (input: Record<string, DateRangeFormValues>) => {
        trackEvent(null, ACCOUNT_ACTIONS.CHANGED_WIDGET_DATE_FILTER, {
          widget: "Payment Exceptions",
        });
        void handleRefetch({
          ...query,
          effectiveDate: input.effectiveDate,
          currency,
        });
      },
      setGlobalDateFilterLabel,
      autoWidth: true,
      showStartAndEndDateArrow: false,
    },
    {
      field: "direction",
      component: CheckboxWithLabel,
      label: "By Direction",
      value: direction,
      onToggle: toggle,
    },
  ];

  const inflows =
    alerts.filter((obj: Alert) => obj.direction === "debit") ?? [];
  const outflows = alerts.filter((obj: Alert) => obj.direction === "credit");

  return (
    <ChartView
      title="Payment Exceptions"
      searchComponents={searchComponents}
      className="bg-background-default"
      loading={loading}
      hasChartOptions
    >
      {alerts && alerts.length > 0 ? (
        <div>
          {direction ? (
            <>
              <div className="font-medium">
                Outflows: {totalOutFlows}{" "}
                <span className="text-gray-500">{currency} Total</span>
              </div>
              <PaymentsByStatusBarChart
                all={outflows}
                query={query}
                currency={currency}
                entityId={entityId}
              />
              <div className="font-medium">
                Inflows: {totalInflows}{" "}
                <span className="text-gray-500">{currency} Total</span>
              </div>
              <PaymentsByStatusBarChart
                all={inflows}
                query={query}
                currency={currency}
                entityId={entityId}
              />
            </>
          ) : (
            <>
              <div className="font-medium">
                Total: {totals}{" "}
                <span className="text-gray-500">{currency}</span>
              </div>
              <PaymentsByStatusBarChart
                all={alerts.filter((obj) => obj.direction === "all")}
                query={query}
                currency={currency}
              />
            </>
          )}

          <LegendforGraph
            all={alerts.filter((obj) => obj.direction === "all")}
            query={query}
            currency={currency}
            entityId={entityId}
          />
        </div>
      ) : (
        <div className="flex flex-grow items-center justify-center">
          <PlaceholderLineChart content="There is no data in this date range. If you believe this is an error, please contact support." />
        </div>
      )}
    </ChartView>
  );
}

export default PaymentsByStatus;
