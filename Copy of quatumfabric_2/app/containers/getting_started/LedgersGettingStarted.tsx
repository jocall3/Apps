import React, { useState } from "react";
import useLedgersProductActive from "~/common/utilities/useLedgersProductActive";
import { handleLinkClick } from "~/common/utilities/handleLinkClick";
import GettingStartedPage from "./GettingStartedPage";
import ResourceCard from "./ResourceCard";
import LedgerTutorialCard from "./LedgerTutorialCard";
import colors from "../../../common/styles/colors";
import {
  Button,
  Clickable,
  Icon,
  ConfirmModal,
} from "../../../common/ui-components";
import { IconSize } from "../../../common/ui-components/Icon/Icon";
import { LedgerPlan } from "../../../ledger_onboarding/constants/LedgerDetailsConstants";
import { trackActionClicked } from "../../../common/utilities/trackEvent";
import {
  GETTING_STARTED_ACTIONS,
  CTA_TYPE,
} from "../../../common/constants/analytics";
import {
  ButtonClickEventTypes,
  ButtonType,
} from "../../../common/ui-components/Button/Button";

function LedgersGettingStarted() {
  const [isModelOpen, setIsModalOpen] = useState<boolean>(false);

  const { ledgersProductActive } = useLedgersProductActive();

  const baseIconProps = {
    size: "m" as IconSize,
    color: colors.blue["500"],
  };

  const cards = [
    <ResourceCard
      icon={<Icon iconName="museum" {...baseIconProps} />}
      title="Track at the source"
    >
      <span className="text-xs text-gray-500">
        Create entries from product flows the moment a transaction occurs
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="checkmark_circle" {...baseIconProps} />}
      title="Double-entry ledgering"
    >
      <span className="text-xs text-gray-500">
        Leverage double-entry to ensure consistency across all transactions
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="lock" {...baseIconProps} />}
      title="Maintain data integrity"
    >
      <span className="text-xs text-gray-500">
        Built-in immutability; transactions can’t be modified after posting
      </span>
    </ResourceCard>,
    <ResourceCard
      icon={<Icon iconName="credit_cards" {...baseIconProps} />}
      title="All currencies and methods"
    >
      <span className="text-xs text-gray-500">
        Link ledger transactions to reconciled payments and track balances
      </span>
    </ResourceCard>,
  ];

  const apiDocsButtonText = "Ledger API Docs";
  const buildLedgerButtonText = "Build a Ledger";
  const scheduleCallButtonText = "Schedule a call";

  const buildLedgerButton = (
    <Button
      buttonType="primary"
      fullWidth
      onClick={() => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.START_A_LEDGER, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "primary" as ButtonType,
          text: buildLedgerButtonText,
        });

        setIsModalOpen(true);
      }}
    >
      {buildLedgerButtonText}
    </Button>
  );

  const scheduleCallButton = (
    <Button
      buttonType="primary"
      fullWidth
      onClick={(event: ButtonClickEventTypes) => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.SCHEDULE_A_CALL, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "primary" as ButtonType,
          text: scheduleCallButtonText,
        });

        handleLinkClick("/getting_started/ledgers/schedule_a_call", event);
      }}
    >
      {scheduleCallButtonText}
    </Button>
  );

  const ctaButtons = [
    <Button
      fullWidth
      onClick={() => {
        trackActionClicked(null, GETTING_STARTED_ACTIONS.VIEW_LEDGERS_DOCS, {
          cta_type: CTA_TYPE.BUTTON,
          cta_priority: "secondary" as ButtonType,
          text: apiDocsButtonText,
        });

        window.open(
          "https://docs.moderntreasury.com/docs/ledgers-overview",
          "_blank",
        );
      }}
    >
      {apiDocsButtonText}
    </Button>,
    ledgersProductActive ? buildLedgerButton : scheduleCallButton,
  ];

  const skipTutorialText = "Skip the tutorial";
  const handleSkipTutorial = () => {
    trackActionClicked(null, GETTING_STARTED_ACTIONS.SKIP_LEDGER_TUTORIAL, {
      cta_type: CTA_TYPE.LINK,
      text: skipTutorialText,
    });

    window.location.href = "/ledgers";
  };

  return (
    <div>
      <GettingStartedPage
        iconName="book_opened"
        title="Your database for money movement"
        subtitle="A scalable source of truth for the transactions and balances in your platform."
        cards={cards}
        ctaButtons={ctaButtons}
        productPrompt="Not sure if our Ledger products are right for you?"
        sandboxLinkText="Test Ledgers in Sandbox"
        sandboxLink="/ledgers"
      />

      <ConfirmModal
        title="Build a Ledger"
        isOpen={isModelOpen}
        onConfirm={() => setIsModalOpen(false)}
        setIsOpen={() => setIsModalOpen(false)}
      >
        <div className="flex flex-col items-center">
          <div className="mb-6 w-full text-sm">
            Select a walkthrough to get started.
          </div>

          <div className="flex flex-col gap-6">
            <LedgerTutorialCard
              iconName="shop"
              title="Marketplace Ledger"
              body="This guide will go through building a marketplace like Airbnb where a guest can rent a property from a property owner."
              ledgerPlan={LedgerPlan.Marketplace}
            />
            <LedgerTutorialCard
              iconName="wallet"
              title="Digital Wallet Ledger"
              body="This guide will go through building a service called SendCash that allows users to deposit money and send it to their friends."
              ledgerPlan={LedgerPlan.Wallet}
            />
          </div>

          <Clickable onClick={handleSkipTutorial}>
            <div className="mb-2 mt-8 cursor-pointer text-sm hover:text-blue-500">
              {skipTutorialText}
            </div>
          </Clickable>
        </div>
      </ConfirmModal>
    </div>
  );
}

export default LedgersGettingStarted;
