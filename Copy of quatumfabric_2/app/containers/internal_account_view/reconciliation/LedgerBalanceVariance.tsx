import React, { useEffect } from "react";
import moment from "moment-timezone";
import {
  useInternalAccountBalancesReconTableViewQuery,
  useInternalAccountViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import { Drawer, Icon } from "../../../../common/ui-components";
import { parse } from "../../../../common/utilities/queryString";
import AccountView from "~/app/containers/accounts/AccountView";

type LedgerBalanceVarianceProps = {
  internalAccountId: string;
  refresh: number | null;
};

function renderAccountConnectionMessage() {
  return (
    <div className="flex flex-1 flex-col justify-between">
      <h2 className="text-xxs uppercase text-alpha-white-500">
        Balance Variance:
      </h2>
      <div className="flex items-center gap-1 font-medium">
        <a
          href="https://docs.moderntreasury.com/ledgers/docs/link-a-ledger-account-to-an-internal-or-external-account"
          className="flex items-center gap-1 !text-blue-300a transition-all hover:!text-blue-400 hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="mr-1">Connect a ledger account</span>
          <Icon
            iconName="external_link"
            color="currentColor"
            size="s"
            className="text-blue-300a"
          />
        </a>
      </div>
    </div>
  );
}

function LedgerBalanceVariance({
  internalAccountId,
  refresh,
}: LedgerBalanceVarianceProps) {
  const params = parse(window.location.search);
  const dateRange = params.ledgerBalanceDate
    ? {
        gte: moment
          .utc(String(params.ledgerBalanceDate))
          .add(1, "days")
          .startOf("day")
          .toISOString(),
        lte: moment
          .utc(String(params.ledgerBalanceDate))
          .add(1, "days")
          .endOf("day")
          .toISOString(),
      }
    : undefined;

  const { loading, data, error, refetch } =
    useInternalAccountBalancesReconTableViewQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        id: internalAccountId,
        dateRange,
        first: 1,
      },
    });

  useEffect(() => {
    void refetch();
  }, [refresh, refetch]);

  const {
    loading: accountLoading,
    data: accountData,
    error: accountError,
  } = useInternalAccountViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      internalAccountId,
    },
  });

  if (accountLoading || !accountData || accountError) {
    return null;
  }

  const ledgerAccountId = accountData?.internalAccount?.ledgerAccount?.id;

  if (!ledgerAccountId) {
    return renderAccountConnectionMessage();
  }

  const balanceReconData = data?.internalAccountBalancesRecon?.edges[0]?.node;
  if (loading || error || !balanceReconData?.variance) {
    return null;
  }

  const { prettyVariance, bankBalanceDatetime } = balanceReconData;
  const variance = Number(balanceReconData.variance);

  const ledgerBalanceHistoryTrigger = (
    <button
      onClick={() => true}
      className="flex max-h-3 items-center justify-center px-2 py-0.5 hover:bg-alpha-black-200"
      type="button"
      id="show-history-drawer-btn"
    >
      <Icon iconName="browser_window" size="s" color="currentColor" />
    </button>
  );
  const ledgerBalanceHistoryPath = `/accounts/${internalAccountId}`;

  const overrideRowLinkClickHandler = (url: string): void => {
    // prefer to use the default handler which uses handleLinkClick but need this for redirecting to the same page
    window.location.href = url;
  };

  return (
    <div className="flex flex-col gap-0 font-medium">
      <div className="flex items-center gap-2 text-xxs text-alpha-white-700">
        <div className="uppercase">Balance Variance: </div>
        <div>{moment(bankBalanceDatetime).format("MM/DD/YY")}</div>
        <Drawer
          path={ledgerBalanceHistoryPath}
          trigger={ledgerBalanceHistoryTrigger}
          // TODO: LEDG-2296
          className="[&_.ant-drawer-content-wrapper]:!w-[1000px]"
        >
          <AccountView
            match={{ params: { internalAccountId } }}
            initialSection="ledgers"
            handleTabChange={(
              section: string,
              setCurrentSection: React.Dispatch<React.SetStateAction<string>>,
            ) => {
              setCurrentSection(section);
            }}
            overrideRowLinkClickHandler={overrideRowLinkClickHandler}
            inDrawer
          />
        </Drawer>
      </div>

      <div className={variance === 0 ? "text-green-200a" : "text-orange-300a"}>
        {prettyVariance}
      </div>
    </div>
  );
}

export default LedgerBalanceVariance;
