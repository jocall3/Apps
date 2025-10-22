import React, { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import DateSearch, {
  dateSearchMapper,
} from "~/app/components/search/DateSearch";

import {
  ACCOUNT_DATE_RANGE_FILTER_OPTIONS,
  DATE_RANGE_FILTERS,
} from "~/app/containers/reconciliation/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  Clickable,
  DateRangeFormValues,
  LoadingLine,
  Stack,
} from "~/common/ui-components";
import { cn } from "~/common/utilities/cn";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import { stringify } from "~/common/utilities/queryString";
import { useComplianceDecisionsWidgetQuery } from "~/generated/dashboard/graphqlSchema";

/**
 * Calculates 4 percentage widths (out of 100) based on input values.
 */
function calculateBarWidths(values: [number, number, number, number]) {
  // if the input array doesn't have exactly 4 numbers, throw an error
  if (values.length !== 4) {
    throw new Error("Input array must contain exactly 4 numbers.");
  }

  // calculate the total of all values
  const total = values.reduce((acc, val) => acc + val, 0);

  // if total is 0, return 25% for each bar
  if (total === 0) {
    return [25, 25, 25, 25];
  }

  // calculate the percentage width of each bar
  const barWidths = values.map((val) => Math.floor((val / total) * 100));

  // if the sum of all bar widths is less than 100, add the difference to the first bar
  const sum = barWidths.reduce((acc, val) => acc + val, 0);
  barWidths[0] += 100 - sum;

  return barWidths;
}

function Bar({
  className,
  style,
  href,
}: {
  className?: string;
  style?: React.CSSProperties;
  href: string;
}) {
  return (
    <Clickable onClick={(e) => handleLinkClick(href, e)}>
      <div
        className={cn("h-6 first:rounded-l last:rounded-r", className)}
        style={style}
      />
    </Clickable>
  );
}

function LegendItem({
  className,
  color,
  label,
  href,
}: {
  className?: string;
  color?: string;
  label: string;
  href: string;
}) {
  return (
    <Clickable onClick={(e) => handleLinkClick(href, e)}>
      <div className={cn("flex items-center gap-2", className)}>
        <div className={cn("h-3 w-3 rounded-sm", color)} />
        <div className="text-xs font-medium text-gray-700">{label}</div>
      </div>
    </Clickable>
  );
}

type FilterType = {
  createdAt: DateRangeFormValues;
};

const INITIAL_FILTERS = {
  createdAt: DATE_RANGE_FILTERS.PastMonth.dateRange,
};

/**
 * A widget to display Compliance decisions.
 */
export default function ComplianceDecisionsWidget() {
  const [filters, setFilters] = useState<FilterType>(INITIAL_FILTERS);

  const { data, loading } = useComplianceDecisionsWidgetQuery({
    variables: {
      createdAt: dateSearchMapper(filters.createdAt),
    },
  });

  const approvedCount = data?.approved.totalCount || 0;
  const needsApprovalCount = data?.needsApproval.totalCount || 0;
  const pendingCount = data?.pending.totalCount || 0;
  const deniedCount = data?.denied.totalCount || 0;

  const barWidths = calculateBarWidths([
    approvedCount,
    needsApprovalCount,
    pendingCount,
    deniedCount,
  ]);

  const barLinks = [
    "/compliance/decisions?status=approved",
    "/compliance/decisions?status=needs_approval",
    "/compliance/decisions?status=pending",
    "/compliance/decisions?status=denied",
  ];

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Compliance Decisions</CardTitle>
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
          options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
          autoWidth
        />
      </CardHeader>
      <CardContent>
        <Stack className="gap-6">
          {loading ? (
            <>
              <LoadingLine className="mt-2 h-6" />
              <LoadingLine className="max-w-xs" />
            </>
          ) : (
            <>
              <div className="mt-2 flex items-center gap-0.5">
                {barWidths &&
                  barWidths?.map((width, index) => {
                    if (width === 0) {
                      return null;
                    }
                    return (
                      <Bar
                        key={uuidv4()}
                        className={cn(
                          index === 0 && "bg-categorical-1",
                          index === 1 && "bg-categorical-2",
                          index === 2 && "bg-categorical-3",
                          index === 3 && "bg-categorical-4",
                        )}
                        style={{ width: `${width}%` }}
                        href={barLinks[index]}
                      />
                    );
                  })}
              </div>
              <div className="grid grid-flow-col justify-start gap-4">
                <LegendItem
                  color="bg-categorical-1"
                  label={`Approved (${approvedCount})`}
                  href={`/compliance/decisions?${stringify({
                    created_at: filters.createdAt as Record<string, unknown>,
                    status: "approved",
                  })}`}
                />
                <LegendItem
                  color="bg-categorical-2"
                  label={`Needs Approval (${needsApprovalCount})`}
                  href={`/compliance/decisions?${stringify({
                    created_at: filters.createdAt as Record<string, unknown>,
                    status: "needs_approval",
                  })}`}
                />
                <LegendItem
                  color="bg-categorical-3"
                  label={`Pending (${pendingCount})`}
                  href={`/compliance/decisions?${stringify({
                    created_at: filters.createdAt as Record<string, unknown>,
                    status: "pending",
                  })}`}
                />
                <LegendItem
                  color="bg-categorical-4"
                  label={`Denied (${deniedCount})`}
                  href={`/compliance/decisions?${stringify({
                    created_at: filters.createdAt as Record<string, unknown>,
                    status: "denied",
                  })}`}
                />
              </div>
            </>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
