import { useState } from "react";
import { DateRangeFormValues } from "../../../../../../common/ui-components";
import { DATE_RANGE_FILTERS } from "../../../../reconciliation/utils";

export interface HistoricalCashFlowFilters {
  dateRange: DateRangeFormValues;
  currency: string;
}

export type HistoricalCashFlowQuery = HistoricalCashFlowFilters;

export default function useHistoricalCashFlowFilters({
  dateRange,
  currency,
}: {
  dateRange?: DateRangeFormValues;
  currency: string;
}) {
  const [filters, setFilters] = useState<HistoricalCashFlowFilters>({
    dateRange: dateRange || DATE_RANGE_FILTERS.PastMonth.dateRange,
    currency,
  });

  // There is no difference between the query & filters in this case,
  // so we can consider them the same.
  return { query: filters, filters, setFilters };
}
