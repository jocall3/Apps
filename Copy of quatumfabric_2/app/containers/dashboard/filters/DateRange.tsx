import React from "react";
import { DATE_SEARCH_FILTER_OPTIONS } from "~/app/components/search/DateSearch";
import {
  DateRangeFormValues,
  DateRangeSelectField,
} from "~/common/ui-components";

export default function DateRangeFilter({
  onChange,
}: {
  onChange?: (dateRange: DateRangeFormValues) => void;
}) {
  return (
    <DateRangeSelectField
      maxDate="09/27/2023"
      minDate="08/27/1950"
      onChange={onChange ? (dateRange) => onChange(dateRange) : undefined}
      options={DATE_SEARCH_FILTER_OPTIONS}
    />
  );
}
