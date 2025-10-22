import React, { useState } from "react";
import { useReadLiveMode } from "~/common/utilities/useReadLiveMode";
import GettingStartedPage from "./GettingStartedPage";
import ResourceCard from "./ResourceCard";
import CreateVirtualAccountModal from "../virtual_account_form/CreateVirtualAccountModal";
import colors from "../../../common/styles/colors";
import { Button, Icon } from "../../../common/ui-components";
import { IconSize } from "../../../common/ui-components/Icon/Icon";
import { trackActionClicked } from "../../../common/utilities/trackEvent";
import {
  CTA_TYPE,
  GETTING_STARTED_ACTIONS,
} from "../../../common/constants/analytics";
import {
  ButtonClickEventTypes,
  ButtonType,
} from "../../../common/ui-components/Button/Button";
import {
  useVirtualAccountsGettingStartedQuery,
  Product__TypeEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

function VirtualAccountsGettingStarted() {
  const [isVACreationModalOpen, setIsVACreationModalOpen] =
    useState<boolean>(false);
  const isLiveMode = useReadLiveMode();

  const { data } = useVirtualAccountsGettingStartedQuery();

  const virtualAccountsActivated = () =>
    data?.products.edges.some(
      ({ node }) => node.productType === Product__TypeEnum.VirtualAccounts,
    );

  const baseIconProps = {
    size: "m" as IconSize,
    color: colors.blue["500"],
  };

  const cards = [
    <ResourceCard
      icon={<Icon iconName="sync" {...baseIconProps} />}
      title="Create and assign automatically"
    >
      <span className="text-xs text-gray-500">
        Issue VA’s to users, invoices, and more from your product with our API
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="document_text" {...baseIconProps} />}
      title="Details on every payment"
    >
      <span className="text-xs text-gray-500">
        Each payment includes bank data essential for reconciliation
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="notebook_bookmarked" {...baseIconProps} />}
      title="Manage returns easily"
    >
      <span className="text-xs text-gray-500">
        Create and reconcile returns against payments through the API or web app
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="code" {...baseIconProps} />}
      title="One API, so many ways to pay"
    >
      <span className="text-xs text-gray-500">
        Receive payments to VA’s over ACH, Wire, and RTP through one integration
      </span>
    </ResourceCard>,
  ];

  const apiDocsButtonText = "Virtual Accounts API Docs";
  const scheduleCallButtonText = "Schedule a call";
  const createVirtualAccountButtonText = "Create a virtual account";
  const scheduleCallButton = (
    <Button
      fullWidth
      buttonType="primary"
      onClick={(event: ButtonClickEventTypes) => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.SCHEDULE_A_CALL, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "primary" as ButtonType,
          text: scheduleCallButtonText,
        });

        handleLinkClick(
          "/getting_started/virtual_accounts/schedule_a_call",
          event,
        );
      }}
    >
      {scheduleCallButtonText}
    </Button>
  );

  const createVirtualAccountButton = (
    <Button
      fullWidth
      buttonType="primary"
      onClick={() => setIsVACreationModalOpen(true)}
    >
      {createVirtualAccountButtonText}
    </Button>
  );

  const ctaButtons = [
    <Button
      fullWidth
      onClick={() => {
        trackActionClicked(
          null,
          GETTING_STARTED_ACTIONS.VIEW_VIRTUAL_ACCOUNTS_DOCS,
          {
            cta_type: CTA_TYPE.BUTTON,
            cta_priority: "secondary" as ButtonType,
            text: apiDocsButtonText,
          },
        );

        window.open(
          "https://docs.moderntreasury.com/docs/virtual-accounts",
          "_blank",
        );
      }}
    >
      {apiDocsButtonText}
    </Button>,
    virtualAccountsActivated()
      ? createVirtualAccountButton
      : scheduleCallButton,
  ];

  const productPrompt = isLiveMode
    ? "Not sure if our Virtual Accounts are right for you?"
    : "";
  const sandboxLinkText = isLiveMode ? "Test Virtual Accounts in Sandbox" : "";

  return (
    <div>
      {isVACreationModalOpen && (
        <CreateVirtualAccountModal setIsOpen={setIsVACreationModalOpen} />
      )}
      <GettingStartedPage
        iconName="mt_virtual_accounts"
        title={
          <div className="mx-1">
            Automatic attribution for inbound fund flows
          </div>
        }
        subtitle="Create and manage virtual accounts within your bank accounts via a simple API and web app."
        cards={cards}
        ctaButtons={ctaButtons}
        productPrompt={productPrompt}
        sandboxLinkText={sandboxLinkText}
        sandboxLink="/virtual_accounts"
      />
    </div>
  );
}

export default VirtualAccountsGettingStarted;
