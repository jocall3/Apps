import React, { useState } from "react";
import { Badge } from "@chakra-ui/react";
import RomaAccountTableRow from "./RomaAccountTableRow";
import {
  DateRangeFormValues,
  Icon,
  LoadingLine,
} from "../../../common/ui-components";
import {
  InternalAccount,
  useReconciliationTableQuery,
} from "../../../generated/dashboard/graphqlSchema";
import { dateSearchMapper } from "../../components/search/DateSearch";
import { GroupType } from "./utils";

export type TableGroupProps = {
  header?: {
    [key: string]: string;
  };
  groupBy?: string;
  group: GroupType;
  dateRange: DateRangeFormValues;
  searchTerm: string;
  useDateFilter: boolean;
  sortByUnreconciledCountDesc?: boolean;
};

export default function RomaAccountTableGroup({
  header,
  groupBy,
  searchTerm,
  group,
  dateRange,
  useDateFilter,
  sortByUnreconciledCountDesc,
}: TableGroupProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showing, setShowing] = useState(10);
  const connectionCurrency = `${group?.groupId}/${group?.currency}`;
  const accountGroupIds =
    groupBy === "account_groups" ? [group?.groupId] : undefined;
  const connectionId = groupBy === "banks" ? connectionCurrency : undefined;

  const variables = {
    accountGroupIds,
    accountSearchName: searchTerm,
    id: connectionId,
    // searchableBalanceFeed doesn't use the dateFilter
    ...(useDateFilter ? { dateRange: dateSearchMapper(dateRange) } : {}),
  };

  const { data, loading, error } = useReconciliationTableQuery({
    variables,
  });

  let accounts =
    loading || error
      ? []
      : data?.balancesFeedInternalAccountsRoma?.edges?.map(({ node }) => ({
          ...node,
        })) ?? [];
  if (sortByUnreconciledCountDesc) {
    accounts = [...accounts].sort((a, b) => {
      const transactionCountA = a.reconciliationMetric?.unreconciledCount ?? 0;
      const transactionCountB = b.reconciliationMetric?.unreconciledCount ?? 0;
      return transactionCountB - transactionCountA;
    });
  }

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  return (
    <tbody>
      <tr>
        {/* Account Group Name [Table row header] */}
        <th
          className="cursor-pointer px-8 py-3 text-xs font-medium text-gray-700"
          data-dd-action-name="account group toggle"
          onClick={toggleCollapse}
        >
          <div className="flex flex-row items-center gap-1">
            <Icon
              iconName={isCollapsed ? "caret_right" : "caret_down"}
              className="rounded-sm"
              size="m"
            />
            <span className="text-sm font-medium">{group.bestName}</span>
            <Badge fontSize="1em" className="ml-2 rounded bg-gray-100 px-2">
              {group.childrenCount}
            </Badge>
          </div>
        </th>
        <td>
          <div className="gap-1 px-8 text-right"> </div>
        </td>
        {Object.entries(header || {}).map(([key]) => {
          if (Object.prototype.hasOwnProperty.call(group, key)) {
            if (group[key] === null) {
              return (
                <td
                  key={`${group.bestName}-${key}`}
                  className="gap-1 px-8 text-right font-medium"
                >
                  {key === "prettyLedgerVariance" ? null : "N/A"}
                </td>
              );
            }
            const value = group[key] as string;
            return (
              <td key={`${group.bestName}-${key}`}>
                <div className="gap-1 px-8 text-right font-medium">{value}</div>
              </td>
            );
          }
          return null; // Or any other JSX element if you want to render something for non-matching keys
        })}
      </tr>
      {loading && (
        <tr>
          <td
            colSpan={Object.keys(header || {})?.length ?? 4}
            className="cursor-pointer px-8 py-3 text-xs font-medium text-gray-700"
          >
            <div className="flex flex-row items-center gap-1">
              <LoadingLine />
            </div>
          </td>
        </tr>
      )}
      {!isCollapsed && accounts.length > 0 && (
        <>
          {accounts.slice(0, showing).map((account) => (
            <RomaAccountTableRow
              key={`${account.bestName}-${Math.random()}`}
              name={account.bestName}
              account={account as unknown as InternalAccount}
              groupBy={groupBy}
              tableRowKeys={header}
            />
          ))}
        </>
      )}
      {!isCollapsed && accounts.length > showing && (
        <tr
          className="border-t border-gray-50"
          onClick={() => setShowing(showing + 10)}
        >
          <td
            colSpan={Object.keys(header || {})?.length ?? 4}
            className="cursor-pointer px-8 py-3 text-xs font-medium text-gray-700"
          >
            <div className="flex flex-row items-center gap-1">
              <span className="ml-6 text-sm font-medium text-blue-500">
                Load more
              </span>
            </div>
          </td>
        </tr>
      )}
    </tbody>
  );
}
