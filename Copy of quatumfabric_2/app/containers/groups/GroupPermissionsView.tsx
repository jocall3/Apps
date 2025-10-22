import React from "react";
import { Layout, MTContainer } from "~/common/ui-components";
import {
  Group,
  ProposedChange,
  SafeInternalAccount,
  User,
  useGroupPermissionsQuery,
} from "../../../generated/dashboard/graphqlSchema";
import GroupSimplePermissionsView from "./GroupSimplePermissionsView";
import GroupAccountPermissionsView from "./GroupAccountPermissionsView";
import { INITIAL_PAGINATION } from "../../components/EntityTableView";
import GroupAdminToolsPermissionsView from "./GroupAdminToolsPermissionsView";
import AdminApprovalBlock from "../AdminApprovalBlock";

interface GroupPermissionsViewProps {
  groupId: string;
  permissionsType: "simple" | "admin_tools";
  proposedChange: ProposedChange | null | undefined;
  accounts: SafeInternalAccount[] | undefined;
  currentUser: User | null | undefined;
}

function GroupPermissionsView({
  groupId,
  permissionsType,
  proposedChange,
  accounts,
  currentUser,
}: GroupPermissionsViewProps) {
  const { loading, data, refetch } = useGroupPermissionsQuery({
    variables: {
      id: groupId,
      first: INITIAL_PAGINATION.perPage,
    },
  });

  if (permissionsType === "simple") {
    return (
      <>
        <Layout
          primaryContent={
            <GroupSimplePermissionsView
              roles={data?.group?.deprecatedRoles}
              loading={loading}
            />
          }
          secondaryContent={
            proposedChange && (
              <MTContainer>
                <AdminApprovalBlock
                  proposedChange={proposedChange}
                  entity={data?.group as Group}
                  accounts={accounts}
                  currentUser={currentUser}
                />
              </MTContainer>
            )
          }
        />
        <GroupAccountPermissionsView
          internalAccounts={data?.internalAccounts}
          deprecatedRoles={data?.group?.deprecatedRoles}
          loading={loading}
          refetch={refetch}
        />
      </>
    );
  }
  return (
    <Layout
      primaryContent={
        <GroupAdminToolsPermissionsView
          roles={data?.group?.deprecatedRoles}
          loading={loading}
        />
      }
      secondaryContent={
        proposedChange && (
          <MTContainer>
            <AdminApprovalBlock
              proposedChange={proposedChange}
              entity={data?.group as Group}
              accounts={accounts}
              currentUser={currentUser}
            />
          </MTContainer>
        )
      }
    />
  );
}

export default GroupPermissionsView;
