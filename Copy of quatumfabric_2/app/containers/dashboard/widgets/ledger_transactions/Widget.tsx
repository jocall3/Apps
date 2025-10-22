import moment, { MomentInput } from "moment-timezone";
import React, { useState } from "react";
import { TooltipProps } from "recharts";

import { sumBy } from "lodash";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
  DateRangeFormValues,
  DateRangeSelectField,
  LineChart,
  SelectField,
} from "~/common/ui-components";
import {
  useLedgerTransactionCountByDateViewQuery,
  useLedgersHomeQuery,
} from "~/generated/dashboard/graphqlSchema";

import colors from "~/common/styles/colors";
import ChartTooltip from "~/common/ui-components/ChartTooltip/ChartTooltip";
import { dateSearchMapper } from "~/app/components/search/DateSearch";
import {
  DATE_RANGE_FILTERS,
  DATE_RANGE_FILTERS_OPTIONS,
} from "../../../../utilities/DateRangeUtils";

function Tooltip({ active, payload }: TooltipProps) {
  if (!active || !payload) return null;

  const { date, numTransactionsCreated } = payload[0].payload as {
    date: string;
    numTransactionsCreated: number;
  };

  return (
    <ChartTooltip
      rows={[
        { label: "Count", value: `${numTransactionsCreated}` },
        {
          label: "Date",
          value: moment(date as MomentInput).format("MMM D, YYYY"),
        },
      ]}
    />
  );
}

type FilterType = {
  ledger: string;
  dateRange: DateRangeFormValues;
};

/**
 * A widget to display Ledgers transactions.
 */
export default function LedgerTransactionsWidget() {
  const [filters, setFilters] = useState<FilterType>({
    ledger: "",
    dateRange: DATE_RANGE_FILTERS.PastMonth.dateRange,
  });

  const {
    loading: ledgerLoading,
    data: ledgerData,
    error: ledgerError,
  } = useLedgersHomeQuery({});

  const ledgerDescriptions =
    ledgerLoading || !ledgerData || ledgerError
      ? []
      : ledgerData.ledgers.edges.map(({ node }) => ({
          label: node.name,
          value: node.id,
        }));

  const { loading, data, error } = useLedgerTransactionCountByDateViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      ledgerId: filters.ledger,
      dateRange: dateSearchMapper(filters.dateRange),
    },
  });

  const totalLedgerTransactionCount =
    loading || !data || error
      ? []
      : sumBy(
          data.ledgerTransactionCountByDate,
          (ledgerTransactionCount) =>
            ledgerTransactionCount.numTransactionsCreated,
        );

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Ledger Transactions</CardTitle>
          <CardDescription>
            Total Transactions -{" "}
            <span className="font-medium text-gray-700">
              {totalLedgerTransactionCount}
            </span>
          </CardDescription>
        </CardHeading>
        <div className="flex gap-2">
          <SelectField
            classes="w-48 text-xs font-medium"
            placeholder="All Ledgers"
            selectValue={filters.ledger}
            handleChange={(option: string) =>
              setFilters({ ...filters, ledger: option })
            }
            options={[
              { label: "All Ledgers", value: "" },
              ...ledgerDescriptions,
            ]}
          />
          <DateRangeSelectField
            initialSelected={DATE_RANGE_FILTERS.PastMonth.label}
            onChange={(value) => setFilters({ ...filters, dateRange: value })}
            options={DATE_RANGE_FILTERS_OPTIONS}
            autoWidth
          />
        </div>
      </CardHeader>
      <CardContent>
        <LineChart
          key="lineChartKey"
          cartesianGridProps={{
            horizontal: false,
          }}
          data={data?.ledgerTransactionCountByDate || []}
          dataMapping={[
            { color: colors.blue[500], key: "numTransactionsCreated" },
          ]}
          strokeWidth={2}
          xAxisProps={{
            tickLine: false,
            tickMargin: 8,
            dataKey: "date",
            tickFormatter: (date: string) => moment(date).format("MM/D"),
          }}
          yAxisProps={{
            dataKey: "numTransactionsCreated",
            hide: true,
            tickFormatter: (val: number) => `${val}`,
          }}
          tooltipComponent={<Tooltip />}
        />
      </CardContent>
    </Card>
  );
}
