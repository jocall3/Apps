import React from "react";
import { Button } from "../../common/ui-components";
import { useUpdateGhostMutation } from "../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../common/utilities/useErrorBanner";

const GHOSTING_ERROR =
  "Sorry but ghosting failed. Ensure you have Engineering On-Call (AWS) access and try logging in again.";

export enum GhostRedirectUrl {
  Home = "/",
  OperationsHub = "/operations",
}

interface GhostAsOrganizationButtonProps {
  organizationId: string;
  buttonText: string;
  redirectUrl?: GhostRedirectUrl;
  tooltipText?: string;
}

function GhostAsOrganizationButton({
  organizationId,
  buttonText,
  redirectUrl = GhostRedirectUrl.Home,
  tooltipText,
}: GhostAsOrganizationButtonProps) {
  const flashError = useErrorBanner();
  const [updateGhost] = useUpdateGhostMutation();

  const ghostAsOrganization = () => {
    updateGhost({
      variables: {
        input: {
          id: organizationId,
          ghosting: true,
        },
      },
    })
      .then((response) => {
        const { errors = [] } = response.data?.updateGhost || {};
        if (errors.length) {
          flashError(errors.toString());
        } else {
          window.location.href = redirectUrl;
        }
      })
      .catch(() => flashError(GHOSTING_ERROR));
  };

  return (
    <Button
      buttonType="primary"
      title={tooltipText}
      onClick={(e) => {
        e.stopPropagation();
        ghostAsOrganization();
      }}
    >
      {buttonText}
    </Button>
  );
}

export default GhostAsOrganizationButton;
