import React, { useState } from "react";
import { Button, ConfirmModal } from "../../common/ui-components";
import { useAdminOffboardOrganizationMutation } from "../../generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../MessageProvider";

interface OffboardOrganizationButtonProps {
  organizationId: string;
  organizationName: string;
  organizationLive: boolean;
}

function OffboardOrganizationButton({
  organizationId,
  organizationName,
  organizationLive,
}: OffboardOrganizationButtonProps) {
  const { dispatchSuccess, dispatchError } = useDispatchContext();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [adminOffboardOrganization, { loading: isOffboarding }] =
    useAdminOffboardOrganizationMutation();

  const handleOffboardOrganization = () => {
    adminOffboardOrganization({
      variables: { input: { organizationId } },
    })
      .then((result) => {
        if (result.errors) {
          dispatchError("Organization was not successfully offboarded.");
        } else {
          window.location.href = "/admin/organizations";
          dispatchSuccess("Organization successfully offboarded.");
        }
      })
      .catch((err: Error) => {
        dispatchError(err.message);
      })
      .finally(() => setIsModalOpen(false));
  };
  return (
    <>
      <ConfirmModal
        isOpen={isModalOpen}
        setIsOpen={setIsModalOpen}
        title={`Are you sure you want to offboard ${
          organizationName ?? "this organization"
        }?`}
        confirmDisabled={isOffboarding}
        onConfirm={handleOffboardOrganization}
      >
        This action will remove connections to all banks, deactivate all
        products, deactivate any live mode API keys, and revoke organization
        live mode. This action is irreversible.
      </ConfirmModal>
      {organizationLive && (
        <Button
          buttonType="destructive"
          onClick={() => setIsModalOpen(true)}
          disabled={isOffboarding}
        >
          Offboard {organizationName}
        </Button>
      )}
    </>
  );
}

export default OffboardOrganizationButton;
