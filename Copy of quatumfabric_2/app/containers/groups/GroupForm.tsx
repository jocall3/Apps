import React, { useState, useEffect } from "react";
import { isEqual } from "lodash";
import ReactTooltip from "react-tooltip";
import { connect } from "react-redux";
import filter from "lodash/filter";
import isNil from "lodash/isNil";
import ProposedChangeNotice from "~/app/components/ProposedChangeNotice";
import { updateGroup } from "../../actions";
import AcccountsPermissionSelector from "../roles/AccountPermissionsTable";
import GlobalPermissionsTable from "../roles/GlobalPermissionsTable";
import AdminToolsPermissionsTable from "../roles/AdminToolsPermissionsTable";
import ReduxCheckbox from "../../../common/deprecated_redux/ReduxCheckbox";
import ReduxInputField from "../../../common/deprecated_redux/ReduxInputField";
import ReduxTextarea from "../../../common/deprecated_redux/ReduxTextarea";
import {
  Button,
  ConfirmModal,
  Heading,
  Icon,
  Layout,
  MTContainer,
} from "../../../common/ui-components";
import {
  GroupFormDeprecatedQuery,
  ProposedChange,
  useDeleteGroupMutation,
  useGroupFormDeprecatedQuery,
} from "../../../generated/dashboard/graphqlSchema";
import NotFound from "../../../errors/components/NotFound";
import Gon from "../../../common/utilities/gon";
import {
  DispatchMessageFnType,
  useDispatchContext,
} from "../../MessageProvider";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

type GroupFormProps = {
  match: {
    params: { group_id: string };
  };
  updateGroup: (
    id: string,
    data: Record<string, unknown>,
    dispatchSuccess: DispatchMessageFnType["dispatchSuccess"],
    dispatchError: DispatchMessageFnType["dispatchError"],
  ) => void;
};

type GroupFormStateObject = {
  name: string;
  description: string;
  userIds: string[];
  roles: string[];
  editable: boolean;
  groupId: string;
};

function renderUserCheckboxes(
  users: GroupFormDeprecatedQuery["usersUnpaginated"],
  canEditGroups: boolean,
  userIds: string[],
  onUserToggle: (e: React.ChangeEvent<HTMLInputElement>) => void,
  scimActive: boolean,
) {
  return Object.values(users).map((user) => (
    <div key={user.id} className="index-table-row">
      <div className="table-entry">{user.name || user.email}</div>
      <div className="mr-6 mt-2 flex">
        <ReduxCheckbox
          name={`checkbox${user.id}`}
          key={user.id}
          id={user.id}
          input={{
            onChange: onUserToggle,
            checked: userIds.includes(user.id),
          }}
          labelClasses="form-label-light"
          disabled={!canEditGroups || scimActive}
        />
      </div>
    </div>
  ));
}

function disabledDirectoryText() {
  return (
    <div className="-mt-3 mb-3 text-xs">
      Group is from directory sync and cannot be edited.
    </div>
  );
}

function GroupForm({
  match: {
    params: { group_id: groupId },
  },
  updateGroup: updateGroupFunc,
}: GroupFormProps) {
  const {
    ui: { canEditGroups = false },
  } = Gon.gon;
  const [state, setState] = useState<GroupFormStateObject>(() => {
    const name = "";
    const description = "";
    const userIds = [];
    const roles = [];
    const editable = true;

    return {
      groupId,
      name,
      description,
      userIds,
      roles,
      editable,
    };
  });
  const [showReviewNeeded, setShowReviewNeeded] = useState(false);
  const { dispatchSuccess, dispatchError } = useDispatchContext();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [removedUsers, setRemovedUsers] = useState(new Set());
  const [deleteGroup] = useDeleteGroupMutation();
  const [accountPermissionRemoved, setAccountPermissionRemoved] =
    useState(false);
  const { data, loading, error } = useGroupFormDeprecatedQuery({
    variables: {
      groupId,
      isEditing: !!groupId,
    },
  });

  useEffect(() => {
    setState((s) => {
      // Typescript is not smart enough to recognize that `data.group`
      // is not nullish if you put this if statement outside setState
      if (data && data.group) {
        return {
          ...s,
          userIds: data.group.userIds,
          roles: data.group.deprecatedRoles,
          description: data.group.description ?? "",
          name: data.group.name,
          editable: !data.group.default,
        };
      }
      return s;
    });
  }, [data]);

  useEffect(() => {
    if (!loading && data && data.group) {
      const initialGroup = {
        groupId,
        userIds: data.group.userIds,
        roles: data.group.deprecatedRoles,
        description: data.group.description ?? "",
        name: data.group.name,
        editable: !data.group.default,
      };
      const compactedRolesState = {
        ...state,
        roles: state.roles.filter((role) => role.split(":")[1] !== "none"),
      };
      if (!isEqual(initialGroup, compactedRolesState)) {
        setShowReviewNeeded(true);
      } else {
        setShowReviewNeeded(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (loading || error) {
    return null;
  }
  if (!data?.group && groupId) {
    return (
      <NotFound
        message="Unable to find Role."
        subtext="We can't find the page you are looking for."
      />
    );
  }
  const canEditRoleLabels =
    canEditGroups && state.editable && !data?.currentOrganization.scimActive;

  const canEditRoleUsers =
    canEditGroups && !data?.currentOrganization.scimActive;

  const canEditRolePermissions = canEditGroups && state.editable;

  const isAdminOrg = !!data?.currentOrganization.admin;

  const canEditAdminToolsRolePermissions = canEditRolePermissions && isAdminOrg;

  const creatingNewRole = !state.groupId;

  const canDeleteGroups = canEditGroups && !!data?.group?.deletable;

  const proposedChange = data?.group?.proposedChange as ProposedChange;

  const adminApprovalEnabled =
    data?.currentOrganization.adminApprovalRuleEnabled ?? false;

  const hasProposedChange = adminApprovalEnabled && !!proposedChange;

  function onUserToggle(e: React.ChangeEvent<HTMLInputElement>) {
    const clickedId = e.target.id;

    setState(() => {
      const { userIds } = state;
      const checked = !userIds.includes(clickedId);
      if (checked) {
        return { ...state, userIds: [...state.userIds, clickedId] };
      }
      if (checked) {
        removedUsers.delete(clickedId);
        setRemovedUsers(removedUsers);
      } else {
        removedUsers.add(clickedId);
        setRemovedUsers(removedUsers);
      }
      const newUserIds = filter(state.userIds, (id) => id !== clickedId);
      return { ...state, userIds: newUserIds };
    });
  }

  function onRoleSelect(prefix: string, newRole: string) {
    setState(() => {
      const filteredRoles = filter(state.roles, (id) => !id.includes(prefix));
      return { ...state, roles: [...filteredRoles, newRole] };
    });
  }

  function onAccountPermissionSelect(newRole: string) {
    const parts = newRole.split(":");

    setState(() => {
      let baseRoles = state.roles;

      if (
        ["accounts:none", "accounts:read", "accounts:manage"].includes(newRole)
      ) {
        baseRoles = baseRoles.filter((role) => !role.startsWith("accounts:"));
      } else if (newRole === "accounts:partial") {
        // clear previous global account permissions, retain any account specific roles
        baseRoles = baseRoles.filter(
          (role) =>
            !(role.startsWith("accounts:") && role.split(":").length === 2),
        );
      } else {
        // remove old account specific permission
        baseRoles = baseRoles.filter((role) => !role.includes(parts[2]));
      }

      if (newRole.startsWith("accounts:none")) {
        setAccountPermissionRemoved(true);
      }

      return { ...state, roles: [...baseRoles, newRole] };
    });
  }

  function onSubmit() {
    const { userIds, roles, name, description } = state;

    const values = {
      user_ids: userIds,
      roles,
      name,
      description,
    };

    updateGroupFunc(groupId, values, dispatchSuccess, dispatchError);
  }

  function onDelete() {
    void deleteGroup({
      variables: {
        input: {
          id: groupId,
        },
      },
    }).then((response) => {
      const { errors = [] } = response.data?.deleteGroup ?? {};
      if (errors.length) {
        dispatchError(errors.toString());
      } else {
        window.location.href = "/settings/roles";
        dispatchSuccess("Role Successfully Deleted");
      }
    });
  }

  function onNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value;
    setState({ ...state, name });
  }

  function onDescriptionChange(e: React.ChangeEvent<HTMLInputElement>) {
    const description = e.target.value;
    setState({ ...state, description });
  }

  function headerText() {
    if (!state.groupId) {
      return "New Role";
    }

    if (canEditGroups) {
      return "Update Role";
    }

    return "View Role";
  }

  function handleSubmit() {
    if (
      state.groupId &&
      (removedUsers.size !== 0 || accountPermissionRemoved)
    ) {
      setIsConfirmOpen(true);
    } else {
      onSubmit();
    }
  }

  return (
    <PageHeader
      crumbs={[{ name: "Roles", path: "/settings/roles" }]}
      title={headerText()}
      action={
        <div className="flex gap-4">
          <Button
            buttonType="link"
            onClick={() => {
              if (groupId) {
                window.location.pathname = `/settings/roles/${groupId}`;
              } else {
                window.location.pathname = `/settings/roles`;
              }
            }}
          >
            Cancel
          </Button>
          {canEditGroups && (
            <Button
              buttonType="primary"
              onClick={handleSubmit}
              disabled={
                isNil(state.name) ||
                hasProposedChange ||
                (creatingNewRole && data?.currentOrganization.scimActive)
              }
            >
              {creatingNewRole ? "Create" : "Update"}
            </Button>
          )}
          {canDeleteGroups && (
            <Button
              buttonType="destructive"
              onClick={() => setIsDeleteOpen(true)}
              disabled={hasProposedChange}
            >
              Delete
            </Button>
          )}
        </div>
      }
    >
      <Layout
        primaryContent={
          <form className="form-create">
            <div className="form-section group-detail-form-section">
              <Heading level="h2" size="m" className="mb-2 font-medium">
                Name
              </Heading>
              <div className="form-row form-row-full flex">
                <ReduxInputField
                  required
                  input={{
                    onChange: onNameChange,
                    value: state.name,
                    name: "name",
                  }}
                  disabled={!canEditRoleLabels}
                />
              </div>
              {data?.group?.createdFromDirectory && disabledDirectoryText()}
              <Heading level="h2" size="m" className="mb-2 font-medium">
                Description
              </Heading>
              <div className="form-row form-row-full flex">
                <ReduxTextarea
                  optionalLabel="Optional"
                  input={{
                    onChange: onDescriptionChange,
                    value: state.description,
                    name: "description",
                  }}
                  disabled={!canEditRoleLabels}
                />
              </div>
            </div>
            {data?.group?.createdFromDirectory && disabledDirectoryText()}

            <div className="form-section">
              {isAdminOrg && (
                <div className="mb-4 border-b border-[#e4e8ed]">
                  <div className="flex items-center">
                    <Heading level="h2" size="m" className="mb-2 font-medium">
                      <Icon iconName="key" size="s" />
                      Admin Tools Permissions
                    </Heading>
                  </div>
                  <div className="index-table table-permissions table w-full">
                    <div className="table-body">
                      <AdminToolsPermissionsTable
                        roles={state.roles}
                        onRolesSelect={onRoleSelect}
                        canEditAdminToolsRoles={
                          !hasProposedChange && canEditAdminToolsRolePermissions
                        }
                      />
                    </div>
                  </div>
                </div>
              )}
              <Heading level="h2" size="m" className="mb-2 font-medium">
                Permissions
              </Heading>
              <ReactTooltip
                multiline
                data-place="top"
                data-type="dark"
                data-effect="float"
              />
              <div className="index-table table-permissions table w-full">
                <div className="table-body">
                  <GlobalPermissionsTable
                    roles={state.roles}
                    onRoleSelect={onRoleSelect}
                    canEditGroup={!hasProposedChange && canEditRolePermissions}
                  />
                  <AcccountsPermissionSelector
                    roles={state.roles}
                    onAccountRoleSelect={onAccountPermissionSelect}
                    internalAccounts={data?.safeInternalAccounts ?? []}
                    canEditGroup={!hasProposedChange && canEditRolePermissions}
                  />
                </div>
              </div>
            </div>

            <div className="form-section">
              <Heading level="h2" size="m" className="mb-2 font-medium">
                Users
              </Heading>
              {data?.group?.createdFromDirectory && disabledDirectoryText()}

              <div className="index-table table-permissions table w-full">
                <div className="table-head">
                  <div className="header-row index-table-row">
                    <div className="table-entry">Name</div>
                    {!data?.group?.createdFromDirectory && (
                      <div className="table-entry table-entry-right-align">
                        Give Permissions
                      </div>
                    )}
                  </div>
                </div>

                <div className="table-body">
                  {renderUserCheckboxes(
                    data?.usersUnpaginated ?? [],
                    canEditRoleUsers,
                    state.userIds,
                    onUserToggle,
                    data?.currentOrganization.scimActive ?? false,
                  )}
                </div>
              </div>
            </div>

            <ConfirmModal
              title="Confirm Permissions"
              isOpen={isConfirmOpen}
              setIsOpen={setIsConfirmOpen}
              onConfirm={onSubmit}
              confirmText="Update Permissions"
              cancelText="Back"
            >
              <div>
                Removing access to internal accounts will result in reports
                becoming inaccessible if the owners no longer have access to the
                accounts. Are you sure you want to update permissions?
              </div>
            </ConfirmModal>

            <ConfirmModal
              title="Confirm Rules and Notification Groups"
              isOpen={isDeleteOpen}
              setIsOpen={setIsDeleteOpen}
              onConfirm={onDelete}
              confirmText="Delete Group"
              cancelText="Back"
              confirmType="delete"
            >
              <div>
                Deleting this role will also delete all rules and notification
                roles that depend on the sole existence of this role. Rules with
                multiple approvers will continue to exist as long as one of
                those roles are not deleted. Are you sure you want to delete
                this role? For more information, see our{" "}
                <a
                  href="https://docs.moderntreasury.com/docs/managing-your-organizations-roles"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  SCIM setup guide.
                </a>
              </div>
            </ConfirmModal>
          </form>
        }
        secondaryContent={
          <div>
            {adminApprovalEnabled && (proposedChange || showReviewNeeded) && (
              <MTContainer>
                <ProposedChangeNotice
                  action={creatingNewRole ? "create" : "update"}
                  entityType="group"
                />
              </MTContainer>
            )}
          </div>
        }
      />
    </PageHeader>
  );
}

export default connect(null, { updateGroup })(GroupForm);
