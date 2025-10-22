import { DateRangeFormValues } from "~/common/ui-components";
import {
  DateIntervalEnum,
  ReturnCodeCount,
  useNachaReturnCountsByCodeQuery,
} from "../../../../../../generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "../../../../../components/search/DateSearch";
import { ReturnsByTypeQuery } from "./useFilters";

export type Return = {
  codes: ReturnCodeCount[];
  date: string;
  numAdministrativeReturns: number;
  numUnauthorizedDebits: number;
  totalNumOfReturns: number;
};

export type ReturnsByTypeChartDataPoint = Return & {
  dateShort: string;
  dateShortest: string;
};

interface UseReturnsByTypeDataProps {
  query: ReturnsByTypeQuery;
}

export default function useReturnsByTypeData({
  query,
}: UseReturnsByTypeDataProps) {
  const calculateInterval = (
    dateRange: DateRangeFormValues,
  ): DateIntervalEnum => {
    if (dateRange.inTheLast?.unit === "years") {
      return DateIntervalEnum.Monthly;
    }

    return DateIntervalEnum.Daily;
  };

  const { data, loading, error } = useNachaReturnCountsByCodeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      ...query,
      dateRange: dateSearchMapper(query.dateRange),
      interval: calculateInterval(query.dateRange),
    },
  });

  return { data, loading, error };
}
