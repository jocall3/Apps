import { useEffect, useState } from "react";
import { GroupTypeEnum } from "../../../../../../common/utilities/groupBy";
import { DateRangeFormValues } from "../../../../../../common/ui-components";
import { DATE_RANGE_FILTERS } from "../../../../reconciliation/utils";
import { BalanceTypeEnum } from "../Utils";

export interface BalanceChartFilters {
  currency: string;
  dateRange: DateRangeFormValues;
  groupBy: GroupTypeEnum;
  balanceType: BalanceTypeEnum;
}

export interface BalancesChartQuery {
  dateRange: DateRangeFormValues;
  groupBy: GroupTypeEnum;
  currency: string;
}

interface UseBalanceChartFiltersProps {
  currency?: string;
  dateRange?: DateRangeFormValues;
}

export default function useBalanceChartFilters({
  currency,
  dateRange,
}: UseBalanceChartFiltersProps) {
  const [filters, setFilters] = useState<BalanceChartFilters>({
    currency: currency || "USD",
    dateRange: dateRange || DATE_RANGE_FILTERS.PastMonth.dateRange,
    groupBy: GroupTypeEnum.Banks,
    balanceType: BalanceTypeEnum.CurrentAvailable,
  });

  const [query, setQuery] = useState<BalancesChartQuery>({
    dateRange: filters.dateRange,
    groupBy: filters.groupBy,
    currency: filters.currency,
  });

  useEffect(() => {
    setQuery({
      dateRange: filters.dateRange,
      groupBy: filters.groupBy,
      currency: filters.currency,
    });
  }, [filters.dateRange, filters.groupBy, filters.currency]);

  return { query, filters, setFilters };
}
