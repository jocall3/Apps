import React from "react";
import { useReturnCodesQuery } from "~/generated/dashboard/graphqlSchema";
import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  DateRangeFormValues,
} from "~/common/ui-components";
import ReturnsByTypeLineChartWrapper from "./Chart";
import Filters from "./Filters";
import useReturnsByTypeData from "./hooks/useData";
import useReturnsByTypeFilters from "./hooks/useFilters";

interface ReturnsByTypeWidgetProps {
  dateRange?: DateRangeFormValues;
}

export default function ReturnsByTypeWidget({
  dateRange,
}: ReturnsByTypeWidgetProps) {
  const { query, filters, setFilters } = useReturnsByTypeFilters({
    dateRange,
  });

  const { data, loading } = useReturnsByTypeData({
    query,
  });

  const { data: returnCodesData } = useReturnCodesQuery({
    notifyOnNetworkStatusChange: true,
  });

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>Returns by Type</CardTitle>
        </CardHeading>
        <CardActions>
          <Filters filters={filters} setFilters={setFilters} />
        </CardActions>
      </CardHeader>
      <CardContent>
        <ReturnsByTypeLineChartWrapper
          filters={filters}
          data={data}
          loading={loading}
          returnCodesData={returnCodesData}
        />
      </CardContent>
    </Card>
  );
}
