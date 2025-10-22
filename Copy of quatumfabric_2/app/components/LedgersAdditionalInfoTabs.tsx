import React, { useState } from "react";
import { LedgerTransactionViewQuery } from "~/generated/dashboard/graphqlSchema";
import LedgersAdditionalInfoEntriesTab from "./LedgersAdditionalInfoEntriesTab";
import {
  SectionNavigator,
  KeyValueTable,
  LoadingLine,
  IndexTable,
  Heading,
} from "../../common/ui-components";
import AuditRecordsHome from "./AuditRecordsHome";
import LedgerTransactionVersionsView from "../containers/LedgerTransactionVersionsTimeline";

type TabSection = "entries" | "metadata" | "timeline" | "custom_data";
type TabEntity =
  | "LedgerableEvent"
  | "LedgerTransaction"
  | "LedgerAccountSettlement";
export type TabLabels = Record<TabSection, string>;

interface LedgersAdditionalInfoTabsProps {
  entityId: string;
  entityType: TabEntity;
  initialSection: TabSection;
  loading?: boolean;
  metadataJson?: string;
  customDataJson?: string;
  sections: Partial<TabLabels>;
  bulkRequests: NonNullable<
    LedgerTransactionViewQuery["ledgerTransaction"]
  >["bulkRequests"];
}

function JsonTab({
  json,
  tabSection,
}: {
  json: string;
  tabSection: TabSection;
}) {
  const parsedJson = JSON.parse(json) as Record<string, unknown>;
  const jsonKeys = Object.keys(parsedJson);

  if (jsonKeys.length === 0) {
    return <div className="text-gray-500">No {tabSection} added.</div>;
  }

  const dataMapping = Object.fromEntries(jsonKeys.map((key) => [key, key]));
  return <KeyValueTable data={parsedJson} dataMapping={dataMapping} />;
}

function LedgerTransactionBulkRequestsTimeline({
  bulkRequests,
}: {
  bulkRequests: NonNullable<
    LedgerTransactionViewQuery["ledgerTransaction"]
  >["bulkRequests"];
}) {
  return (
    <div>
      <Heading level="h2" size="l" className="mb-4">
        Bulk Requests
      </Heading>
      <IndexTable
        data={bulkRequests}
        dataMapping={{
          id: "Bulk Request ID",
          prettyActionType: "Action Type",
          prettyStatus: "Status",
        }}
      />
    </div>
  );
}

function TimelineTab({
  entityId,
  entityType,
  bulkRequests,
}: {
  entityId: string;
  entityType: TabEntity;
  bulkRequests: NonNullable<
    LedgerTransactionViewQuery["ledgerTransaction"]
  >["bulkRequests"];
}) {
  return (
    <>
      <AuditRecordsHome
        queryArgs={{
          entityId,
          entityType,
        }}
        showDisabledPagination={false}
        hideLinks
      />
      <div className="pt-3">
        {entityType === "LedgerTransaction" && (
          <LedgerTransactionVersionsView ledgerTransactionId={entityId} />
        )}
      </div>
      {entityType === "LedgerTransaction" && (
        <LedgerTransactionBulkRequestsTimeline bulkRequests={bulkRequests} />
      )}
    </>
  );
}

function exhaustiveGuard(_value: never): never {
  throw new Error(
    `Error! Reached forbidden guard function with unexpected value: ${JSON.stringify(
      _value,
    )}`,
  );
}

export default function LedgersAdditionalInfoTabs({
  entityId,
  entityType,
  initialSection,
  loading = false,
  metadataJson = "{}",
  customDataJson = "{}",
  bulkRequests = [],
  sections,
}: LedgersAdditionalInfoTabsProps) {
  const [currentSection, setCurrentSection] =
    useState<TabSection>(initialSection);

  function getContent() {
    switch (currentSection) {
      case "metadata":
        return <JsonTab tabSection={currentSection} json={metadataJson} />;
      case "custom_data":
        return <JsonTab tabSection={currentSection} json={customDataJson} />;
      case "entries":
        return (
          <LedgersAdditionalInfoEntriesTab
            entityId={entityId}
            entityType={entityType}
          />
        );
      case "timeline":
        return (
          <TimelineTab
            entityId={entityId}
            entityType={entityType}
            bulkRequests={bulkRequests}
          />
        );
      default:
        return exhaustiveGuard(currentSection);
    }
  }

  return (
    <div>
      {loading ? (
        <div className="pb-4">
          <LoadingLine />
        </div>
      ) : (
        <SectionNavigator
          sections={sections}
          currentSection={currentSection}
          onClick={setCurrentSection as (section: string) => void}
        />
      )}
      {getContent()}
    </div>
  );
}
