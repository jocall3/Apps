import React from "react";
import DateSearch from "~/app/components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "~/app/containers/reconciliation/utils";
import { DateRangeFormValues, SelectField } from "~/common/ui-components";
import { DEFAULT_RETURN_RATE_OPTIONS, ReturnRateOption } from "./Utils";

export interface AchReturnFilters {
  option: ReturnRateOption;
  dateRange: DateRangeFormValues;
}

interface FiltersProps {
  filters: AchReturnFilters;
  setFilters: React.Dispatch<React.SetStateAction<AchReturnFilters>>;
}

const FIRST_PAYMENT_ORDER_ATTEMPT_DATE = "2018-08-01";
export default function Filters({ filters, setFilters }: FiltersProps) {
  return (
    <>
      <SelectField
        options={DEFAULT_RETURN_RATE_OPTIONS}
        selectValue={filters.option.value}
        classes="font-medium min-w-36"
        isSearchable={false}
        handleChange={(_, newOption: ReturnRateOption) => {
          setFilters({
            ...filters,
            option: newOption,
          });
        }}
      />
      <DateSearch
        query={{ dateRange: filters.dateRange }}
        field="dateRange"
        updateQuery={(input: Record<string, DateRangeFormValues>) => {
          setFilters({ ...filters, dateRange: input.dateRange });
        }}
        options={ACCOUNT_DATE_RANGE_FILTER_OPTIONS}
        minDate={FIRST_PAYMENT_ORDER_ATTEMPT_DATE}
        autoWidth
      />
    </>
  );
}
