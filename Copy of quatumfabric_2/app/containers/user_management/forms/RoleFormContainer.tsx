import React from "react";
import RoleForm from "./RoleForm";
import {
  useRoleFormQuery,
  RoleConnection,
  useUpsertRoleMutation,
} from "../../../../generated/dashboard/graphqlSchema";
import { RoleFormValues } from "./types";
import { useDispatchContext } from "../../../MessageProvider";
import { useHandleLinkClick } from "../../../../common/utilities/handleLinkClick";
import { parse } from "../../../../common/utilities/queryString";

interface RoleFormContainerProps {
  match: {
    params: {
      role_id?: string;
    };
  };
  onSuccess?: () => void;
  isClone?: boolean;
}

function RoleFormContainer({
  match: {
    params: { role_id: roleId },
  },
  onSuccess,
  isClone,
}: RoleFormContainerProps) {
  const handleLinkClick = useHandleLinkClick();
  const { dispatchSuccess, dispatchError } = useDispatchContext();

  const { role_id: urlRoleId } = parse(window.location.search) as {
    role_id?: string;
  };
  const fetchedRoleId = roleId || urlRoleId;
  const fromCloneAction = Boolean(urlRoleId) || isClone;

  const { data, loading, error } = useRoleFormQuery({
    variables: {
      id: fetchedRoleId || "",
      fetchRole: Boolean(fetchedRoleId),
    },
    notifyOnNetworkStatusChange: true,
    fetchPolicy: "network-only",
  });
  const [upsertRole] = useUpsertRoleMutation({
    update(cache, { data: roleData }) {
      cache.modify({
        id: "ROOT_QUERY",
        fields: {
          roles(roleRef: RoleConnection) {
            return {
              ...roleRef,
              edges: [
                {
                  __typename: "RoleEdge",
                  node: {
                    id: "id",
                    ...roleData?.upsertRole?.role,
                  },
                },
                ...roleRef.edges,
              ],
            };
          },
        },
      });
    },
  });

  if (!data || loading || error) {
    return null;
  }

  const handleUpsertRole = (values: RoleFormValues) => {
    const role = {
      id: isClone ? undefined : roleId,
      name: values.name,
      description: values.description,
      permissionSetIds: values.permissionSetIds,
    };

    upsertRole({
      variables: {
        input: { input: role },
      },
    })
      .then(({ data: mutationData }) => {
        if (mutationData?.upsertRole?.errors.length) {
          dispatchError(mutationData?.upsertRole?.errors.toString());
        } else if (onSuccess) {
          onSuccess();
          dispatchSuccess(roleId ? "Role Updated" : "Role Created");
        } else if (mutationData?.upsertRole?.role) {
          handleLinkClick(
            `/settings/user_management/roles/${mutationData.upsertRole.role.id}`,
          );
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const permissionSetOptions =
    data.permissionSetsUnpaginated.map(({ id, name }) => ({
      value: id,
      label: name,
    })) || [];
  if (!fetchedRoleId) {
    const initialValues = {
      name: "",
      description: "",
      permissionSetIds: [],
    };
    return (
      <RoleForm
        permissionSetOptions={permissionSetOptions}
        submitMutation={handleUpsertRole}
        initialValues={initialValues}
      />
    );
  }

  const initialValues = {
    name: fromCloneAction
      ? `${data.role?.name ?? ""} COPY`
      : data.role?.name ?? "",
    description: data.role?.description ?? "",
    permissionSetIds: data.role?.permissionSets.map((ps) => ps.id) || [],
  };

  return (
    <RoleForm
      submitMutation={handleUpsertRole}
      initialValues={initialValues}
      roleId={fromCloneAction ? undefined : fetchedRoleId}
      isClone={fromCloneAction}
      permissionSetOptions={permissionSetOptions}
    />
  );
}

export default RoleFormContainer;
