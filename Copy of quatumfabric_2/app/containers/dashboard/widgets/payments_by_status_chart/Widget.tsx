import React from "react";
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  DateRangeFormValues,
} from "~/common/ui-components";
import usePaymentsByStatusData from "./hooks/useData";
import usePaymentsByStatusFilters from "./hooks/useFilters";
import PaymentsByStatusChartWrapper from "./Chart";
import Filters from "./Filters";

interface PaymentsByStatusWidgetProps {
  dateRange: DateRangeFormValues;
}

export default function PaymentsByStatusWidget({
  dateRange,
}: PaymentsByStatusWidgetProps) {
  const { query, filters, setFilters } = usePaymentsByStatusFilters({
    currency: "USD",
    dateRange,
  });

  const { data, loading, error } = usePaymentsByStatusData({ query });

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Payment Exceptions</CardTitle>
        </CardHeading>
        <CardActions>
          <Filters filters={filters} setFilters={setFilters} />
        </CardActions>
      </CardHeader>
      <CardContent>
        <PaymentsByStatusChartWrapper
          filters={filters}
          data={data}
          loading={loading}
          error={!!error}
        />
      </CardContent>
    </Card>
  );
}
