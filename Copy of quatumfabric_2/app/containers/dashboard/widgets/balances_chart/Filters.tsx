import React, { useEffect, useMemo } from "react";
import DateSearch from "~/app/components/search/DateSearch";
import { ACCOUNT_DATE_RANGE_FILTER_OPTIONS } from "~/app/containers/reconciliation/utils";
import ROMASelectField from "~/common/ui-components/Select/ROMASelectField";
import { GroupTypeEnum, GroupTypeOptions } from "~/common/utilities/groupBy";
import { DateRangeFormValues, SelectField } from "~/common/ui-components";
import { HistoricalBalancesByGroupsViewQuery } from "~/generated/dashboard/graphqlSchema";
import { ISO_CODES } from "~/common/constants";
import { BalanceChartFilters } from "./hooks/useFilters";
import { BalanceTypeEnum } from "./Utils";
import {
  getChartBalanceTypeOptions,
  getDefaultBalanceType,
} from "./hooks/useData";

interface FiltersProps {
  filters: BalanceChartFilters;
  setFilters: React.Dispatch<React.SetStateAction<BalanceChartFilters>>;
  data: HistoricalBalancesByGroupsViewQuery | undefined;
}

export default function Filters({ filters, setFilters, data }: FiltersProps) {
  const balanceTypeOptions = useMemo(
    () => getChartBalanceTypeOptions(data),
    [data],
  );

  useEffect(() => {
    const defaultBalanceType = getDefaultBalanceType(data);
    setFilters((prevFilters) => ({
      ...prevFilters,
      balanceType: defaultBalanceType,
    }));
  }, [data, setFilters]);

  return (
    <div className="flex flex-wrap justify-end gap-2">
      <ROMASelectField
        options={balanceTypeOptions}
        selectValue={filters.balanceType}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        handleChange={(_, { value }: { value: string }) => {
          setFilters({
            ...filters,
            balanceType: value as BalanceTypeEnum,
          });
        }}
      />
      <ROMASelectField
        options={GroupTypeOptions}
        selectValue={filters.groupBy}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        handleChange={(_, { value }: { value: string }) => {
          setFilters({
            ...filters,
            groupBy: value as GroupTypeEnum,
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
