import React from "react";
import {
  Card,
  CardActions,
  CardContent,
  CardDescription,
  CardHeader,
  CardHeading,
  CardTitle,
} from "~/common/ui-components/Card/Card";
import { DateRangeFormValues } from "~/common/ui-components";
import useBalancesChartData from "./hooks/useData";
import useBalancesChartFilters from "./hooks/useFilters";
import BalancesChartWrapper, { AsOfDateCaption } from "./Chart";
import Filters from "./Filters";

interface BalancesChartWidgetProps {
  dateRange?: DateRangeFormValues;
}

export default function BalancesChartWidget({
  dateRange,
}: BalancesChartWidgetProps) {
  const { query, filters, setFilters } = useBalancesChartFilters({
    dateRange,
  });

  const { data, loading } = useBalancesChartData({
    query,
  });

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Balances</CardTitle>
          <CardDescription>
            <AsOfDateCaption filters={filters} data={data} loading={loading} />
          </CardDescription>
        </CardHeading>
        <CardActions>
          <Filters filters={filters} setFilters={setFilters} data={data} />
        </CardActions>
      </CardHeader>
      <CardContent>
        <BalancesChartWrapper filters={filters} data={data} loading={loading} />
      </CardContent>
    </Card>
  );
}
