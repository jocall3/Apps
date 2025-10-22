import { useBalancesFeedCurrencyTotalsQuery } from "../../../../../../generated/dashboard/graphqlSchema";

export default function useBalancesFeedCurrencyTotalsData() {
  const { loading, data, error } = useBalancesFeedCurrencyTotalsQuery({
    notifyOnNetworkStatusChange: true,
  });

  return loading || !data || error
    ? []
    : data?.balancesFeedCurrencyTotals?.edges.map(({ node }) => ({
        currency: `Total ${node.currency}`,
        fillerSpace: " ", // extra space to align ledgerAmount and availableAmount properly in table
        prettyLedgerAmount: node.prettyLedgerAmount,
        prettyAvailableAmount: node.prettyAvailableAmount,
        prettyPriorDayInflows: node.prettyPriorDayInflows,
        prettyPriorDayOutflows: node.prettyPriorDayOutflows,
        prettyPercentReconciledByVolume: node.prettyPercentReconciledByVolume,
        prettyExpectedInflows: node.prettyExpectedInflows,
        prettyExpectedOutflows: node.prettyExpectedOutflows,
      }));
}
