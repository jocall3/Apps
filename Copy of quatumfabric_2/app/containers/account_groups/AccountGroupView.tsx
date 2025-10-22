import React, { useState } from "react";
import {
  Heading,
  Button,
  Icon,
  PageHeader,
  BadgeAction,
  Badge,
  BadgeType,
  ConfirmModal,
  ButtonClickEventTypes,
} from "../../../common/ui-components";
import EntityTableView from "../../components/EntityTableView";
import {
  useAccountGroupViewQuery,
  InternalAccount,
  useDeleteAccountGroupMutation,
} from "../../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../../common/utilities/useErrorBanner";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import trackEvent from "../../../common/utilities/trackEvent";
import { ACCOUNT_GROUP_ACTIONS } from "../../../common/constants/analytics";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

interface AccountGroupViewProps {
  match: {
    params: {
      account_group_id: string;
    };
  };
}

const PER_PAGE = 25;

export default function AccountGroupView({
  match: {
    params: { account_group_id: accountGroupId },
  },
}: AccountGroupViewProps) {
  const { data, loading, error, refetch } = useAccountGroupViewQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      id: accountGroupId,
      first: PER_PAGE,
    },
  });

  const accountGroup =
    loading || !data || error ? undefined : data.accountGroup;

  const internalAccounts = accountGroup?.internalAccounts?.edges || [];
  const [deleteAccountGroup] = useDeleteAccountGroupMutation();
  const [deleteModal, setDeleteModal] = useState(false);
  const flashError = useErrorBanner();

  const onSubmit = () => {
    deleteAccountGroup({
      variables: {
        input: {
          id: accountGroupId,
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.deleteAccountGroup?.errors?.length) {
          flashError(response?.deleteAccountGroup?.errors.join(", "));
        } else {
          window.location.href = `/settings/account_groups`;
        }
      })
      .catch(() => flashError("An error occurred"));
  };

  const actionBadge = () => {
    const actions: Array<BadgeAction> = [];
    if (accountGroup) {
      actions.push({
        label: "Edit",
        onClick: (event: ButtonClickEventTypes) => {
          trackEvent(
            null,
            ACCOUNT_GROUP_ACTIONS.CREATE_NEW_ACCOUNT_GROUP_CLICKED,
          );
          handleLinkClick(
            `/settings/account_groups/${accountGroup?.id}/edit`,
            event,
          );
        },
      });
    }
    actions.push({
      label: "Delete",
      onClick: () => {
        setDeleteModal(true);
      },
      type: "danger",
    });
    return <Badge text="Actions" type={BadgeType.Cool} actions={actions} />;
  };

  const crumbs = [
    { name: "Account Groups", path: "/settings/account_groups" },
    { name: accountGroup?.name ?? "Account Group" },
  ];

  const handleRefetch = async (options: {
    cursorPaginationParams: CursorPaginationInput;
  }) => {
    const { cursorPaginationParams } = options;

    await refetch({
      id: accountGroupId,
      ...cursorPaginationParams,
    });
  };

  return (
    <PageHeader
      title={accountGroup?.name ?? "Account Group"}
      loading={loading}
      crumbs={crumbs}
      action={actionBadge()}
    >
      <ConfirmModal
        title="Delete Account Group"
        isOpen={deleteModal}
        setIsOpen={() => {
          setDeleteModal(false);
        }}
        confirmText="Delete Account Group"
        confirmType="delete"
        onConfirm={onSubmit}
      >
        Are you sure you want to delete this account group? You cannot recover
        this account group once deleted.
      </ConfirmModal>
      {(loading || internalAccounts.length > 0) && (
        <EntityTableView
          data={internalAccounts.map((ia) => ia.node) as InternalAccount[]}
          loading={loading}
          resource="internal_account"
          dataMapping={{
            id: "ID",
            longName: "Name",
            prettyAvailableAmount: "Available Balance",
          }}
          onQueryArgChange={handleRefetch}
          cursorPagination={accountGroup?.internalAccounts?.pageInfo}
          defaultPerPage={PER_PAGE}
        />
      )}
      {!loading && internalAccounts.length === 0 && (
        <div
          style={{ background: "#fcfcfd" }}
          className="flex flex-col items-center justify-center p-6"
        >
          <Heading level="h2" className="mb-4">
            There are no accounts in this group yet.
          </Heading>
          <Button
            buttonType="primary"
            onClick={(event: ButtonClickEventTypes) =>
              accountGroup &&
              handleLinkClick(
                `/settings/account_groups/${accountGroup?.id}/edit`,
                event,
              )
            }
          >
            <Icon
              iconName="add"
              color="currentColor"
              className="mr-2 text-white"
            />
            Add Accounts
          </Button>
        </div>
      )}
    </PageHeader>
  );
}
