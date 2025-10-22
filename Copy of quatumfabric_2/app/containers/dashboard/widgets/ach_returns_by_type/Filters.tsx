import React from "react";
import DateSearch from "~/app/components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "~/app/containers/reconciliation/utils";
import ROMASelectField from "~/common/ui-components/Select/ROMASelectField";
import { DateRangeFormValues } from "~/common/ui-components";
import { ReturnsByTypeFilters } from "./hooks/useFilters";
import { defaultReturnTypeOptions, ReturnTypeEnum } from "./Utils";

interface FiltersProps {
  filters: ReturnsByTypeFilters;
  setFilters: React.Dispatch<React.SetStateAction<ReturnsByTypeFilters>>;
}

export default function Filters({ filters, setFilters }: FiltersProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <ROMASelectField
        options={defaultReturnTypeOptions}
        selectValue={filters.returnType}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        handleChange={(_, { value }: { value: string }) => {
          setFilters({
            ...filters,
            returnType: value as ReturnTypeEnum,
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
        autoWidth
      />
    </div>
  );
}
