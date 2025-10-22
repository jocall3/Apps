import React from "react";
import { cn } from "~/common/utilities/cn";
import {
  ButtonClickEventTypes,
  Clickable,
  Icon,
  type IconProps,
} from "../../../common/ui-components";
import { LedgerPlan } from "../../../ledger_onboarding/constants/LedgerDetailsConstants";
import { trackActionClicked } from "../../../common/utilities/trackEvent";
import {
  GETTING_STARTED_ACTIONS,
  CTA_TYPE,
} from "../../../common/constants/analytics";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

interface LedgerTutorialCardProps {
  iconName: IconProps["iconName"];
  title: string;
  body: string;
  ledgerPlan: LedgerPlan;
}

function LedgerTutorialCard({
  iconName,
  title,
  body,
  ledgerPlan,
}: LedgerTutorialCardProps) {
  let actionName: string;

  switch (ledgerPlan) {
    case LedgerPlan.Marketplace:
      actionName = GETTING_STARTED_ACTIONS.BUILD_MARKETPLACE_LEDGER;
      break;
    case LedgerPlan.Wallet:
    default:
      actionName = GETTING_STARTED_ACTIONS.BUILD_WALLET_LEDGER;
  }

  const handleClick = (event: ButtonClickEventTypes) => {
    trackActionClicked(null, actionName, {
      cta_type: CTA_TYPE.CARD,
      text: title,
    });

    handleLinkClick(`/ledger_onboarding/overview?plan=${ledgerPlan}`, event);
  };

  const circleBorderClassNames =
    "rounded-full border-2 border-gray-100 flex justify-center items-center";
  const circledIcon = (
    <div className="flex h-full">
      <div className={cn("h-12 w-12", circleBorderClassNames)}>
        <div className={cn("h-10 w-10", circleBorderClassNames)}>
          <Icon
            className="text-gray-500"
            iconName={iconName}
            size="s"
            color="currentColor"
          />
        </div>
      </div>
    </div>
  );

  return (
    <Clickable onClick={handleClick}>
      <div className="flex items-center rounded border border-gray-100 p-4 hover:bg-gray-50">
        {circledIcon}
        <div className="relative h-full w-full flex-col pl-3">
          <div className="text-m pb-1 font-medium">{title}</div>
          <div className="text-xs text-gray-400">{body}</div>
        </div>
        <Icon
          className="ml-2 text-gray-400"
          iconName="arrow_forward"
          size="s"
          color="currentColor"
        />
      </div>
    </Clickable>
  );
}

export default LedgerTutorialCard;
