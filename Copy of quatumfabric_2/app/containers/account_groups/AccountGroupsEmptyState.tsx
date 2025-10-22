import React from "react";
import PlaceholderLineChart from "../../components/PlaceholderLineChart";

export default function AccountGroupsEmptyState() {
  return (
    <PlaceholderLineChart
      content={
        <span>
          You don’t have any account groups yet. Would you like to{" "}
          <a target="_blank" href="/settings/account_groups">
            create one?
          </a>
        </span>
      }
    />
  );
}
