import React, { SyntheticEvent, useState } from "react";
import _ from "lodash";
import {
  useUserInvitationsHomeQuery,
  useDeleteUserInvitationMutation,
  useResendUserInvitationMutation,
  UserInvitation,
  UserInvitationConnection,
} from "../../generated/dashboard/graphqlSchema";
import EntityTableView, { INITIAL_PAGINATION } from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import {
  BadgeAction,
  Button,
  ButtonClickEventTypes,
  ConfirmModal,
  DateTime,
} from "../../common/ui-components";
import {
  getUserInvitationSearchComponents,
  UserInvitationQueryFilter,
} from "../../common/search_components/userInvitationSearchComponents";
import { useDispatchContext } from "../MessageProvider";
import { handleLinkClick } from "../../common/utilities/handleLinkClick";

const MAPPING = {
  email: "Email",
  createdAt: "Sent On",
  expiresAt: "Expires On",
  status: "Status",
  actions: "Actions",
};

const STYLE_MAPPING = {
  actions: "!py-1",
};

const expired = (expiresAt: string) => new Date(expiresAt) <= new Date();

function UserInvitationsTableView({
  fromUserManagement,
}: {
  fromUserManagement?: boolean;
}) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [inviteToDelete, setInviteToDelete] = useState<UserInvitation | null>(
    null,
  );

  const [resendUserInvitation, { loading: resendMutationLoading }] =
    useResendUserInvitationMutation();
  const [deleteUserInvitation, { loading: deleteMutationLoading }] =
    useDeleteUserInvitationMutation({
      update(cache, { data }) {
        cache.modify({
          id: "ROOT_QUERY",
          fields: {
            userInvitations(
              userInvitationRefs: UserInvitationConnection,
              { readField },
            ) {
              return userInvitationRefs.edges.filter(
                (userInvitationRef) =>
                  data?.deleteUserInvitation?.userInvitation?.id !==
                  readField("id", userInvitationRef),
              );
            },
          },
        });
      },
    });
  const {
    loading,
    data,
    error: queryError,
    refetch,
  } = useUserInvitationsHomeQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      first: INITIAL_PAGINATION.perPage,
    },
  });

  const onResend = (id: string) => {
    resendUserInvitation({
      variables: { input: { id } },
    })
      .then((response) => {
        const errors = response.data?.resendUserInvitation?.errors ?? [];
        if (errors.length) {
          dispatchError(errors.toString());
        } else {
          dispatchSuccess("User Invite Resent");
        }
      })
      .catch((error: Error) => {
        dispatchError(error.message);
      });
  };

  const handleDeleteUserInvitation = () => {
    if (inviteToDelete) {
      const { id } = inviteToDelete;
      deleteUserInvitation({
        variables: { input: { id } },
      })
        .then((response) => {
          const errors = response?.data?.deleteUserInvitation?.errors ?? [];
          if (errors.length) {
            dispatchError(errors.toString());
          }
          setInviteToDelete(null);
        })
        .catch((error: Error) => {
          dispatchError(error.message);
        });
    }
  };

  const getActions = (node: UserInvitation, pending: boolean) => [
    {
      label: "Resend",
      onClick: () => onResend(node.id),
    },
    {
      label: "Edit",
      onClick: (event: ButtonClickEventTypes) => {
        handleLinkClick(
          fromUserManagement
            ? `/settings/user_management/user_invitations/${node.id}/edit`
            : `/settings/users/user_invitations/${node.id}/edit`,
          event,
        );
      },
    },
    ...(pending
      ? [
          {
            label: "Delete",
            onClick: () => setInviteToDelete(node),
            type: "danger",
          },
        ]
      : []),
  ];

  const invites =
    loading || !data || queryError
      ? []
      : data.userInvitations.edges.map(({ node }) => {
          const actions = getActions(
            node as UserInvitation,
            !expired(node.expiresAt),
          ) as BadgeAction[];
          return {
            ...node,
            createdAt: <DateTime timestamp={node.createdAt} />,
            expiresAt: <DateTime timestamp={node.expiresAt} />,
            status: expired(node.expiresAt) ? "Expired" : "Pending",
            actions: (
              <div className="flex items-center gap-1">
                {actions.map((a) => (
                  <Button
                    key={a.label}
                    disabled={resendMutationLoading || deleteMutationLoading}
                    onClick={(e: SyntheticEvent) => {
                      a.onClick();
                      e.stopPropagation();
                    }}
                  >
                    {a.label}
                  </Button>
                ))}
              </div>
            ),
          };
        });

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: UserInvitationQueryFilter;
  }) => {
    const { cursorPaginationParams, query } = options;
    await refetch({
      email: query.email,
      showExpired:
        typeof query.show_expired === "string"
          ? query.show_expired === "true"
          : query.show_expired,
      ...cursorPaginationParams,
    });
  };

  const searchComponents = getUserInvitationSearchComponents();

  const overrideRowLinkClickHandler = (url: string): void => {
    const urlEnd = _.takeRight(url.split("/"), 2).join("/");
    window.location.href = `/settings/user_management/user_invitations/${urlEnd}`;
  };

  return (
    <>
      <ConfirmModal
        isOpen={!!inviteToDelete}
        setIsOpen={(open: boolean) => {
          if (!open) {
            setInviteToDelete(null);
          }
        }}
        title={`Are you sure you want to delete ${
          inviteToDelete?.email ?? ""
        }?`}
        onConfirm={handleDeleteUserInvitation}
        confirmType="delete"
      />
      <EntityTableView
        data={invites}
        loading={loading}
        dataMapping={MAPPING}
        styleMapping={STYLE_MAPPING}
        overrideRowLinkClickHandler={
          fromUserManagement ? overrideRowLinkClickHandler : undefined
        }
        defaultSearchComponents={searchComponents.defaultComponents}
        onQueryArgChange={handleRefetch}
        cursorPagination={data?.userInvitations?.pageInfo}
      />
    </>
  );
}

export default UserInvitationsTableView;
