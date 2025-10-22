import React from "react";
import DateSearch from "~/app/components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "~/app/containers/reconciliation/utils";
import { DateRangeFormValues, SelectField } from "~/common/ui-components";
import { ISO_CODES } from "~/common/constants";
import { HistoricalCashFlowFilters } from "./hooks/useFilters";

interface FiltersProps {
  filters: HistoricalCashFlowFilters;
  setFilters: React.Dispatch<React.SetStateAction<HistoricalCashFlowFilters>>;
}

export default function Filters({ filters, setFilters }: FiltersProps) {
  return (
    <>
      <DateSearch
        field="dateRange"
        query={{ dateRange: filters.dateRange }}
        updateQuery={(input: Record<string, DateRangeFormValues>) => {
          setFilters({
            ...filters,
            dateRange: input.dateRange,
          });
        }}
        options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
        autoWidth
      />
      <SelectField
        selectValue={filters.currency}
        options={ISO_CODES.map((c) => ({ value: c, label: c }))}
        handleChange={(value: string) => {
          setFilters({
            ...filters,
            currency: value,
          });
        }}
        classes="!min-w-0 w-20 font-medium"
      />
    </>
  );
}
