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
import { ButtonType } from "../../../common/ui-components/Button/Button";

function PaymentsGettingStarted() {
  const baseIconProps = {
    size: "m" as IconSize,
    color: colors.blue["500"],
  };

  const cards = [
    <ResourceCard
      icon={<Icon iconName="multi_direction_diagonal" {...baseIconProps} />}
      title="Custom payment flows"
    >
      <span className="text-xs text-gray-500">
        Easy set up payments tailored to your product
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="visible" {...baseIconProps} />}
      title="Returns with full visibility"
    >
      <span className="text-xs text-gray-500">
        Track and link returns automatically, in real time, using our webhooks
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="receipt" {...baseIconProps} />}
      title="Live payment status updates"
    >
      <span className="text-xs text-gray-500">
        Webhooks and email alerts provide complete visibility
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="money_vs" {...baseIconProps} />}
      title="Easy one-time payments"
    >
      <span className="text-xs text-gray-500">
        Create payments on the web with templates, scheduling, and CSVs
      </span>
    </ResourceCard>,
  ];

  const scheduleCallButtonText = "Schedule a Call";

  const ctaButtons = [
    <Button
      fullWidth
      onClick={() => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.SCHEDULE_A_CALL, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "secondary" as ButtonType,
          text: scheduleCallButtonText,
        });

        window.location.href = "/getting_started/payments/schedule_a_call";
      }}
    >
      {scheduleCallButtonText}
    </Button>,
  ];

  return (
    <GettingStartedPage
      iconName="museum"
      title="Automate your payments from initiation to reconciliation"
      subtitle={
        <div className="mx-3">
          Send, receive, and reconcile payments over ACH, Wires, RTP and more on
          one platform
        </div>
      }
      cards={cards}
      ctaButtons={ctaButtons}
      productPrompt="Not sure if our Payments products are right for you?"
      sandboxLinkText="Test Payments in Sandbox"
      sandboxLink="/payment_orders"
    />
  );
}

export default PaymentsGettingStarted;
