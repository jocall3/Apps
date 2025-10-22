import React, { Fragment } from "react";
import { useDispatch } from "react-redux";
import { cn } from "~/common/utilities/cn";
import { Heading, Icon, type IconProps } from "../../../common/ui-components";
import HelixIconWrapper from "../../../common/ui-components/HelixIconWrapper/HelixIconWrapper";
import { toggleLiveMode } from "../../actions";
import { trackActionClicked } from "../../../common/utilities/trackEvent";
import {
  CTA_TYPE,
  GETTING_STARTED_ACTIONS,
} from "../../../common/constants/analytics";

interface GettingStartedBlockProps {
  iconName: IconProps["iconName"];
  title: React.ReactNode;
  subtitle: React.ReactNode;
  cards: React.ReactNode[];
  ctaButtons: React.ReactNode[];
  productPrompt: string;
  sandboxLink: string;
  sandboxLinkText: string;
}

function GettingStartedPage({
  iconName,
  title,
  subtitle,
  cards,
  ctaButtons,
  productPrompt,
  sandboxLinkText,
  sandboxLink,
}: GettingStartedBlockProps) {
  const dispatch = useDispatch();

  const handleSandboxLinkClick = () => {
    trackActionClicked(null, GETTING_STARTED_ACTIONS.TEST_SANDBOX, {
      cta_type: CTA_TYPE.LINK,
      text: sandboxLinkText,
    });

    dispatch(toggleLiveMode(sandboxLink, false));
  };

  return (
    <div className="m-auto flex max-w-xl flex-col items-center pt-8">
      <div className="flex items-center justify-center pb-6">
        <HelixIconWrapper gradientColor="yellow" size={80}>
          <Icon
            iconName={iconName}
            size="xl"
            color="currentColor"
            className="text-gray-600"
          />
        </HelixIconWrapper>
      </div>

      <Heading size="xxl" level="h1" className="pb-4 text-center">
        {title}
      </Heading>

      <div className="flex max-w-[480px] text-center text-base text-gray-500">
        {subtitle}
      </div>

      <div className="grid auto-rows-fr grid-cols-2 gap-x-6 gap-y-5 py-14">
        {cards.map((card, index) => (
          <Fragment key={`card-${index.toString()}`}>{card}</Fragment>
        ))}
      </div>

      <div
        className={cn(
          "flex gap-6",
          ctaButtons.length === 1 ? "w-1/2 px-1" : "w-full",
        )}
      >
        {ctaButtons.map((button, index) => (
          <Fragment key={`cta-button-${index.toString()}`}>{button}</Fragment>
        ))}
      </div>

      <div className="justify-center pt-8 text-center">
        <div className="text-xs">{productPrompt}</div>
        <button
          type="button"
          className="cursor pt-1 text-xs font-medium text-blue-500"
          onClick={handleSandboxLinkClick}
        >
          {sandboxLinkText}
        </button>
      </div>
    </div>
  );
}

export default GettingStartedPage;
