import React, { useState } from "react";
import { useUsersHomeDeprecatedQuery } from "../../generated/dashboard/graphqlSchema";
import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import {
  getUserSearchComponents,
  ROLES,
  UserQueryFilter,
} from "../../common/search_components/userSearchComponents";
import SourceIcon from "./SourceIcon";
import { ORGANIZATION_USER } from "../../generated/dashboard/types/resources";

function UsersTableView() {
  const [params, setParams] = useState<UserQueryFilter>({});
  const { loading, data, error, refetch } = useUsersHomeDeprecatedQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const MAPPING = {
    name: "Name",
    email: "Email",
    ...(data?.currentOrganization.scimActive
      ? { createdFromDirectory: "" }
      : {}),
  };

  const users =
    loading || !data || error
      ? []
      : data.users.edges.map(({ node }) => ({
          ...node,
          createdFromDirectory: (
            <SourceIcon
              createdFromDirectory={node.createdFromDirectory}
              entityType="user"
            />
          ),
        }));

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: UserQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    const newQuery = {
      name: query.name,
      id: query.id,
      email: query.email,
      showDeleted:
        typeof query.show_deleted === "string"
          ? query.show_deleted === "true"
          : query.show_deleted,
      roles: Object.keys(ROLES)
        .filter((role) => !!query[role])
        .map((role) => `${role}:${query[role] as string}`),
    };
    setParams(newQuery);
    await refetch({
      ...newQuery,
      ...cursorPaginationParams,
    });
  };

  const searchComponents = getUserSearchComponents();

  return (
    <EntityTableView
      data={users}
      loading={loading}
      dataMapping={MAPPING}
      defaultSearchComponents={searchComponents.defaultComponents}
      additionalSearchComponents={searchComponents.additionalComponents}
      onQueryArgChange={handleRefetch}
      cursorPagination={data?.users?.pageInfo}
      resource={ORGANIZATION_USER}
      enableExportData
      exportDataParams={{ params }}
    />
  );
}

export default UsersTableView;
