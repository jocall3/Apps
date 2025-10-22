import React from "react";
import { HiddenEasterEgg } from "react-hidden-easter-egg";
import { useInfoBadgeQuery } from "../../generated/dashboard/graphqlSchema";

function InfoBadgeComponent(version: string, cell: string) {
  const badgeColor = parseInt(version, 10) % 2 === 0 ? "green" : "purple";
  return (
    <div className="fixed bottom-8 right-20 z-40">
      <div id="demoVersionBadge">
        <span
          className="flex items-center rounded-sm p-2 pb-1 pt-1 text-xs font-bold text-white"
          style={{ backgroundColor: badgeColor }}
        >
          {`Version: ${version} | Cell: ${cell}`}
        </span>
      </div>
    </div>
  );
}

function InfoBadge() {
  const { data } = useInfoBadgeQuery();

  const version = data?.appInfo?.version;
  const stackName = data?.appInfo?.stackName;
  const cell = data?.appInfo?.currentCell || "unknown";
  const mtUser =
    data?.currentUser?.email &&
    data.currentUser.email.includes("@moderntreasury.com");

  if (mtUser && version) {
    if (stackName === "production") {
      const badge = InfoBadgeComponent(version, cell);
      return (
        <HiddenEasterEgg
          resetEggMs={10000}
          code={["ArrowUp", "ArrowUp", "m", "t"]}
        >
          {badge}
        </HiddenEasterEgg>
      );
    }
    if (stackName === "demo") {
      return InfoBadgeComponent(version, cell);
    }
  }
  return null;
}

export default InfoBadge;
