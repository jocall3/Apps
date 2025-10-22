import React, { useState } from "react";
import moment from "moment-timezone";

import {
  Card,
  CardActions,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  LoadingLine,
  SelectField,
  Stack,
} from "~/common/ui-components";
import { useCashFlowMetricsWidgetQuery } from "~/generated/dashboard/graphqlSchema";
import { cn } from "~/common/utilities/cn";
import { ALL_ACCOUNTS_ID } from "~/app/constants";
import AccountSelect from "~/app/containers/AccountSelect";

function Label({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("font-medium", className)}>{children}</div>;
}

function Row({
  background,
  children,
}: {
  background?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-[1fr_2fr_2fr_2fr] justify-items-end gap-4 text-xs",
        background && "bg-gray-25 p-2",
      )}
    >
      {children}
    </div>
  );
}

function CellValue({ value, loading }: { value: string; loading: boolean }) {
  if (loading) {
    return (
      <div className="w-24">
        <LoadingLine />
      </div>
    );
  }
  return <div>{value}</div>;
}

const periodOptions = [
  { label: "Month-to-Date", value: "month" },
  { label: "Quarter-to-Date", value: "quarter" },
  { label: "Year-to-Date", value: "year" },
];

type Metric = {
  thisPeriod: string;
  lastPeriod: string;
  change: string;
};

type FilterType = {
  period: string;
  account: string;
};

const INITIAL_FILTERS: FilterType = {
  period: "month",
  account: ALL_ACCOUNTS_ID,
};

/**
 * A widget to display cash flow metrics.
 */
export default function CashFlowMetrics() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading } = useCashFlowMetricsWidgetQuery({
    variables: {
      period: filters.period,
      originatingAccount:
        filters.account === ALL_ACCOUNTS_ID ? null : filters.account,
    },
  });

  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  const metrics = data?.keyMetrics?.reduce(
    (acc, metric) => ({
      ...acc,
      [metric.name]: {
        thisPeriod: metric.prettyThisPeriod,
        lastPeriod: metric.prettyLastPeriod,
        change: metric.prettyChange,
      },
    }),
    {},
  ) as {
    charges: Metric;
    payouts: Metric;
    transfers: Metric;
  };

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Cash Flow Metrics</CardTitle>
          <CardDescription>As of: {timeStamp}</CardDescription>
        </CardHeading>
        <CardActions>
          <SelectField
            options={periodOptions}
            handleChange={(key: string, field: { value: string }) => {
              const { value } = field;
              setFilters({ ...filters, period: value });
            }}
            selectValue={filters.period}
            name="reconciled-volume-width-select"
            isSearchable={false}
            classes="w-36 font-medium"
          />
          <AccountSelect
            onAccountSelect={(value) => {
              setFilters({ ...filters, account: value });
            }}
            accountId={filters.account}
            classes="!max-w-[200px] w-full font-medium"
          />
        </CardActions>
      </CardHeader>
      <CardContent>
        <Stack className="mt-2 gap-3">
          <Row>
            <div />
            <Label>This Period</Label>
            <Label>Last Period</Label>
            <Label>Change</Label>
          </Row>
          <Row background>
            <Label className="justify-self-start">Payouts</Label>
            <CellValue loading={loading} value={metrics?.payouts?.thisPeriod} />
            <CellValue loading={loading} value={metrics?.payouts?.lastPeriod} />
            <CellValue loading={loading} value={metrics?.payouts?.change} />
          </Row>
          <Row background>
            <Label className="justify-self-start">Charges</Label>
            <CellValue loading={loading} value={metrics?.charges?.thisPeriod} />
            <CellValue loading={loading} value={metrics?.charges?.lastPeriod} />
            <CellValue loading={loading} value={metrics?.charges?.change} />
          </Row>
          <Row background>
            <Label className="justify-self-start">Transfers</Label>
            <CellValue
              loading={loading}
              value={metrics?.transfers?.thisPeriod}
            />
            <CellValue
              loading={loading}
              value={metrics?.transfers?.lastPeriod}
            />
            <CellValue loading={loading} value={metrics?.transfers?.change} />
          </Row>
        </Stack>
      </CardContent>
    </Card>
  );
}
