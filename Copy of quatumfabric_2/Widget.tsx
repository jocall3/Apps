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
import { useBalanceStatsWidgetQuery } from "~/generated/dashboard/graphqlSchema";
import { cn } from "~/common/utilities/cn";
import DateSearch, {
  dateSearchMapper,
} from "~/app/components/search/DateSearch";
import {
  ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
  DATE_RANGE_FILTERS,
} from "~/app/containers/reconciliation/utils";
import { ISO_CODES } from "~/app/constants";

function Column({
  className,
  label,
  number,
  loading,
}: {
  className?: string;
  label: string;
  number: string;
  loading: boolean;
}) {
  return (
    <Stack className={cn("gap-2", className)}>
      <div className="text-xxs font-medium uppercase text-gray-500">
        {label}
      </div>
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
 * A widget to display balance stats.
 */
export default function BalanceStatsWidget() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading } = useBalanceStatsWidgetQuery({
    variables: {
      dateRange: dateSearchMapper(filters.dateRange),
      currency: filters.currency,
    },
  });
  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  const balanceData = data?.cashBalanceTotal.currentBalance?.find(
    (balance) => balance.currency === filters.currency,
  );

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Balance Stats</CardTitle>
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
        <div className="grid gap-y-4 mint-sm:grid-cols-2">
          <Column
            loading={loading}
            className="mint-sm:py-px mint-sm:pr-4"
            label="Available Balance"
            number={balanceData?.prettyAvailableAmount || "N/A"}
          />
          <Column
            loading={loading}
            className="border-t border-gray-100 pt-5 mint-sm:border-l mint-sm:border-t-0 mint-sm:py-px mint-sm:pl-4 mint-sm:pt-0"
            label="Prior-day Balance"
            number={balanceData?.prettyLedgerAmount || "N/A"}
          />
        </div>
      </CardContent>
    </Card>
  );
}
