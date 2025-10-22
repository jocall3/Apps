import React, { useState } from "react";
import ReactTooltip from "react-tooltip";
import {
  ExportObjectEnum,
  useGroupsHomeDeprecatedQuery,
} from "../../../generated/dashboard/graphqlSchema";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import {
  ButtonClickEventTypes,
  CreateEntityButton,
  DateTime,
  Icon,
  LiveConfigurationView,
} from "../../../common/ui-components";
import SourceIcon from "../../components/SourceIcon";
import {
  getGroupSearchComponents,
  ROLES,
  GroupQueryFilter,
} from "../../../common/search_components/groupSearchComponents";
import { GROUP } from "../../../generated/dashboard/types/resources";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

function GroupsHome() {
  const [exportQuery, setExportQuery] = useState<GroupQueryFilter>({});
  const { loading, data, error, refetch } = useGroupsHomeDeprecatedQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const groups =
    loading || !data || error
      ? []
      : data.groups.edges.map(({ node }) => ({
          ...node,
          pendingEdit: node.proposedChange?.id ? (
            <span data-tip="Active: Edits pending admin approval">
              <Icon
                iconName="error"
                color="currentColor"
                className="text-yellow-300"
                size="s"
              />
              <ReactTooltip className="whitespace-pre-wrap" multiline />
            </span>
          ) : (
            <span data-tip="No pending edits">
              <Icon
                iconName="checkmark_circle"
                color="currentColor"
                className="text-green-500"
                size="s"
              />
              <ReactTooltip className="whitespace-pre-wrap" multiline />
            </span>
          ),
          userCount: (
            <div className="flex items-center gap-2">
              {data.currentOrganization.scimActive && (
                <SourceIcon
                  createdFromDirectory={node.createdFromDirectory}
                  entityType="role"
                />
              )}
              {node.userIds.length}
            </div>
          ),
          updatedAt: <DateTime timestamp={node.updatedAt} />,
        }));
  const canAddGroups: boolean =
    loading || !data || error
      ? false
      : data.abilities.Group.canUpdate && !data.currentOrganization?.scimActive;

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: GroupQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    const newQuery = {
      ...query,
      roles: Object.keys(ROLES)
        .filter((role) => !!query[role])
        .map((role) => `${role}:${query[role] as string}`),
    };
    setExportQuery(newQuery);
    await refetch({
      ...newQuery,
      ...cursorPaginationParams,
    });
  };

  const searchComponents = getGroupSearchComponents();

  let newEntityButton: React.ReactNode;
  if (canAddGroups) {
    newEntityButton = (
      <CreateEntityButton
        entityToCreate="Role"
        onClick={(event: ButtonClickEventTypes) => {
          handleLinkClick(`/settings/roles/new`, event);
        }}
      />
    );
  } else {
    newEntityButton = null;
  }

  return (
    <PageHeader action={newEntityButton} hideBreadCrumbs title="Roles">
      <LiveConfigurationView
        featureName="admin_approvals"
        enabledView={
          <EntityTableView
            data={groups}
            loading={loading}
            dataMapping={{
              ...(data?.currentOrganization.scimActive &&
              data?.currentOrganization.adminApprovalRuleEnabled
                ? { pendingEdit: "" }
                : {}),
              name: "Name",
              description: "Description",
              userCount: "Members",
              updatedAt: "Last Edited",
            }}
            styleMapping={{
              description: "table-entry-wide",
              pendingEdit:
                "table-entry-center-vertical table-entry-icon py-2 grow-0 basis-4",
            }}
            additionalSearchComponents={searchComponents.additionalComponents}
            defaultSearchComponents={searchComponents.defaultComponents}
            onQueryArgChange={handleRefetch}
            cursorPagination={data?.groups?.pageInfo}
            resource={GROUP}
            enableExportData
            exportDataParams={[
              {
                params: exportQuery,
                dropdownLabel: "Role Details",
                overrideExportableType: ExportObjectEnum.Group,
              },
              {
                params: exportQuery,
                dropdownLabel: "Users by Roles",
                overrideExportableType: ExportObjectEnum.GroupUser,
              },
            ]}
          />
        }
        disabledView={
          <EntityTableView
            data={groups}
            loading={loading}
            dataMapping={{
              name: "Name",
              description: "Description",
              userCount: "Members",
              updatedAt: "Last Edited",
            }}
            styleMapping={{
              description: "table-entry-wide",
              pendingEdit:
                "table-entry-center-vertical table-entry-icon py-2 grow-0 basis-4",
            }}
            additionalSearchComponents={searchComponents.additionalComponents}
            defaultSearchComponents={searchComponents.defaultComponents}
            onQueryArgChange={handleRefetch}
            cursorPagination={data?.groups?.pageInfo}
            resource={GROUP}
            enableExportData
            exportDataParams={[
              {
                params: exportQuery,
                dropdownLabel: "Role Details",
                overrideExportableType: ExportObjectEnum.Group,
              },
              {
                params: exportQuery,
                dropdownLabel: "Users by Roles",
                overrideExportableType: ExportObjectEnum.GroupUser,
              },
            ]}
          />
        }
      />
    </PageHeader>
  );
}

export default GroupsHome;
