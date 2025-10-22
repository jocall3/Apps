import React from "react";
import EntityTableView from "~/app/components/EntityTableView";
import ListView, { Node } from "~/app/components/ListView";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/common/ui-components/Pill/PillTooltip";
import {
  BalancesFeedAccountsChildrenDocument,
  BalancesFeedAccountsDocument,
  DisplayColumn,
} from "~/generated/dashboard/graphqlSchema";
import {
  BALANCES_FEED_CONNECTION_CURRENCY,
  INTERNAL_ACCOUNT,
} from "~/generated/dashboard/types/resources";
import { BalancesFeedConnectionCurrencyDisplayColumnsEnum } from "~/generated/dashboard/types/resourceDisplayColumns";
import useBalancesFeedCurrencyTotalsData from "./hooks/useData";
import { Icon } from "~/common/ui-components";

function CurrencyTotals() {
  const data = useBalancesFeedCurrencyTotalsData();

  const mapping = {
    currency: "",
    prettyLedgerAmount: "",
    prettyAvailableAmount: "",
  };

  return (
    <EntityTableView
      className="!rounded-b-none !border-x-0"
      loading={false}
      data={data}
      dataMapping={mapping}
      styleMapping={{
        currency: "font-medium",
        prettyLedgerAmount: "font-medium",
        prettyAvailableAmount: "font-medium",
        prettyPriorDayInflows: "font-medium",
        prettyPriorDayOutflows: "font-medium",
        prettyPercentReconciledByVolume: "font-medium",
        prettyPercentReconciledByCount: "font-medium",
        prettyExpectedInflows: "font-medium",
        prettyExpectedOutflows: "font-medium",
      }}
      showDisabledPagination={false}
      // needed because onQueryArgChange is required prop, but we will never fetch more data for this table
      // since we fetch all the currency totals in 1 query
      onQueryArgChange={() => Promise.resolve()}
      emptyDataRowText=" " // so it doesn't show any text while loading
      disableMetadata
      renderHeader={false}
      summaryRows
      inCard
    />
  );
}

function pathOverride(node: Node) {
  return `/accounts/${node.id}`;
}

type BalanceFeedNode = {
  id: string;
  vendor?: Record<string, string>;
  bestName?: string;
  connection?: {
    vendor: Record<string, string>;
  };
};

function renderBalanceField(
  displayColumn: DisplayColumn,
  node: BalanceFeedNode,
) {
  const { bestName, vendor, connection } = node;
  const { id } = displayColumn;

  const messages = {
    default: `${
      bestName ?? ""
    } balance is unavailable at this time. <br> There may be a problem with the connection between Modern Treasury and the bank.`,
    priorDayBalance: `${
      bestName ?? ""
    } does not support intra-day balance reporting, so the prior-day balance is the only one available.`,
    realTimeBalance: `${
      bestName ?? ""
    } only has a real-time balance; therefore, a prior-day balance is unavailable.`,
  };

  if (node?.[id] === null) {
    let message = messages.default;

    if (
      id ===
        BalancesFeedConnectionCurrencyDisplayColumnsEnum.PrettyAvailableAmount &&
      (vendor?.onlyPriorDayBalance || connection?.vendor?.onlyPriorDayBalance)
    ) {
      message = messages.priorDayBalance;
    } else if (
      id ===
        BalancesFeedConnectionCurrencyDisplayColumnsEnum.PrettyLedgerAmount &&
      (vendor?.onlyRealTimeBalance || connection?.vendor?.onlyRealTimeBalance)
    ) {
      message = messages.realTimeBalance;
    }

    return (
      <div className="missing flex">
        <div>N/A</div>
        <Tooltip>
          <div className="flex text-gray-500">
            <TooltipTrigger className="ml-1 flex items-center">
              <Icon iconName="help_outlined" color="currentColor" size="s" />
            </TooltipTrigger>
          </div>
          <TooltipContent>{message}</TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return node[id] as string;
}

const computeValueOverrideKeys = {
  [BalancesFeedConnectionCurrencyDisplayColumnsEnum.PrettyAvailableAmount]:
    renderBalanceField,
  [BalancesFeedConnectionCurrencyDisplayColumnsEnum.PrettyLedgerAmount]:
    renderBalanceField,
};

export default function BankAccountsTable() {
  return (
    <ListView
      className="!rounded-t-none !border-x-0"
      graphqlDocument={BalancesFeedAccountsDocument}
      resource={BALANCES_FEED_CONNECTION_CURRENCY}
      nestingDocument={BalancesFeedAccountsChildrenDocument}
      nestingResource={INTERNAL_ACCOUNT}
      hasNesting={(node: Node) => (node.childrenCount ?? 0) !== 0}
      constantQueryVariables={{ effectiveDate: null }}
      horizontalDefaultSearchComponents
      belowTableContent={<CurrencyTotals />}
      pathOverride={pathOverride}
      computeValueOverride={computeValueOverrideKeys}
      emptyDataRowText="No accounts found."
      showSearchContainer={false}
      showDisabledPagination={false}
      displayColumnIdsToFilter={[
        "prettyPercentReconciled",
        "prettyExpectedInflows",
        "updatedAt",
        "prettyExpectedOutflows",
        "prettyPriorDayInflows",
        "prettyPriorDayOutflows",
        "prettyPercentUnreconciledByVolume",
        "prettyPercentUnreconciledByCount",
        "prettyPercentReconciledByVolume",
      ]}
      disableMetadata
      stacked
      nestingClickBehavior="expand"
    />
  );
}
