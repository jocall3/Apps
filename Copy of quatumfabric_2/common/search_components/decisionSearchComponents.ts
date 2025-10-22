import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import {
  DecisionableTypeEnum,
  Decision__ScoreEnum,
  Decision__StatusEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { DECISION } from "../../generated/dashboard/types/resources";

export type DecisionQueryFilter = {
  decisionable_type?: DecisionableTypeEnum;
  score?: Decision__ScoreEnum;
  status?: Decision__StatusEnum;
  created_at?: DateRangeFormValues;
  metadata?: string;
};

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

const DECISIONS_STATUSES_OPTIONS = [
  { label: "Pending", value: "pending" },
  { label: "Needs Approval", value: "needs_approval" },
  { label: "Approved", value: "approved" },
  { label: "Denied", value: "denied" },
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
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: DECISIONS_STATUSES_OPTIONS,
  },
  {
    field: "score",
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
    resource: DECISION,
  },
];

export function getDecisionSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
