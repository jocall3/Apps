import React from "react";
import { cn } from "~/common/utilities/cn";
import Icon from "../Icon/Icon";
import trackEvent, { trackLinkClick } from "../../utilities/trackEvent";
import { openZendeskChat } from "../../utilities/zendesk";
import { HELP_BUTTON_EVENTS } from "../../constants/analytics";
import { PopoverPanel, PopoverTrigger, Popover } from "../Popover/Popover";
import Heading from "../Heading/Heading";

interface DropdownLinkProps extends UIContainerProps {
  icon?: React.ReactNode;
  isBigItem?: boolean;
  link: string;
  text: string;
}

const dropdownItemStyles =
  "text-sm hover:bg-gray-50 bg-white px-3 text-gray-800 hover:text-hover py-2 w-full font-normal outline-none flex items-center whitespace-nowrap";

function DropdownLink({
  className,
  icon,
  isBigItem,
  link,
  text,
}: DropdownLinkProps) {
  function trackHelpLinkClick(
    e: React.MouseEvent | React.KeyboardEvent,
    clickedLink: string,
  ) {
    trackLinkClick(e, null, HELP_BUTTON_EVENTS.HELP_BUTTON_CLICKED, {
      link: clickedLink,
    });
  }

  return (
    <a
      onClick={(e) => trackHelpLinkClick(e, text)}
      className={cn(
        dropdownItemStyles,
        isBigItem ? "text-sm" : "text-xs",
        className,
      )}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
    >
      {icon}
      <span>{text}</span>
    </a>
  );
}

function HelpButton() {
  return (
    <div className="fixed bottom-6 right-6 z-40">
      <Popover>
        <PopoverTrigger as="button" className="help-button-trigger">
          <div className="h-10 w-10 rounded-full border border-alpha-black-200 bg-white shadow-md">
            <Heading
              level="h4"
              size="l"
              className="flex h-full w-full items-center justify-center text-center"
            >
              ?
            </Heading>
          </div>
        </PopoverTrigger>
        <PopoverPanel
          className="help-button-panel w-56"
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <div className="border-b border-gray-100 py-1">
            <DropdownLink
              isBigItem
              text="Help guides"
              link="https://help.moderntreasury.com"
              icon={<Icon iconName="book_opened" className="mr-2" />}
            />
            <DropdownLink
              isBigItem
              text="Developer docs"
              link="https://docs.moderntreasury.com"
              icon={<Icon iconName="code" className="mr-2" />}
            />
            <button
              type="button"
              onClick={() => {
                trackEvent(null, HELP_BUTTON_EVENTS.HELP_BUTTON_CLICKED, {
                  link: "Chat with us",
                });
                openZendeskChat();
              }}
              className={cn(dropdownItemStyles)}
            >
              <Icon iconName="sms_outlined" className="mr-2" />
              <span>Chat with us</span>
            </button>
          </div>

          <div className="border-b border-gray-100 py-1">
            <DropdownLink
              isBigItem
              text="Changelog"
              link="https://www.moderntreasury.com/journal-categories/changelog"
            />
            <DropdownLink
              isBigItem
              text="Company"
              link="https://www.moderntreasury.com"
            />
          </div>

          <div className="py-1">
            <DropdownLink
              text="Twitter - @ModernTreasury"
              link="https://twitter.com/ModernTreasury"
            />
            <DropdownLink
              text="Privacy Policy"
              link="https://www.moderntreasury.com/privacy"
            />
            <DropdownLink
              text="Status"
              link="https://status.moderntreasury.com"
            />
          </div>
        </PopoverPanel>
      </Popover>
    </div>
  );
}

export default HelpButton;
