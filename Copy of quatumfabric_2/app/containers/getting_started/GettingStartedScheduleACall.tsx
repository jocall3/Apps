import React from "react";
import HelixIconWrapper from "../../../common/ui-components/HelixIconWrapper/HelixIconWrapper";
import { Heading, Icon, type IconProps } from "../../../common/ui-components";
import CallScheduler from "../../components/CallScheduler";

interface GettingStartedScheduleACallProps {
  routerName: string;
  title?: string;
  iconName: IconProps["iconName"];
  extraTrackInfo?: Record<string, string>;
  sandboxLink: string;
}

function GettingStartedScheduleACall({
  routerName,
  title = "Payments advisor call",
  iconName,
  extraTrackInfo,
  sandboxLink,
}: GettingStartedScheduleACallProps) {
  return (
    <div className="m-auto flex w-full flex-col items-center rounded pt-8">
      <HelixIconWrapper gradientColor="yellow" size={80}>
        <Icon
          iconName={iconName}
          size="xl"
          color="currentColor"
          className="text-gray-600"
        />
      </HelixIconWrapper>

      <Heading size="xxl" level="h1" className="max-w-md py-6 text-center">
        {title}
      </Heading>

      <CallScheduler
        routerName={routerName}
        extraTrackInfo={extraTrackInfo}
        sandboxLink={sandboxLink}
      />
    </div>
  );
}

export default GettingStartedScheduleACall;
