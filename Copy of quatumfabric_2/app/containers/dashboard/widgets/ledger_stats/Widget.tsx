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
  DateRangeSelectField,
} from "~/common/ui-components";
import { useLedgerStatsWidgetQuery } from "~/generated/dashboard/graphqlSchema";
import { cn } from "~/common/utilities/cn";
import { dateSearchMapper } from "~/app/components/search/DateSearch";
import { stringify } from "~/common/utilities/queryString";
import {
  DATE_RANGE_FILTERS,
  DATE_RANGE_FILTERS_OPTIONS,
} from "../../../../utilities/DateRangeUtils";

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
  href: string | null;
  loading: boolean;
}) {
  return (
    <Stack className={cn("gap-2", className)}>
      {href ? (
        <a
          className="text-xxs font-medium uppercase transition-all hover:-translate-y-px hover:text-blue-600"
          href={href}
        >
          {label}
        </a>
      ) : (
        <div className="text-xxs font-medium uppercase text-gray-500">
          {label}
        </div>
      )}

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
  createdAt: DateRangeFormValues;
  ledgerId: string;
};

const INITIAL_FILTERS: FilterType = {
  createdAt: DATE_RANGE_FILTERS.PastMonth.dateRange,
  ledgerId: "",
};

/**
 * A widget to display Ledger stats.
 */
export default function LedgerStatsWidget() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading, error } = useLedgerStatsWidgetQuery({
    variables: {
      createdAt: dateSearchMapper(filters.createdAt),
      ledgerId: filters.ledgerId,
    },
  });

  // TODO(stephane-mt): This should be replaced with an async select field.
  // This will only show a maximum of 25 ledgers.
  // https://linear.app/moderntreasury/issue/DE-1867/use-asyncsearchfilter-for-ledgers-filter-on-ledgers-stats-widget
  const ledgerDescriptions =
    loading || !data || error
      ? []
      : data.ledgers.edges.map(({ node }) => ({
          label: node.name,
          value: node.id,
        }));

  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Ledger Stats</CardTitle>
          <CardDescription>As of: {timeStamp}</CardDescription>
        </CardHeading>
        <CardActions>
          <SelectField
            classes="w-48 text-xs font-medium"
            placeholder="All Ledgers"
            selectValue={filters.ledgerId}
            handleChange={(ledgerId: string) =>
              setFilters({ ...filters, ledgerId })
            }
            options={[
              { label: "All Ledgers", value: "" },
              ...ledgerDescriptions,
            ]}
          />
          <DateRangeSelectField
            initialSelected={DATE_RANGE_FILTERS.PastMonth.label}
            onChange={(value) => setFilters({ ...filters, createdAt: value })}
            options={DATE_RANGE_FILTERS_OPTIONS}
            autoWidth
          />
        </CardActions>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2">
          <Column
            loading={loading}
            className="py-px pr-4"
            number={
              data?.ledgerAccounts.totalCount == null
                ? "N/A"
                : data?.ledgerAccounts.totalCount
            }
            label={`Accounts ${filters.ledgerId ? "→" : ""}`}
            href={
              filters.ledgerId
                ? `/ledgers/${filters.ledgerId}?${stringify({
                    tab: "accounts",
                  })}`
                : null
            }
          />
          <Column
            loading={loading}
            className="border-l border-gray-100 py-px pl-4"
            number={
              data?.ledgerTransactionCount.count == null
                ? "N/A"
                : data?.ledgerTransactionCount.count
            }
            label={`Transactions ${filters.ledgerId ? "→" : ""}`}
            href={
              filters.ledgerId
                ? `/ledgers/${filters.ledgerId}?${stringify({
                    created_at: filters.createdAt as Record<string, unknown>,
                    tab: "transactions",
                  })}`
                : null
            }
          />
        </div>
      </CardContent>
    </Card>
  );
}
