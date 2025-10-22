import { dateSearchMapper } from "~/app/components/search/DateSearch";
import { useReturnRatesQuery } from "~/generated/dashboard/graphqlSchema";
import { AchReturnQuery } from "./useFilters";

interface UseAchReturnDataProps {
  query: AchReturnQuery;
}

export default function useAchReturnChartData({
  query,
}: UseAchReturnDataProps) {
  const { data, loading, error } = useReturnRatesQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      ...query,
      dateRange: dateSearchMapper(query.dateRange),
      entity: query.entity,
    },
  });

  return { data, loading, error };
}
