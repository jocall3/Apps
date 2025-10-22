import React from "react";
import {
  LoadingLine,
  DateRangeFormValues,
} from "../../../common/ui-components";
import { formatCount, GroupType } from "./utils";
import RomaAccountTableGroup from "./RomaAccountTableGroup";
import AccountGroupsEmptyState from "../account_groups/AccountGroupsEmptyState";
import { GroupTypeEnum } from "../../../common/utilities/groupBy";
import PlaceholderLineChart from "../../components/PlaceholderLineChart";
import GroupedAccountTableHeader from "./GroupedAccountTableHeader";

function EmptyState({
  groups,
  groupBy,
}: {
  groups: GroupType[];
  groupBy: string;
}) {
  return (
    <div className="flex h-64 min-h-64 w-full flex-col items-center justify-center">
      {!groups.length && groupBy === GroupTypeEnum.AccountGroups ? (
        <AccountGroupsEmptyState />
      ) : (
        <PlaceholderLineChart content="No accounts were found with this filter." />
      )}
    </div>
  );
}

export default function GroupedAccountTableBody({
  loading,
  groups,
  searchTerm,
  groupBy,
  dateRange,
  header,
  useDateFilter,
  sortByUnreconciledCountDesc = false,
}: {
  loading: boolean;
  groups: Array<GroupType>;
  searchTerm: string;
  groupBy: string;
  dateRange: DateRangeFormValues;
  header: {
    [key: string]: string;
  };
  useDateFilter?: boolean;
  sortByUnreconciledCountDesc?: boolean;
}) {
  const prettyGroup = (group: GroupType) => ({
    ...group,
    transactionCount: formatCount(group.transactionCount as number),
    unreconciledCount: formatCount(group.unreconciledCount as number),
  });

  if (loading) {
    return (
      <tbody className="m-5 w-full">
        <tr>
          <td>
            <LoadingLine />
          </td>
        </tr>
      </tbody>
    );
  }

  if (groups.length === 0) {
    return (
      <tbody className="m-5 w-full">
        <tr>
          <td>
            <EmptyState groupBy={groupBy} groups={groups} />
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <>
      {groups && groups.length > 0 && (
        <GroupedAccountTableHeader header={header} />
      )}
      {groups.map(prettyGroup).map((group) => (
        <RomaAccountTableGroup
          key={`${group.groupId}-${group.bestName}`}
          group={group}
          searchTerm={searchTerm}
          groupBy={groupBy}
          dateRange={dateRange}
          header={header}
          useDateFilter={useDateFilter ?? true}
          sortByUnreconciledCountDesc={sortByUnreconciledCountDesc}
        />
      ))}
    </>
  );
}
