import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import {
  Button,
  Checkbox,
  ConfirmModal,
  DateTime,
  FieldGroup,
  Heading,
  HelpText,
  KeyValueTableSkeletonLoader,
  Label,
  LoadingLine,
  MTContainer,
  OverflowTip,
  SectionNavigator,
  Textarea,
} from "../../../common/ui-components";
import { getSections } from "./utilities/casesAndDecisionsUtilities";
import DocumentUploadContainer from "../DocumentUploadContainer";
import {
  DecisionFeedbackFeedbackEnum,
  DecisionFeedbackInput,
  Decision__DecisionTypeEnum,
  Decision__StatusEnum,
  useDecisionViewQuery,
  useHandleDecisionFeedbackMutation,
  Decision as DecisionGraphqlType,
  Verification,
  UserOnboarding,
  VerificationProviderEnum,
  DecisionableTypeEnum,
  Verification__TypeEnum,
} from "../../../generated/dashboard/graphqlSchema";
import AuditRecordsHome from "../../components/AuditRecordsHome";
import ComplianceStatusBadge from "../../components/compliance/ComplianceStatusBadge";
import EntityEventTableView from "../../components/EntityEventTableView";
import sectionWithNavigator from "../sectionWithNavigator";
import ComplianceEntityDetails from "../../components/compliance/ComplianceEntityDetails";
import Watchlists from "../../components/compliance/Watchlists";
import BusinessRegistration from "../../components/compliance/BusinessRegistration";
import People from "../../components/compliance/People";
import WatchlistProfileView from "../../components/compliance/WatchlistProfileView";
import { useDispatchContext } from "../../MessageProvider";
import RiskProfileView from "../../components/compliance/RiskProfileView";

const PAYMENT_ORDER_DETAILS_DATA_MAPPING = {
  id: "Payment Order ID",
};

interface FeedbackFormDetails {
  feedback: DecisionFeedbackFeedbackEnum;
  title: string;
  description: React.ReactElement;
  confirmText: string;
  cancelText: string;
  commentPlaceholderText: string;
  feedbackButtonText: string;
  submitted: boolean;
  decisionOverridden: boolean;
  showOverridingDecisionCheckbox: boolean;
  isOverridingDecisionAllowed?: boolean;
  overridingDecisionCheckboxHint?: string;
}

interface DecisionViewProps {
  currentSection: string;
  setCurrentSection: (section: string) => void;
}

interface DecisionFeedback {
  id: string;
  feedback: DecisionFeedbackFeedbackEnum;
  comment: string;
  createdAt: string;
  user?: {
    name: string;
  };
}

interface Decision {
  decisionType: Decision__DecisionTypeEnum;
  status: Decision__StatusEnum;
  verifications: Verification[];
  decisionFeedbacks: DecisionFeedback[];
  userTimezone: string;
  overriddenAt: string;
}

function getAllowedFeedbackOption(
  decisionStatus: Decision__StatusEnum,
): DecisionFeedbackFeedbackEnum | null {
  switch (decisionStatus) {
    case Decision__StatusEnum.Approved:
      return DecisionFeedbackFeedbackEnum.Denied;
    case Decision__StatusEnum.Denied:
      return DecisionFeedbackFeedbackEnum.Approved;
    default:
      return null;
  }
}

function getLatestOppositeDecisionFeedback(
  decisionFeedbacks: DecisionFeedback[],
  decisionStatus: Decision__StatusEnum,
): DecisionFeedback | null {
  const descSortedDecisionFeedbacks = [...decisionFeedbacks].sort(
    (a, b) =>
      new Date(b?.createdAt).getTime() - new Date(a?.createdAt).getTime(),
  );

  const oppositeDecisionFeedback = descSortedDecisionFeedbacks.find(
    (decisionFeedback) => {
      const oppositeFeedbackOnDeniedDecision =
        decisionFeedback.feedback === DecisionFeedbackFeedbackEnum.Approved &&
        decisionStatus === Decision__StatusEnum.Denied;

      const oppositeFeedbackOnApprovedDecision =
        decisionFeedback.feedback === DecisionFeedbackFeedbackEnum.Denied &&
        decisionStatus === Decision__StatusEnum.Approved;

      const manualFeedback = decisionFeedback.user !== null;

      return (
        oppositeFeedbackOnDeniedDecision ||
        oppositeFeedbackOnApprovedDecision ||
        manualFeedback
      );
    },
  );

  return oppositeDecisionFeedback || null;
}

function isOverridingDecisionAllowed(decision: Decision): boolean {
  return (
    decision.status === Decision__StatusEnum.Denied &&
    decision.overriddenAt == null
  );
}

function hasDecisionBeenOverridden(decision: Decision): boolean {
  return decision.overriddenAt != null;
}

function shouldShowOverridingDecisionCheckbox(decision: Decision): boolean {
  return (
    isOverridingDecisionAllowed(decision) || hasDecisionBeenOverridden(decision)
  );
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
function createFeedbackModalDetails(
  decision: Decision,
  canUserAddDecisionFeedback: boolean,
): FeedbackFormDetails | null {
  if (!decision) {
    return null;
  }

  const { status, decisionFeedbacks } = decision;

  const submittedFeedback = getLatestOppositeDecisionFeedback(
    decisionFeedbacks,
    status,
  );
  const feedback = submittedFeedback
    ? submittedFeedback.feedback
    : getAllowedFeedbackOption(status);

  if (!feedback) {
    return null;
  }

  const capitalizedFeedback =
    feedback.charAt(0).toUpperCase() + feedback.slice(1);

  let overridingDecisionCheckboxHint = "";
  if (feedback === DecisionFeedbackFeedbackEnum.Approved) {
    if (
      decision.decisionType === Decision__DecisionTypeEnum.TransactionMonitoring
    ) {
      overridingDecisionCheckboxHint =
        "When checked, the payment order will continue its normal workflow.";
    } else if (
      decision.decisionType === Decision__DecisionTypeEnum.UserOnboarding
    ) {
      overridingDecisionCheckboxHint = `When checked, the user onboarding will be ${capitalizedFeedback}.`;
    }
  }

  if (submittedFeedback) {
    const headerText = submittedFeedback?.user
      ? `"${capitalizedFeedback}" feedback submitted by ${submittedFeedback.user.name}.`
      : `"${capitalizedFeedback}" feedback was submitted automatically.`;

    const submittedFeedbackDescription = (
      <div>
        <div className="mb-1">{headerText}</div>
        <DateTime timestamp={submittedFeedback.createdAt} />
      </div>
    );

    return {
      commentPlaceholderText: submittedFeedback.comment,
      confirmText: "Ok",
      cancelText: "Close",
      title: "View Decision Feedback",
      feedback,
      description: submittedFeedbackDescription,
      submitted: true,
      feedbackButtonText: "View Decision Feedback",
      showOverridingDecisionCheckbox:
        shouldShowOverridingDecisionCheckbox(decision),
      decisionOverridden: hasDecisionBeenOverridden(decision),
      overridingDecisionCheckboxHint,
    };
  }

  if (!canUserAddDecisionFeedback) {
    return null;
  }

  const description = (
    <div>
      {`Briefly describe why this decision should have been "${capitalizedFeedback}". This action cannot be reversed.`}
    </div>
  );

  return {
    commentPlaceholderText: "Add a comment",
    confirmText: "Submit",
    cancelText: "Cancel",
    title: "Decision Feedback",
    feedback,
    description,
    submitted: false,
    feedbackButtonText: "Add Decision Feedback",
    showOverridingDecisionCheckbox:
      shouldShowOverridingDecisionCheckbox(decision),
    decisionOverridden: hasDecisionBeenOverridden(decision),
    isOverridingDecisionAllowed: isOverridingDecisionAllowed(decision),
    overridingDecisionCheckboxHint,
  };
}

function shouldShowDecisionFeedbackButton(decision: Decision): boolean {
  if (!decision || !decision.verifications) {
    return false;
  }

  return decision.verifications.some(
    (verification) =>
      verification?.provider === VerificationProviderEnum.Sardine,
  );
}

function DecisionView({
  currentSection,
  setCurrentSection,
}: DecisionViewProps) {
  const { decisionId } = useParams<{ decisionId: string }>();
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [comment, setComment] = useState<string>("");
  const [handleDecisionFeedback] = useHandleDecisionFeedbackMutation({
    refetchQueries: ["handleDecisionFeedbackMutation"],
  });
  const queryArgs = useMemo(
    () => ({
      entityId: decisionId,
      entityType: "Compliance::Decision",
    }),
    [decisionId],
  );
  const { loading, data, refetch } = useDecisionViewQuery({
    variables: { id: decisionId },
  });
  const decision = data?.decision;
  const isCounterparty =
    decision?.decisionableType === DecisionableTypeEnum.Counterparty;
  const hasBeneficialOwnerCheck = Boolean(
    decision?.verifications.filter(
      (verification) =>
        verification.verificationType ===
        Verification__TypeEnum.BeneficialOwner,
    ).length,
  );

  const verifications = (decision?.verifications as Verification[]) || [];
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

  const sections = getSections(
    verifications,
    decision?.decisionableType || DecisionableTypeEnum.UserOnboarding,
    "Decision",
  );

  const canUserAddDecisionFeedback =
    data?.canUserAddDecisionFeedback?.canAdd || false;
  const feedbackModalDetails = createFeedbackModalDetails(
    decision as unknown as Decision,
    canUserAddDecisionFeedback,
  );
  const feedback = feedbackModalDetails?.feedback;
  const feedbackSubmitted = feedbackModalDetails?.submitted || false;
  const showFeedbackForm =
    feedbackModalDetails &&
    !feedbackSubmitted &&
    canUserAddDecisionFeedback &&
    decision?.status !== Decision__StatusEnum.Cancelled;
  const showDecisionFeedbackButton =
    feedbackModalDetails &&
    shouldShowDecisionFeedbackButton(decision as unknown as Decision);
  const showSubmittedFeedback = feedbackModalDetails && feedbackSubmitted;
  const [overridingDecisionCheckboxValue, setOverridingDecisionCheckboxValue] =
    useState(feedbackModalDetails?.isOverridingDecisionAllowed || false);

  const decisionable = decision?.decisionable as UserOnboarding;
  const userOnboarding = decisionable?.data || "{}";

  const title = decision?.decisionableTitle;

  useEffect(() => {
    if (feedbackModalDetails?.isOverridingDecisionAllowed) {
      setOverridingDecisionCheckboxValue(
        feedbackModalDetails?.isOverridingDecisionAllowed,
      );
    }
  }, [feedbackModalDetails?.isOverridingDecisionAllowed]);

  const handleFeedback = async () => {
    if (!feedback) {
      return;
    }
    const input: DecisionFeedbackInput = {
      comment,
      decisionId,
      feedback,
    };

    if (overridingDecisionCheckboxValue) {
      input.overridingDecision = true;
    }

    setIsSubmittingFeedback(true);

    try {
      const response = await handleDecisionFeedback({
        variables: {
          input: {
            input,
          },
        },
      });

      if (response?.data?.handleDecisionFeedback?.errors) {
        dispatchError("Sorry, but something went wrong.");
      } else {
        dispatchSuccess("Your decision feedback was successfully received.");
        await refetch();
      }
    } catch (error) {
      dispatchError("Sorry, but something went wrong.");
    } finally {
      setIsFeedbackModalOpen(false);
      setIsSubmittingFeedback(false);
    }
  };

  let content;
  switch (currentSection) {
    case "submittedInput": {
      content = (
        <ComplianceEntityDetails
          decision={decision as DecisionGraphqlType}
          showUserOnboardingOnly
        />
      );
      break;
    }
    case "events":
      content = (
        <EntityEventTableView entityId={decisionId} resource="decision" />
      );
      break;
    case "entityDetails":
      content = (
        <ComplianceEntityDetails decision={decision as DecisionGraphqlType} />
      );
      break;
    case "auditTrail":
      content = (
        <>
          {(loading || !data) && (
            <KeyValueTableSkeletonLoader
              dataMapping={PAYMENT_ORDER_DETAILS_DATA_MAPPING}
            />
          )}
          {!loading && data && (
            <AuditRecordsHome queryArgs={queryArgs} hideHeadline />
          )}
        </>
      );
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
          data={decision as DecisionGraphqlType}
          verification={middeskVerification}
          boVerifications={boVerifications}
          userOnboarding={userOnboarding}
          hasBeneficialOwnerCheck={hasBeneficialOwnerCheck}
        />
      );
      break;
    case "documents":
      content = (
        <DocumentUploadContainer
          documentable_id={decisionId}
          documentable_type="Decision"
          enableActions={!!decision?.canCreate}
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
                <OverflowTip className="truncate" message={title || ""}>
                  {title}
                </OverflowTip>
              </Heading>
              <div className="ml-4" id="decision-status-badge">
                <ComplianceStatusBadge status={decision?.status} />
              </div>
            </div>
            {showDecisionFeedbackButton && (
              <div className="flex w-1/2 flex-row-reverse">
                <div className="ml-2">
                  <Button
                    buttonType="secondary"
                    onClick={() => {
                      setIsFeedbackModalOpen(true);
                    }}
                  >
                    {feedbackModalDetails.feedbackButtonText}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
        <div className="pt-4">
          {isCounterparty ? (
            <WatchlistProfileView
              decisionable={decision as DecisionGraphqlType}
              verification={middeskVerification || sardineVerification}
            />
          ) : (
            <div>
              <RiskProfileView
                loading={loading}
                verifications={decision?.verifications as Verification[]}
                vendorChecks={
                  (decision as DecisionGraphqlType)?.decisionable
                    ?.vendorChecks || []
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
        {showFeedbackForm && (
          <ConfirmModal
            isOpen={isFeedbackModalOpen}
            setIsOpen={setIsFeedbackModalOpen}
            confirmText={feedbackModalDetails.confirmText}
            cancelText={feedbackModalDetails.cancelText}
            title={feedbackModalDetails.title}
            cancelDisabled={isSubmittingFeedback}
            confirmDisabled={isSubmittingFeedback || comment === ""}
            onConfirm={() => {
              handleFeedback().catch(() => {});
            }}
          >
            <div>
              {feedbackModalDetails.description}
              <div className="mt-4">
                <Textarea
                  name="comment"
                  disabled={feedbackSubmitted}
                  placeholder={feedbackModalDetails.commentPlaceholderText}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={10}
                />

                {feedbackModalDetails.showOverridingDecisionCheckbox && (
                  <div className="mt-2">
                    <FieldGroup direction="left-to-right">
                      <Checkbox
                        checked={overridingDecisionCheckboxValue}
                        name="override-decision-checkbox"
                        id="override-decision-checkbox"
                        onChange={() =>
                          setOverridingDecisionCheckboxValue(
                            !overridingDecisionCheckboxValue,
                          )
                        }
                        disabled={feedbackSubmitted}
                      />
                      <Label id="override-decision-checkbox">
                        Override Decision to Approved
                      </Label>
                    </FieldGroup>
                    <div className="ml-6">
                      <HelpText
                        text={
                          feedbackModalDetails.overridingDecisionCheckboxHint
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ConfirmModal>
        )}
        {showSubmittedFeedback && (
          <ConfirmModal
            title="Decision Feedback"
            isOpen={isFeedbackModalOpen}
            onRequestClose={() => setIsFeedbackModalOpen(false)}
            setIsOpen={() => setIsFeedbackModalOpen(false)}
            onConfirm={() => setIsFeedbackModalOpen(false)}
          >
            <div>
              {feedbackModalDetails.description}
              <div className="mt-4">
                <Textarea
                  name="submitted-comment"
                  disabled={feedbackSubmitted}
                  value={feedbackModalDetails.commentPlaceholderText}
                  onChange={(e) => setComment(e.target.value)}
                  rows={10}
                />

                {feedbackModalDetails.showOverridingDecisionCheckbox && (
                  <div className="mt-2">
                    <FieldGroup direction="left-to-right">
                      <Checkbox
                        checked={feedbackModalDetails.decisionOverridden}
                        name="override-decision-checkbox-submitted"
                        id="override-decision-checkbox-submitted"
                        onChange={() => {}}
                        disabled
                      />
                      <Label id="override-decision-checkbox">
                        Override Decision to Approved
                      </Label>
                    </FieldGroup>
                    <div className="ml-6">
                      <HelpText
                        text={
                          feedbackModalDetails.overridingDecisionCheckboxHint
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ConfirmModal>
        )}
      </div>
    </MTContainer>
  );
}

export default sectionWithNavigator(DecisionView, "entityDetails");
