import React from "react";
import { DateRangeFormValues } from "~/common/ui-components";
import {
  Card,
  CardActions,
  CardContent,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTitle,
} from "~/common/ui-components/Card/Card";
import { ReturnRateEntityEnum } from "~/generated/dashboard/graphqlSchema";
import useAchReturnChartData from "./hooks/useData";
import useAchReturnFilters from "./hooks/useFilters";
import AchReturnChartWrapper from "./Chart";
import Filters from "./Filters";

interface AchReturnWidgetProps {
  dateRange?: DateRangeFormValues;
}

export default function AchReturnWidget({ dateRange }: AchReturnWidgetProps) {
  const { query, filters, setFilters } = useAchReturnFilters({
    dateRange,
  });

  const { data, loading } = useAchReturnChartData({
    query,
  });

  return (
    <Card>
      <CardHeader>
        <CardHeading>
          <CardTitle>ACH Return Rate</CardTitle>
        </CardHeading>
        <CardActions>
          <Filters filters={filters} setFilters={setFilters} />
        </CardActions>
      </CardHeader>
      <CardContent>
        <AchReturnChartWrapper
          filters={filters}
          data={data}
          loading={loading}
        />
      </CardContent>
      <CardFooter className="flex justify-center text-xs text-gray-500">
        {filters.option.entity !== ReturnRateEntityEnum.ModernTreasury && (
          <p>
            {`${filters.option.entity}'s ${filters.option.footerName} threshold is `}
            <span className="font-medium text-orange-500">
              {`${filters.option?.threshold || 0}%`}
            </span>
          </p>
        )}
      </CardFooter>
    </Card>
  );
}
