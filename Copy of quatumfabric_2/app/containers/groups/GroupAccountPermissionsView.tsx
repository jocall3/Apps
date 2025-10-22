import { ApolloQueryResult } from "@apollo/client";
import React from "react";
import { GroupPermissionsQuery } from "../../../generated/dashboard/graphqlSchema";
import EntityTableView from "../../components/EntityTableView";
import { PER_ACCOUNT_PERMISSIONS_MAPPING } from "../../constants/index";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import { Heading } from "../../../common/ui-components";
import { renderPermission } from "./renderPermission";

const ACCOUNT_DATA_MAPPING: Record<string, string> = {
  bestName: "Account Name",
  permission: "Permissions",
};

const DEFAULT_PERMISSION = "none";

type Account = {
  node: {
    id: string;
    bestName?: string;
    path: string;
  };
  cursor: string;
};

const formatAccountPermission = (roles: string[], id: string) => {
  const roleLabel = roles.find((role) => role.endsWith(id));
  const permission = roleLabel ? roleLabel.split(":")[1] : DEFAULT_PERMISSION;
  return `accounts:${permission}`;
};

const getAccountRoles = (accounts: Account[], roles: string[]) =>
  accounts.map((account) => {
    const { id } = account.node;
    const formattedPermission = formatAccountPermission(roles, id);
    const displayPermission = renderPermission(
      PER_ACCOUNT_PERMISSIONS_MAPPING[formattedPermission],
    );
    return {
      id: account.node.id,
      bestName: account.node?.bestName,
      permission: <div className="ml-2">{displayPermission}</div>,
      path: account.node.path,
    };
  });

interface GroupAccountPermissionsViewProps {
  deprecatedRoles?: Array<string>;
  internalAccounts?: {
    __typename?: "InternalAccountConnection";
    pageInfo: {
      __typename?: "PageInfo";
      startCursor?: string | null;
      endCursor?: string | null;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
    edges: Array<{
      __typename?: "InternalAccountEdge";
      cursor: string;
      node: {
        __typename?: "InternalAccount";
        id: string;
        bestName: string;
        path: string;
      };
    }>;
  };
  loading: boolean;
  refetch: (
    t: CursorPaginationInput,
  ) => Promise<ApolloQueryResult<GroupPermissionsQuery>>;
}
function GroupAccountPermissionsView({
  deprecatedRoles,
  internalAccounts,
  loading,
  refetch,
}: GroupAccountPermissionsViewProps) {
  const roles = !internalAccounts || loading ? null : deprecatedRoles;
  const hasAccounts = roles?.some(
    (role) => role.startsWith("accounts") && role.split(":").length > 2,
  );
  const accounts = !internalAccounts || loading ? [] : internalAccounts.edges;
  const accountRoles =
    !internalAccounts || loading ? [] : getAccountRoles(accounts, roles ?? []);

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  if (hasAccounts) {
    return (
      <div>
        <Heading level="h2" size="m" className="font-medium">
          Per-Account Permissions
        </Heading>
        <div className="mt-4">
          <EntityTableView
            data={accountRoles}
            loading={loading}
            dataMapping={ACCOUNT_DATA_MAPPING}
            cursorPagination={internalAccounts?.pageInfo}
            onQueryArgChange={handleRefetch}
          />
        </div>
      </div>
    );
  }

  return null;
}

export default GroupAccountPermissionsView;
