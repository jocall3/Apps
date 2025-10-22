import React from "react";
import GettingStartedPage from "./GettingStartedPage";
import ResourceCard from "./ResourceCard";
import colors from "../../../common/styles/colors";
import { Button, Icon } from "../../../common/ui-components";
import { IconSize } from "../../../common/ui-components/Icon/Icon";
import { trackActionClicked } from "../../../common/utilities/trackEvent";
import {
  GETTING_STARTED_ACTIONS,
  CTA_TYPE,
} from "../../../common/constants/analytics";
import {
  ButtonClickEventTypes,
  ButtonType,
} from "../../../common/ui-components/Button/Button";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

function ComplianceGettingStarted() {
  const baseIconProps = {
    size: "m" as IconSize,
    color: colors.blue["500"],
  };

  const cards = [
    <ResourceCard
      icon={<Icon iconName="credit_cards" {...baseIconProps} />}
      title="Integrated with payments"
    >
      <span className="text-xs text-gray-500">
        Avoid managing disparate solutions for compliance, fraud, and payments
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="security" {...baseIconProps} />}
      title="Comply with AML regulations"
    >
      <span className="text-xs text-gray-500">
        Stay compliant with our KYC and transaction monitoring features
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="fingerprint" {...baseIconProps} />}
      title="Minimize fraud"
    >
      <span className="text-xs text-gray-500">
        Transaction monitoring on payments to catch suspicious behavior
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="contacts" {...baseIconProps} />}
      title="Streamline manual reviews"
    >
      <span className="text-xs text-gray-500">
        Make decisions faster with flexible case management workflows
      </span>
    </ResourceCard>,
  ];

  const apiDocsButtonText = "Compliance API Docs";
  const requestAccessButtonText = "Schedule a Call";

  const ctaButtons = [
    <Button
      fullWidth
      onClick={() => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.VIEW_COMPLIANCE_DOCS, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "secondary" as ButtonType,
          text: apiDocsButtonText,
        });

        window.open(
          "https://docs.moderntreasury.com/docs/onboarding-users",
          "_blank",
        );
      }}
    >
      {apiDocsButtonText}
    </Button>,
    <Button
      buttonType="primary"
      fullWidth
      onClick={(event: ButtonClickEventTypes) => {
        trackActionClicked(
          null,
          GETTING_STARTED_ACTIONS.REQUEST_ACCESS_COMPLIANCE,
          {
            cta_type: CTA_TYPE.BUTTON,
            cta_priority: "primary" as ButtonType,
            text: requestAccessButtonText,
          },
        );

        handleLinkClick("/getting_started/compliance/schedule_a_call", event);
      }}
    >
      {requestAccessButtonText}
    </Button>,
  ];

  return (
    <GettingStartedPage
      iconName="security_on"
      title={
        <div className="mx-5">
          Out-of-the-box compliance and fraud solutions
        </div>
      }
      subtitle="Get to market faster with AML compliance and fraud prevention built into payments from day one."
      cards={cards}
      ctaButtons={ctaButtons}
      productPrompt="Curious to explore Compliance?"
      sandboxLinkText="Test Compliance in Sandbox"
      sandboxLink="/compliance/cases"
    />
  );
}

export default ComplianceGettingStarted;
