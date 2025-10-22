import React, { useMemo } from "react";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { useApprovalsProposedChangeListViewQuery } from "../../../generated/dashboard/graphqlSchema";

const dataMapping = {
  entityType: "Type",
  entityName: "Name",
  editedBy: "Proposed By",
  data: "Changes",
};

function AdminApprovalsListView() {
  const {
    loading,
    data,
    error: fetchingError,
    refetch,
  } = useApprovalsProposedChangeListViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const proposedChanges = useMemo(
    () =>
      loading || !data || fetchingError
        ? []
        : data.proposedChanges.edges.map(({ node }) => ({
            entityType:
              node.entityType === "Group"
                ? "Role"
                : `Payment ${node.entityType}`,
            entityName: node.entityName,
            editedBy: node.review?.user?.name,
            data: node.changesList.map((change) => (
              <div>{change === "Roles" ? "Permissions" : change}</div>
            )),
            path: node.entityPath,
          })),
    [loading, data, fetchingError],
  );

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  return (
    <div>
      <EntityTableView
        data={proposedChanges}
        dataMapping={dataMapping}
        onQueryArgChange={handleRefetch}
      />
    </div>
  );
}

export default AdminApprovalsListView;
