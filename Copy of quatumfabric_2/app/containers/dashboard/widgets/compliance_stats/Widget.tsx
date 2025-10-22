import React, { useState } from "react";
import moment from "moment-timezone";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  DateRangeFormValues,
  LoadingLine,
  Stack,
} from "~/common/ui-components";
import { cn } from "~/common/utilities/cn";
import {
  TimeUnitEnum,
  useDecisionAnalyticsViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import { DATE_RANGE_FILTERS } from "~/app/containers/reconciliation/utils";
import DateSearch, {
  dateSearchMapper,
} from "~/app/components/search/DateSearch";

const DATE_SEARCH_FILTER_OPTIONS = [
  {
    value: "pastWeek",
    label: "Past Week",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Weeks, amount: "1" },
    },
  },
  {
    value: "pastMonth",
    label: "Past Month",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: "1" },
    },
  },
  {
    value: "pastTwoMonths",
    label: "Past 2 Months",
    dateRange: {
      inTheLast: { unit: TimeUnitEnum.Months, amount: "2" },
    },
  },
];

function Column({
  className,
  label,
  number,
  loading,
}: {
  className?: string;
  label: string;
  number: string | number | undefined;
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
  createdAt: DateRangeFormValues;
};

const INITIAL_FILTERS: FilterType = {
  createdAt: DATE_RANGE_FILTERS.PastMonth.dateRange,
};

/**
 * A widget to display Compliance stats.
 */
export default function ComplianceStatsWidget() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading } = useDecisionAnalyticsViewQuery({
    variables: {
      createdAt: dateSearchMapper(filters.createdAt),
    },
  });

  const timeStamp = moment().format("MMM D, YYYY, h:mm:ss A");

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Compliance Stats</CardTitle>
          <CardDescription>As of: {timeStamp}</CardDescription>
        </CardHeading>
        <DateSearch
          field="createdAt"
          query={{ createdAt: filters.createdAt }}
          updateQuery={(input: Record<string, DateRangeFormValues>) => {
            setFilters({
              ...filters,
              createdAt: input.createdAt,
            });
          }}
          options={DATE_SEARCH_FILTER_OPTIONS}
          autoWidth
        />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2">
          <Column
            className="py-px pr-4"
            label="Total Decisions"
            number={data?.decisionAnalytics.total}
            loading={loading}
          />
          <Column
            className="border-l border-gray-100 py-px pl-4"
            label="Approval Rate"
            number={`${data?.decisionAnalytics.approvalRate || 0}%`}
            loading={loading}
          />
        </div>
        <div className="mt-5 grid grid-cols-2 border-t border-gray-100 pt-5">
          <Column
            className="py-px pr-4"
            label="Automated Decisions Rate"
            number={`${data?.decisionAnalytics.automatedDecisionsRate || 0}%`}
            loading={loading}
          />
          <Column
            className="border-l border-gray-100 py-px pl-4"
            label="Open Cases"
            number={data?.decisionAnalytics.openCases}
            loading={loading}
          />
        </div>
      </CardContent>
    </Card>
  );
}
