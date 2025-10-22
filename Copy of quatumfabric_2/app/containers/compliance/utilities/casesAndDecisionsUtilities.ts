import { omit } from "lodash";
import {
  DecisionableTypeEnum,
  Verification,
  VerificationProviderEnum,
} from "../../../../generated/dashboard/graphqlSchema";

type CaseOrDecision = "Decision" | "Case";

interface CommonSections {
  submittedInput?: string;
  watchlist?: string;
  caseDetails?: string;
  documents?: string;
  events?: string;
  auditTrail?: string;
}

export function getSections(
  verifications: Verification[],
  decisionableType: DecisionableTypeEnum,
  caseOrDecision: CaseOrDecision,
) {
  const COMMON_SECTIONS: CommonSections = {
    submittedInput: "Submitted Input",
    watchlist: "Watchlist",
    documents: "Documents",
    events: "Events",
  };

  switch (caseOrDecision) {
    case "Decision":
      COMMON_SECTIONS.auditTrail = "Audit Trail";
      break;
    default:
      COMMON_SECTIONS.caseDetails = "Case Details";
      break;
  }

  const KYB_SECTIONS = {
    entityDetails: "Entity Details",
    people: "People",
    registrations: "Registrations",
    ...COMMON_SECTIONS,
  };

  const KYC_SECTIONS = {
    entityDetails: "Entity Details",
    ...COMMON_SECTIONS,
  };

  const middeskVerification = verifications.find(
    (verification) =>
      verification.provider === VerificationProviderEnum.Middesk,
  );

  const sections = middeskVerification ? KYB_SECTIONS : KYC_SECTIONS;

  switch (decisionableType) {
    case DecisionableTypeEnum.UserOnboarding:
      return sections;
    case DecisionableTypeEnum.Counterparty:
      return omit(sections, [
        "people",
        "watchlist",
        "submittedInput",
        "registrations",
      ]);
    case DecisionableTypeEnum.IncomingPaymentDetail:
    case DecisionableTypeEnum.PaymentOrder:
    default:
      return omit(sections, ["watchlist"]);
  }
}
