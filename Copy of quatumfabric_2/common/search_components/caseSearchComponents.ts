import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import {
  Case__StatusEnum,
  DecisionableTypeEnum,
  Decision__ScoreEnum,
  Decision__StatusEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { CASE } from "../../generated/dashboard/types/resources";

export type CaseQueryFilter = {
  decisionable_type?: DecisionableTypeEnum;
  caseable_score?: Decision__ScoreEnum;
  status?: Case__StatusEnum;
  caseable_status?: Decision__StatusEnum;
  scopeByPendingMyApproval?: boolean;
  created_at?: DateRangeFormValues;
  metadata?: string;
};

const CASEABLE_STATUSES_OPTIONS = [
  { label: "Pending", value: "pending" },
  { label: "Needs Approval", value: "needs_approval" },
  { label: "Approved", value: "approved" },
  { label: "Denied", value: "denied" },
];

const COMPLIANCE_TYPES_OPTIONS = [
  { label: "User Onboarding", value: DecisionableTypeEnum.UserOnboarding },
  { label: "Payment Order", value: DecisionableTypeEnum.PaymentOrder },
  {
    label: "Incoming Payment Detail",
    value: DecisionableTypeEnum.IncomingPaymentDetail,
  },
  {
    label: "Counterparty",
    value: DecisionableTypeEnum.Counterparty,
  },
];

const RISK_LEVELS_OPTIONS = [
  { label: "Very High", value: "very_high" },
  { label: "High", value: "high" },
  { label: "Medium", value: "medium" },
  { label: "Low", value: "low" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "decisionable_type",
    label: "Type",
    component: ChoiceSearch,
    options: COMPLIANCE_TYPES_OPTIONS,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "caseable_score",
    component: ChoiceSearch,
    label: "Risk Level",
    options: RISK_LEVELS_OPTIONS,
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: CASE,
  },
];

export function getCaseSearchComponents(
  scopeByPendingMyApproval?: boolean | null,
  disabled?: boolean,
) {
  const additionalComponents = [...ADDITIONAL_SEARCH_COMPONENTS];

  if (!scopeByPendingMyApproval) {
    additionalComponents.unshift({
      field: "caseable_status",
      component: ChoiceSearch,
      label: "Status",
      options: CASEABLE_STATUSES_OPTIONS,
    });
  }

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    additionalComponents,
    disabled,
  );
}
