import React from "react";
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
} from "~/common/ui-components/Card/Card";
import { DateRangeFormValues } from "~/common/ui-components";
import useHistoricalCashFlowData from "./hooks/useData";
import useHistoricalCashFlowFilters from "./hooks/useFilters";
import HistoricalCashFlowChartWrapper from "./Chart";
import Filters from "./Filters";

interface CashFlowWidgetProps {
  dateRange: DateRangeFormValues;
}

export default function CashFlowWidget({ dateRange }: CashFlowWidgetProps) {
  const { query, filters, setFilters } = useHistoricalCashFlowFilters({
    dateRange,
    currency: "USD",
  });

  const { data, loading } = useHistoricalCashFlowData({ query });

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Cash Flow</CardTitle>
        </CardHeading>
        <CardActions>
          <Filters filters={filters} setFilters={setFilters} />
        </CardActions>
      </CardHeader>
      <CardContent>
        <HistoricalCashFlowChartWrapper
          filters={filters}
          data={data}
          loading={loading}
        />
      </CardContent>
    </Card>
  );
}
