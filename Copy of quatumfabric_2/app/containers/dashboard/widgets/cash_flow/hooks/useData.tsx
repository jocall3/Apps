import moment from "moment";
import { useHistoricalCashFlowQuery } from "../../../../../../generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "../../../../../components/search/DateSearch";
import { HistoricalCashFlowQuery } from "./useFilters";

export type HistoricalCashFlowItem = {
  asOfDate?: string | null | undefined;
  prettyDirectionalInflow?: number | null | undefined;
  prettyDirectionalOutflow?: number | null | undefined;
  inflow?: number;
  outflow?: number;
};

export type HistoricalCashflowChartDataPoint = HistoricalCashFlowItem & {
  dateShort: string;
  dateShortest: string;
};

export const toChartData = (
  input: HistoricalCashFlowItem[],
): HistoricalCashflowChartDataPoint[] =>
  input.map((item: HistoricalCashFlowItem) => {
    const date = moment(item.asOfDate);
    return {
      ...item,
      dateShortest: date.format("M/D"),
      dateShort: date.format("MMM D"),
      dateLong: date.format("ddd, MMM D"),
    };
  });

interface HistoricalCashFlowChartDataProps {
  query: HistoricalCashFlowQuery;
}

export default function useHistoricalCashFlowData({
  query,
}: HistoricalCashFlowChartDataProps) {
  const { data, loading, error } = useHistoricalCashFlowQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      ...query,
      asOfDate: dateSearchMapper(query.dateRange),
    },
  });

  return { data, loading, error };
}
