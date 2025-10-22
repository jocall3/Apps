import React from "react";
import { ResponsiveContainer } from "recharts";
import { round } from "lodash";
import moment from "moment";
import ReturnRateLineChartTooltip from "~/app/components/ReturnRateLineChartTooltip";
import PlaceholderLineChart from "~/app/components/PlaceholderLineChart";
import { ChartLoader, LineChart } from "~/common/ui-components";
import colors from "~/common/styles/colors";
import { ReturnRatesQuery } from "~/generated/dashboard/graphqlSchema";
import { AchReturnFilters } from "./Filters";
import { ReturnRate } from "./Utils";

export function AchReturnChart({
  data,
  filters,
}: {
  data: ReturnRate[];
  filters: AchReturnFilters;
}) {
  return (
    <LineChart
      key="lineChartForAchReturn"
      data={data}
      dataMapping={[{ key: filters.option.rateKey, color: colors.blue[500] }]}
      xAxisProps={{
        dataKey: "date",
        tickFormatter: (date: string) => moment(date).format("MM/DD"),
        tickLine: false,
        stroke: colors.gray[500],
      }}
      yAxisProps={{
        tickFormatter: (val: number) => `${val} %`,
        axisLine: false,
        tickLine: false,
        width: 40,
      }}
      unit="%"
      referenceLineProps={{
        y: filters.option.threshold,
      }}
      height={250}
      excludeCartesianGrid
      alwaysShowReferenceLine
      referenceLineDash={false}
      tooltipComponent={
        <ReturnRateLineChartTooltip returnRateOption={filters.option} />
      }
    />
  );
}

interface AchReturnChartWrapperProps {
  filters: AchReturnFilters;
  data: ReturnRatesQuery | undefined;
  loading: boolean;
}

export default function AchReturnChartWrapper({
  filters,
  data,
  loading,
}: AchReturnChartWrapperProps) {
  if (loading) {
    return (
      <ResponsiveContainer
        height={250}
        className="flex flex-row items-center justify-center"
      >
        <ChartLoader />
      </ResponsiveContainer>
    );
  }

  const returnRates: ReturnRate[] =
    loading || !data
      ? []
      : data.returnRates.map((node) => ({
          ...node,
          [filters.option.rateKey]: round(
            node[filters.option.rateKey] * 100,
            2,
          ),
        }));

  return returnRates.length ? (
    <AchReturnChart data={returnRates} filters={filters} />
  ) : (
    <PlaceholderLineChart content="There is no data in this date range. If you believe this is an error, please contact support." />
  );
}
