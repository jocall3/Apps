import { useEffect, useState } from "react";
import { DATE_RANGE_FILTERS } from "~/app/containers/reconciliation/utils";
import { DateRangeFormValues } from "~/common/ui-components";
import { ReturnRateEntityEnum } from "~/generated/dashboard/graphqlSchema";
import { DEFAULT_RETURN_RATE_OPTIONS, ReturnRateOption } from "../Utils";

export interface AchReturnFilters {
  option: ReturnRateOption;
  dateRange: DateRangeFormValues;
}

export interface AchReturnQuery {
  entity: ReturnRateEntityEnum;
  dateRange: DateRangeFormValues;
}

interface UseAchReturnFiltersProps {
  option?: ReturnRateOption;
  dateRange?: DateRangeFormValues;
}

export default function useAchReturnFilters({
  option,
  dateRange,
}: UseAchReturnFiltersProps) {
  const [filters, setFilters] = useState<AchReturnFilters>({
    dateRange: dateRange || DATE_RANGE_FILTERS.PastMonth.dateRange,
    option: option || DEFAULT_RETURN_RATE_OPTIONS[0].options[0],
  });

  const [query, setQuery] = useState<AchReturnQuery>({
    dateRange: filters.dateRange,
    entity: filters.option.entity,
  });

  useEffect(() => {
    setQuery({
      dateRange: filters.dateRange,
      entity: filters.option.entity,
    });
  }, [filters.dateRange, filters.option]);

  return { query, filters, setFilters };
}
