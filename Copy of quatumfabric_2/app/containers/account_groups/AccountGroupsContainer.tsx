import React from "react";
import { Button, PageHeader } from "../../../common/ui-components";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import {
  AccountGroup,
  LatestBalance,
  useAccountGroupsViewQuery,
  useBalancesFeedCurrencyTotalsQuery,
} from "../../../generated/dashboard/graphqlSchema";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import CreateAccountGroupModal from "./CreateAccountGroupModal";

export default function AccountGroupsContainer() {
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const { data, loading, error, refetch } = useAccountGroupsViewQuery({
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const {
    data: uniqueCurrencies,
    loading: uniqueCurrenciesLoading,
    error: uniqueCurrenciesError,
  } = useBalancesFeedCurrencyTotalsQuery();
  const currencies =
    uniqueCurrenciesLoading || !uniqueCurrencies || uniqueCurrenciesError
      ? []
      : uniqueCurrencies.balancesFeedCurrencyTotals.edges.map(({ node }) => ({
          value: node.currency,
          label: node.currency,
        }));

  const formatAmount = (balance?: {
    balanceType: string;
    balance: number;
    currency: string;
  }): string => {
    if (!balance) return "N/A";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: balance.currency,
      minimumFractionDigits: 2,
    });

    return formatter.format(balance.balance / 100);
  };

  const mappedAccountGroup = (node: AccountGroup) => ({
    ...node,
    path: `/settings/account_groups/${node.id}`,
    accountsCount: node.internalAccounts?.totalCount?.toString(),
    availableBalanceAmount: formatAmount(
      node.latestBalances?.find(
        (b: LatestBalance) => b.balanceType === "current_available",
      ),
    ),
    ledgerBalanceAmount: formatAmount(
      node?.latestBalances?.find(
        (b: LatestBalance) => b.balanceType === "current_ledger",
      ),
    ),
  });

  const accountGroups =
    loading || !data || error
      ? []
      : data.accountGroups.edges.map((edge) =>
          mappedAccountGroup(edge.node as AccountGroup),
        );

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  const rightAction = (
    <Button buttonType="primary" onClick={() => setIsCreateModalOpen(true)}>
      New Account Group
    </Button>
  );

  return (
    <PageHeader
      title="Account Groups"
      right={rightAction}
      loading={loading}
      hideBreadCrumbs
    >
      {isCreateModalOpen && (
        <CreateAccountGroupModal
          isOpen={isCreateModalOpen}
          setCloseModal={() => setIsCreateModalOpen(false)}
          currencies={currencies}
        />
      )}
      <EntityTableView
        data={accountGroups}
        loading={loading}
        onQueryArgChange={handleRefetch}
        resource="account_group"
        dataMapping={{
          name: "Name",
          currency: "Currency",
          description: "Description",
          accountsCount: "Accounts",
          availableBalanceAmount: "Available Balance",
          ledgerBalanceAmount: "Ledger Balance",
        }}
      />
    </PageHeader>
  );
}
