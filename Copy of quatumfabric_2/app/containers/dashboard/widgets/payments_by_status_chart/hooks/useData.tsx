import { usePaymentsByStatusQuery } from "../../../../../../generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "../../../../../components/search/DateSearch";
import { PaymentsByStatusQuery } from "./useFilters";

interface PaymentByStatusDataProps {
  query: PaymentsByStatusQuery;
}

export default function usePaymentsByStatusData({
  query,
}: PaymentByStatusDataProps) {
  const { data, loading, error } = usePaymentsByStatusQuery({
    variables: {
      ...query,
      effectiveDate: dateSearchMapper(query.dateRange),
    },
    notifyOnNetworkStatusChange: true,
  });

  return { data, loading, error };
}
