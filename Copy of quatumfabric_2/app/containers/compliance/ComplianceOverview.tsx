import React from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useReadLiveMode } from "~/common/utilities/useReadLiveMode";
import { PageHeader } from "../../../common/ui-components";
import CasesHome from "./CasesHome";
import DecisionsHome from "./DecisionsHome";
import ComplianceAnalyticsView from "./ComplianceAnalyticsView";
import BlockAllowEntitiesHome from "./BlockAllowEntitiesHome";
import FlowsHome from "./FlowsHome";

const CASES = "compliance/cases";
const DECISIONS = "compliance/decisions";
const INSIGHTS = "compliance/insights";
const BLOCK_ALLOW_ENTITIES = "compliance/block_allow_entities";
const FLOWS = "compliance/flows";

const TABS = {
  [CASES]: "Cases",
  [DECISIONS]: "Decisions",
  [INSIGHTS]: "Insights",
  [BLOCK_ALLOW_ENTITIES]: "Blocklist/Allowlist",
  [FLOWS]: "Flows",
};

function ComplianceOverview() {
  const { pathname } = useLocation();
  const history = useHistory();
  const isLiveMode = useReadLiveMode();

  const currentTab = pathname.replace("/", "");

  if (isLiveMode) {
    TABS[BLOCK_ALLOW_ENTITIES] = "Blocklist/Allowlist";
  }

  let content: JSX.Element;
  switch (currentTab) {
    case CASES:
      content = <CasesHome />;
      break;
    case DECISIONS:
      content = <DecisionsHome />;
      break;
    case INSIGHTS:
      content = <ComplianceAnalyticsView />;
      break;
    case BLOCK_ALLOW_ENTITIES:
      content = <BlockAllowEntitiesHome />;
      break;
    case FLOWS:
      content = <FlowsHome />;
      break;
    default:
      content = <CasesHome />;
      break;
  }

  return (
    <PageHeader
      title="Compliance"
      // right={complianceDropdown}
      currentSection={currentTab}
      setCurrentSection={(tab: string) => {
        history.push(`/${tab}`);
      }}
      sections={TABS}
      hideBreadCrumbs
    >
      {content}
    </PageHeader>
  );
}

export default ComplianceOverview;
