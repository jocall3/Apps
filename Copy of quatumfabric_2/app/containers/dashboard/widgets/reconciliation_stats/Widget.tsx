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
  DateRangeFormValues,
  LoadingLine,
  SelectField,
  Stack,
} from "~/common/ui-components";
import { useReconciliationStatsWidgetQuery } from "~/generated/dashboard/graphqlSchema";
import { cn } from "~/common/utilities/cn";
import DateSearch, {
  dateSearchMapper,
} from "~/app/components/search/DateSearch";
import {
  ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
  DATE_RANGE_FILTERS,
} from "~/app/containers/reconciliation/utils";
import { ISO_CODES } from "~/common/constants";

function Column({
  className,
  label,
  number,
  href,
  loading,
}: {
  className?: string;
  label: string;
  number: number | string;
  loading: boolean;
  href: string;
}) {
  return (
    <Stack className={cn("gap-2", className)}>
      <a href={href} className="text-xxs font-medium uppercase">
        {label} →
      </a>
      {loading ? (
        <div className="w-32">
          <LoadingLine className="my-2" />
        </div>
      ) : (
        <div className="text-lg text-gray-900">{number}</div>
      )}
    </Stack>
  );
}

type FilterType = {
  dateRange: DateRangeFormValues;
  currency: string;
};

const INITIAL_FILTERS: FilterType = {
  dateRange: DATE_RANGE_FILTERS.PastMonth.dateRange,
  currency: "USD",
};

/**
 * A widget to display Ledger stats.
 */
export default function ReconciliationStats() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading } = useReconciliationStatsWidgetQuery({
    variables: {
      dateRange: dateSearchMapper(filters.dateRange),
      currency: filters.currency,
    },
  });

  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Reconciliation Stats</CardTitle>
          <CardDescription>As of: {timeStamp}</CardDescription>
        </CardHeading>
        <CardActions>
          <DateSearch
            field="dateRange"
            query={{ dateRange: filters.dateRange }}
            updateQuery={(input: Record<string, DateRangeFormValues>) => {
              setFilters({
                ...filters,
                dateRange: input.dateRange,
              });
            }}
            options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
            autoWidth
          />
          <SelectField
            classes="!min-w-0 w-20 text-xs font-medium"
            selectValue={filters.currency}
            handleChange={(currency: string) =>
              setFilters({ ...filters, currency })
            }
            options={ISO_CODES.map((c) => ({ value: c, label: c }))}
          />
        </CardActions>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2">
          <Column
            loading={loading}
            className="py-px pr-4"
            label="Transactions Unreconciled"
            href="/reconcile"
            number={
              data?.reconciliationMetric.unreconciledTransactionCount == null
                ? "N/A"
                : data?.reconciliationMetric.unreconciledTransactionCount
            }
          />
          <Column
            loading={loading}
            className="border-l border-gray-100 py-px pl-4"
            label="Total Amount Unreconciled"
            href="/reconcile"
            number={
              data?.reconciliationMetric.prettyUnreconciledVolume || "N/A"
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
