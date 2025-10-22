import { useEffect, useState } from "react";
import { DateRangeFormValues } from "../../../../../../common/ui-components";
import { DATE_RANGE_FILTERS } from "../../../../reconciliation/utils";
import { ReturnTypeEnum } from "../Utils";

export interface ReturnsByTypeFilters {
  dateRange: DateRangeFormValues;
  returnType: ReturnTypeEnum;
}

export interface ReturnsByTypeQuery {
  dateRange: DateRangeFormValues;
}

interface UseReturnsByTypeFiltersProps {
  dateRange?: DateRangeFormValues;
}

export default function useReturnsByTypeFilters({
  dateRange,
}: UseReturnsByTypeFiltersProps) {
  const [filters, setFilters] = useState<ReturnsByTypeFilters>({
    dateRange: dateRange || DATE_RANGE_FILTERS.PastMonth.dateRange,
    returnType: ReturnTypeEnum.OverallNACHA,
  });

  const [query, setQuery] = useState<ReturnsByTypeQuery>({
    dateRange: filters.dateRange,
  });

  useEffect(() => {
    setQuery({
      dateRange: filters.dateRange,
    });
  }, [filters.dateRange]);

  return { query, filters, setFilters };
}
