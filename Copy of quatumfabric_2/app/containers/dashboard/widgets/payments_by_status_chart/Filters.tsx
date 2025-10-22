import React from "react";
import CheckboxWithLabel from "~/app/components/CheckBoxWithLabel";
import DateSearch from "~/app/components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "~/app/containers/reconciliation/utils";
import { DateRangeFormValues, SelectField } from "~/common/ui-components";
import { ISO_CODES } from "~/common/constants";
import { PaymentsByStatusFilter } from "./hooks/useFilters";

interface FiltersProps {
  filters: PaymentsByStatusFilter;
  setFilters: React.Dispatch<React.SetStateAction<PaymentsByStatusFilter>>;
}

export default function Filters({ filters, setFilters }: FiltersProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <CheckboxWithLabel
        id="payment-status-direction"
        name="payment-status-direction"
        label="Inflows/Outflows"
        value={filters.direction}
        onToggle={() => {
          setFilters({ ...filters, direction: !filters.direction });
        }}
      />
      <DateSearch
        field="dateRange"
        query={{ dateRange: filters.dateRange }}
        updateQuery={(input: Record<string, DateRangeFormValues>) => {
          setFilters({ ...filters, dateRange: input.dateRange });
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
    </div>
  );
}
