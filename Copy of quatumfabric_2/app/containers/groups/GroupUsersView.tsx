import React from "react";
import { useGroupUsersViewQuery } from "../../../generated/dashboard/graphqlSchema";
import EntityTableView, {
  INITIAL_PAGINATION,
} from "../../components/EntityTableView";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";

const MAPPING = {
  name: "Name",
  email: "Email",
};

interface GroupUsersViewInterface {
  groupId: string;
}

function GroupUsersView({ groupId }: GroupUsersViewInterface) {
  const { loading, data, error, refetch } = useGroupUsersViewQuery({
    variables: {
      id: groupId,
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const users =
    loading || !data || error ? [] : data.users.edges.map(({ node }) => node);
  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;
    await refetch({
      ...cursorPaginationParams,
    });
  };

  return (
    <EntityTableView
      data={users}
      loading={loading}
      dataMapping={MAPPING}
      cursorPagination={data?.users?.pageInfo}
      onQueryArgChange={handleRefetch}
    />
  );
}

export default GroupUsersView;
