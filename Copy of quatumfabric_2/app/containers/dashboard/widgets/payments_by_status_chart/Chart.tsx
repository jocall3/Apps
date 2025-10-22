import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  TooltipProps,
} from "recharts";
import { useHistory } from "react-router-dom";
import { tooltipFormatter } from "~/app/components/transaction_cash_flow/HistoricalCashFlowBarChart";
import PlaceholderLineChart from "~/app/components/PlaceholderLineChart";
import { PaymentsByStatusQuery } from "~/generated/dashboard/graphqlSchema";
import { ChartLoader, DateRangeFormValues } from "~/common/ui-components";
import {
  CardButton,
  CardButtonContainer,
} from "~/common/ui-components/CardButton/CardButton";
import ChartTooltip from "~/common/ui-components/ChartTooltip/ChartTooltip";
import { formatAmount } from "~/common/utilities/formatAmount";
import { stringify } from "~/common/utilities/queryString";
import { PaymentsByStatusFilter } from "./hooks/useFilters";

enum Direction {
  Debit = "debit",
  Credit = "credit",
  All = "all",
}

const CHART_HEIGHT = 180;

interface MetaData {
  color: string;
  label: string;
}

interface AlertTypeKeys {
  cancelled: MetaData;
  denied: MetaData;
  reversed: MetaData;
  returned: MetaData;
  failed: MetaData;
}
const alertTypes: AlertTypeKeys = {
  denied: { color: "#AA98FF", label: "Denied" },
  cancelled: { color: "#007787", label: "Cancelled" },
  reversed: { color: "#71b79a", label: "Reversed" },
  returned: { color: "#ffbf34", label: "Returned" },
  failed: { color: "#e35263", label: "Failed" },
};

interface Alert {
  direction: string;
  label: string;
  total: number;
  count: number;
  prettyTotal: string;
  prettyCount: string;
  floatTotal: number;
}

function PaymentsByStatusTooltip({
  currency,
  payload,
}: {
  currency: string;
  payload?: TooltipProps["payload"];
}) {
  if (!payload) return null;
  const rows = [] as { label: string; value: string }[];

  const { dataKey, name } = (payload[0] || {}) as {
    dataKey: string;
    name: string;
  };

  if (name) {
    rows.push({ label: "Status", value: name });
  }

  const payloadContent = payload[0]?.payload as {
    [key: string]: string | number;
  };

  if (payload[0]?.payload && dataKey) {
    rows.push({
      label: "Amount",
      value: tooltipFormatter(payloadContent[dataKey], currency),
    });
  }

  return <ChartTooltip rows={rows} />;
}

function PaymentsByStatusBarChart({
  all,
  effectiveDateRange,
  currency,
}: {
  all: Alert[];
  effectiveDateRange: DateRangeFormValues;
  currency: string;
}) {
  const history = useHistory();

  let direction = "";

  const newData: Record<keyof AlertTypeKeys, number> = all.reduce(
    (acc, obj) => {
      if (alertTypes[obj.label]) {
        acc[obj.label] = obj.floatTotal;
        if (
          obj.direction === Direction.Debit ||
          obj.direction === Direction.Credit
        ) {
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
      <ResponsiveContainer width="100%" height={48}>
        <BarChart data={final} layout="vertical">
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip content={<PaymentsByStatusTooltip currency={currency} />} />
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
                onClick={() => {
                  const searchParams: Record<string, unknown> = {
                    effective_date: effectiveDateRange,
                    status: key,
                    currency,
                    ...(direction && { direction }),
                  };

                  history.push({
                    pathname: `/payment_orders`,
                    search: stringify(searchParams),
                  });
                }}
              />
            );
          })}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function LegendforGraph({
  effectiveDateRange,
  all,
  currency,
  entityId,
}: {
  effectiveDateRange: DateRangeFormValues;
  all: Alert[];
  currency: string;
  entityId?: string;
}) {
  const history = useHistory();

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
    <CardButtonContainer className="mt-2">
      {Object.keys(alertTypes).map((key) => (
        <CardButton
          className="cursor-pointer"
          onClick={() => {
            const searchParams: Record<string, unknown> = {
              effective_date: effectiveDateRange,
              status: key,
              currency,
              ...(entityId && {
                originating_account_ids: entityId,
              }),
            };
            history.push({
              pathname: `/payment_orders`,
              search: stringify(searchParams),
            });
          }}
          count={newData[key] as string}
          text={alertTypes[key as keyof AlertTypeKeys].label}
          indicatorColor={alertTypes[key as keyof AlertTypeKeys].color}
        />
      ))}
    </CardButtonContainer>
  );
}

interface PaymentsByStatusChartProps {
  filters: PaymentsByStatusFilter;
  alerts: Alert[];
  inflows: Alert[];
  outflows: Alert[];
  totals: string | null | undefined;
  direction: boolean;
  totalOutflows: string | null | undefined;
  totalInflows: string | null | undefined;
  currency: string;
}

function Label({
  endLabel,
  label,
  amount,
  currency,
}: {
  label: string;
  amount: string | null | undefined;
  currency?: string;
  endLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2 font-medium">
      <span className="text-gray-800">
        {label}: {amount}
      </span>
      <span className="text-gray-500">
        {currency}
        {endLabel && ` ${endLabel}`}
      </span>
    </div>
  );
}

function PaymentsByStatusChart({
  filters,
  alerts,
  inflows,
  outflows,
  totals,
  direction,
  totalOutflows,
  totalInflows,
  currency,
}: PaymentsByStatusChartProps) {
  return (
    <div>
      {direction ? (
        <>
          <Label
            label="Outflows"
            amount={totalOutflows}
            currency={currency}
            endLabel="Total"
          />
          <PaymentsByStatusBarChart
            all={outflows}
            effectiveDateRange={filters.dateRange}
            currency={currency}
          />
          <Label
            label="Inflows"
            amount={totalInflows}
            currency={currency}
            endLabel="Total"
          />
          <PaymentsByStatusBarChart
            all={inflows}
            effectiveDateRange={filters.dateRange}
            currency={currency}
          />
        </>
      ) : (
        <>
          <Label label="Total" amount={totals} currency={currency} />
          <PaymentsByStatusBarChart
            all={alerts.filter((obj) => obj.direction === Direction.All)}
            effectiveDateRange={filters.dateRange}
            currency={currency}
          />
        </>
      )}

      <LegendforGraph
        all={alerts.filter((obj) => obj.direction === Direction.All)}
        effectiveDateRange={filters.dateRange}
        currency={currency}
      />
    </div>
  );
}

interface PaymentsByStatusChartWrapperProps {
  filters: PaymentsByStatusFilter;
  data: PaymentsByStatusQuery | undefined;
  loading: boolean;
  error: boolean;
}

export default function PaymentsByStatusChartWrapper({
  filters,
  data,
  loading,
  error,
}: PaymentsByStatusChartWrapperProps) {
  const [totalInflows, setTotalInFlows] = useState<string | null | undefined>();
  const [totalOutFlows, setTotalOutFlows] = useState<
    string | null | undefined
  >();
  const [totals, setTotals] = useState<string | null | undefined>();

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
          total: Number(alert.total),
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
      if (obj.direction === Direction.Debit) {
        inflows += Number(obj.total);
      }
      if (obj.direction === Direction.Credit) {
        outflows += Number(obj.total);
      }
    });
    if (filters.currency != null) {
      setTotalInFlows(formatAmount(inflows, filters.currency));
      setTotalOutFlows(formatAmount(outflows, filters.currency));
      setTotals(formatAmount(outflows + inflows, filters.currency));
    }
  }, [alerts, filters.currency]);

  const inflows =
    alerts.filter((obj: Alert) => obj.direction === Direction.Debit) ?? [];
  const outflows = alerts.filter(
    (obj: Alert) => obj.direction === Direction.Credit,
  );

  if (loading || error || !data) {
    return (
      <ResponsiveContainer
        height={CHART_HEIGHT}
        className="flex flex-row items-center justify-center"
      >
        <ChartLoader />
      </ResponsiveContainer>
    );
  }

  if (alerts.length === 0) {
    return (
      <ResponsiveContainer
        height={CHART_HEIGHT}
        className="flex flex-row items-center justify-center text-gray-700"
      >
        <PlaceholderLineChart content="There is no data in this date range." />
      </ResponsiveContainer>
    );
  }

  return (
    <PaymentsByStatusChart
      filters={filters}
      alerts={alerts}
      inflows={inflows}
      outflows={outflows}
      totals={totals}
      direction={filters.direction}
      totalOutflows={totalOutFlows}
      totalInflows={totalInflows}
      currency={filters.currency}
    />
  );
}
