import React from "react";
import sectionWithNavigator from "../sectionWithNavigator";
import DocumentUploadContainer from "../DocumentUploadContainer";
import EntityEventTableView from "../../components/EntityEventTableView";
import {
  Reviewer,
  useCaseViewQuery,
  Decision,
  Verification,
  CaseReasonEnum,
  VerificationProviderEnum,
  DecisionableTypeEnum,
  Verification__TypeEnum,
  Flow__PartyTypeEnum,
} from "../../../generated/dashboard/graphqlSchema";
import { getSections } from "./utilities/casesAndDecisionsUtilities";
import {
  Badge,
  BadgeType,
  CopyableText,
  DateTime,
  Heading,
  KeyValueTable,
  KeyValueTableSkeletonLoader,
  LoadingLine,
  MTContainer,
  OverflowTip,
  SectionNavigator,
} from "../../../common/ui-components";
import ComplianceStatusBadge from "../../components/compliance/ComplianceStatusBadge";
import RiskLevelIndicator from "../../components/compliance/RiskLevelIndicator";
import ComplianceEntityDetails from "../../components/compliance/ComplianceEntityDetails";
import Watchlists from "../../components/compliance/Watchlists";
import BusinessRegistration from "../../components/compliance/BusinessRegistration";
import People from "../../components/compliance/People";
import ApproveDenyCaseButtons from "./ApproveDenyCaseButtons";
import WatchlistProfileView from "../../components/compliance/WatchlistProfileView";
import RiskProfileView from "../../components/compliance/RiskProfileView";

const CASE_DETAILS_DATA_MAPPING = {
  caseId: "Case ID",
  caseType: "Case Type",
  overallRiskLevel: "Overall Risk Level",
  decisionReason: "Decision Reason",
  createdAt: "Created At",
  updatedAt: "Last Updated At",
};

const CASE_REASON_FORMATTING = {
  resolved_by_reviewers: "Resolved by reviewers",
  tin_retried: "Tin retried",
  decision_cancelled: "Decision cancelled",
};

const decisionReason = (
  reviewer: Reviewer,
  status?: string,
  reason?: CaseReasonEnum,
) => {
  if (status === "needs_approval") {
    return <div className="text-[#a6adb6]">Waiting on review</div>;
  }

  const capitalizedStatus = status
    ? status.charAt(0).toUpperCase() + status.slice(1)
    : "";

  const formattedReason = reason ? CASE_REASON_FORMATTING[reason] : null;

  const comment =
    status === "cancelled"
      ? "Because the decision was cancelled"
      : reviewer?.comment || formattedReason || "No comment was given";
  const actionNote =
    status === "cancelled"
      ? "Cancelled automatically"
      : `${capitalizedStatus} by ${reviewer?.user?.name || "Unknown"}`;

  return (
    <div>
      {comment}
      <div className="flex text-xxs">
        <p className="mr-1 text-[#a6adb6]">{`${actionNote}`}</p>
        <p className="text-[#a6adb6]">
          <DateTime timestamp={reviewer?.actionTime || ""} />
        </p>
      </div>
    </div>
  );
};

interface CaseViewProps {
  currentSection: string;
  setCurrentSection: (section: string) => void;
  match: { params: { caseId: string } };
}

interface UserOnboardingDetails {
  party_details: {
    first_name: string;
    last_name: string;
    date_of_birth: string;
    phone_number: string;
    email: string;
    address: {
      line1: string;
      line2: string;
      locality: string;
      region: string;
      postal_code: string;
    };
  };
  taxpayer_identifier: string;
  external_account: {
    account_details: { account_number: string; account_number_type: string }[];
    routing_details: { routing_number: string; routing_number_type: string }[];
  };
}

function getVerification(
  verifications: Decision["verifications"],
  provider: VerificationProviderEnum,
) {
  return (
    verifications.find((verification) => verification.provider === provider) ||
    null
  );
}

function getAllVerifications(
  verifications: Decision["verifications"],
  provider: VerificationProviderEnum,
  type: Verification__TypeEnum,
) {
  return (
    verifications.filter(
      (verification) =>
        verification.provider === provider &&
        verification.verificationType === type,
    ) || null
  );
}

function CaseView({
  currentSection,
  setCurrentSection,
  match: {
    params: { caseId },
  },
}: CaseViewProps) {
  const { loading, data } = useCaseViewQuery({ variables: { id: caseId } });
  const complianceCase = data?.case;
  const caseable = complianceCase?.caseable;
  const isUserOnboarding =
    caseable?.decisionableType === DecisionableTypeEnum.UserOnboarding;
  const isCounterparty =
    caseable?.decisionableType === DecisionableTypeEnum.Counterparty;
  const verifications = (caseable?.verifications as Verification[]) || [];
  const middeskVerification = getVerification(
    verifications,
    VerificationProviderEnum.Middesk,
  );
  const sardineVerification = getVerification(
    verifications,
    VerificationProviderEnum.Sardine,
  );

  const boVerifications = getAllVerifications(
    verifications,
    VerificationProviderEnum.Sardine,
    Verification__TypeEnum.BeneficialOwner,
  );

  const caseReason = complianceCase?.reason;
  const sections = getSections(
    verifications,
    caseable?.decisionableType || DecisionableTypeEnum.UserOnboarding,
    "Case",
  );

  const canReviewCase = data?.case?.reviewers
    ?.map((reviewer) => reviewer?.canReviewAsGroups.length > 0)
    .some(Boolean);

  const decisionable = caseable?.decisionable;
  let email: string | null | undefined;
  let counterpartyId: string | null | undefined;
  let phone: string | undefined;
  let showCheckboxes = false;

  switch (decisionable?.__typename) {
    case DecisionableTypeEnum.PaymentOrder: {
      counterpartyId = decisionable?.counterparty?.id;
      email = decisionable?.counterparty?.email;
      showCheckboxes = true;
      break;
    }
    case DecisionableTypeEnum.UserOnboarding: {
      const userOnboardingData = decisionable?.data;
      const userOnboardingDetails = JSON.parse(
        userOnboardingData || "{}",
      ) as UserOnboardingDetails;

      counterpartyId = decisionable?.counterpartyId;
      email = userOnboardingDetails?.party_details?.email;
      phone = userOnboardingDetails.party_details?.phone_number;
      showCheckboxes =
        decisionable.partyType === Flow__PartyTypeEnum.Individual;
      break;
    }
    case DecisionableTypeEnum.Counterparty: {
      counterpartyId = decisionable?.id;
      email = decisionable?.email;
      showCheckboxes = false;
      break;
    }
    default:
      break;
  }

  let content;
  switch (currentSection) {
    case "submittedInput": {
      content = (
        <ComplianceEntityDetails
          decision={caseable as Decision}
          showUserOnboardingOnly
        />
      );
      break;
    }
    case "caseDetails":
      content = (
        <>
          {(loading || !data) && (
            <KeyValueTableSkeletonLoader
              dataMapping={CASE_DETAILS_DATA_MAPPING}
            />
          )}
          {!loading && data && (
            <KeyValueTable
              data={{
                ...data?.case,
                caseId: (
                  <CopyableText text={complianceCase?.id}>
                    {complianceCase?.id}
                  </CopyableText>
                ),
                caseType: isUserOnboarding ? "Onboarding" : "Transaction",
                overallRiskLevel: (
                  <RiskLevelIndicator riskLevel={caseable?.score} />
                ),
                decisionReason: decisionReason(
                  complianceCase?.reviewers[0] as Reviewer,
                  caseable?.status,
                  caseReason || undefined,
                ),
                createdAt: complianceCase?.createdAt ? (
                  <DateTime timestamp={complianceCase?.createdAt} />
                ) : null,
                updatedAt: complianceCase?.updatedAt ? (
                  <DateTime timestamp={complianceCase?.updatedAt} />
                ) : null,
              }}
              dataMapping={CASE_DETAILS_DATA_MAPPING}
            />
          )}
        </>
      );
      break;
    case "documents":
      if (complianceCase?.id) {
        content = (
          <DocumentUploadContainer
            documentable_id={complianceCase?.id}
            documentable_type="Case"
            enableActions={complianceCase?.canUpdate && complianceCase?.canRead}
          />
        );
      }
      break;
    case "events":
      content = <EntityEventTableView entityId={caseId} resource="case" />;
      break;
    case "entityDetails":
      content = <ComplianceEntityDetails decision={caseable as Decision} />;
      break;
    case "watchlist": {
      const verification = middeskVerification || sardineVerification;
      content = <Watchlists verification={verification} />;
      break;
    }
    case "registrations":
      content = <BusinessRegistration verification={middeskVerification} />;
      break;
    case "people":
      content = (
        <People
          data={caseable as Decision}
          verification={middeskVerification}
          boVerifications={boVerifications}
        />
      );
      break;
    default:
      content = null;
      break;
  }

  return (
    <MTContainer>
      <div>
        {loading ? (
          <div className="mb-2 mt-1 flex h-6 w-48">
            <LoadingLine noHeight />
          </div>
        ) : (
          <div className="mb-2 mt-1 flex w-full flex-row items-center">
            <div className="flex w-1/2 items-center">
              <Heading level="h2" size="l" className="max-w-sm">
                <OverflowTip
                  className="truncate"
                  message={caseable?.decisionableTitle || ""}
                >
                  {caseable?.decisionableTitle}
                </OverflowTip>
              </Heading>
              <div className="ml-4">
                <ComplianceStatusBadge status={caseable?.status} />
              </div>
              <div className="ml-4">
                {caseReason &&
                  caseReason !== CaseReasonEnum.ResolvedByReviewers && (
                    <Badge
                      text="Autoresolved"
                      type={BadgeType.Default}
                      keepCaseFormat
                    />
                  )}
              </div>
            </div>
            <div className="w-1/2">
              <ApproveDenyCaseButtons
                caseId={caseId}
                canReviewCase={canReviewCase}
                userId={counterpartyId}
                email={email}
                phone={phone}
                showCheckboxes={showCheckboxes}
              />
            </div>
          </div>
        )}
      </div>
      <div className="pt-4">
        {isCounterparty ? (
          <WatchlistProfileView
            decisionable={caseable as Decision}
            verification={middeskVerification || sardineVerification}
          />
        ) : (
          <div>
            <RiskProfileView
              loading={loading}
              verifications={caseable?.verifications as Verification[]}
              vendorChecks={
                (caseable as Decision)?.decisionable?.vendorChecks || []
              }
              expandable
            />
          </div>
        )}
        <div className="my-8">
          <SectionNavigator
            sections={sections}
            currentSection={currentSection}
            onClick={setCurrentSection}
          />
        </div>
        {content}
      </div>
      <p className="my-8 text-xs text-gray-700">
        Modern Treasury is making a recommendation about the risk of a customer
        or transaction. Customers are ultimately responsible for identifying and
        reporting suspicious activity.
      </p>
    </MTContainer>
  );
}

export default sectionWithNavigator(CaseView, "entityDetails");
