import React from "react";
import { Icon, Tabs } from "../../common/ui-components";

export const PARTNER_FORM_TAB = "Partner";
export const PARTNER_CONTACTS_TAB = "Partner Contacts";

interface PartnerHeaderProps {
  onTabChange?: (
    tab: string,
    e: React.MouseEvent | React.KeyboardEvent,
  ) => void;
  selectedTab?: string;
  partnerName?: string;
}

function PartnerHeader({
  onTabChange,
  selectedTab,
  partnerName,
}: PartnerHeaderProps) {
  return (
    <div className="flex flex-col">
      <div className="mb-5 flex pb-5">
        <span className="text-lg">
          <a
            className="text-lg text-blue-500 no-underline"
            href="/admin/partner_tools?tab=onboarding_partners"
          >
            Partners
          </a>
        </span>
        <div className="flex self-center px-1">
          <Icon
            iconName="forward_slash"
            color="currentColor"
            className="text-gray-400"
          />
        </div>
        {partnerName && (
          <span className="max-w-xs overflow-hidden overflow-ellipsis whitespace-nowrap text-lg font-medium mint-lg:max-w-md">
            {partnerName}
          </span>
        )}
      </div>
      {partnerName && (
        <div className="flex w-full pb-6">
          <Tabs
            selected={selectedTab || ""}
            onClick={
              onTabChange as (
                tab: string,
                e: React.MouseEvent | React.KeyboardEvent,
              ) => void
            }
            tabs={{
              [PARTNER_FORM_TAB]: "Partner",
              [PARTNER_CONTACTS_TAB]: "Partner Contacts",
            }}
          />
        </div>
      )}
    </div>
  );
}

export default PartnerHeader;
