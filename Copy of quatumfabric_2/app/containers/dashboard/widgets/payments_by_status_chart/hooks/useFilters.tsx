import { useState } from "react";
import { omit } from "lodash";
import { DateRangeFormValues } from "../../../../../../common/ui-components";
import { DATE_RANGE_FILTERS } from "../../../../reconciliation/utils";

export interface PaymentsByStatusFilter {
  currency: string;
  dateRange: DateRangeFormValues;
  direction: boolean;
}

export type PaymentsByStatusQuery = Omit<PaymentsByStatusFilter, "direction">;

interface UsePaymentsByStatusFilterProps {
  dateRange?: DateRangeFormValues;
  currency: string;
}

export default function usePaymentsByStatusFilters({
  currency,
  dateRange,
}: UsePaymentsByStatusFilterProps) {
  const [filters, setFilters] = useState<PaymentsByStatusFilter>({
    currency,
    dateRange: dateRange || DATE_RANGE_FILTERS.PastMonth.dateRange,
    direction: false,
  });

  return { query: omit(filters, "direction"), filters, setFilters };
}
