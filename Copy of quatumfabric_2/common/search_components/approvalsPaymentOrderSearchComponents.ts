import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import AccountSearch from "../../app/components/search/AccountSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import ReviewAsGroupSearch from "../../app/components/search/ReviewAsGroupSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { DateRangeFormValues } from "../ui-components";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import {
  PAYMENT_TYPE_OPTIONS_WITH_PRIORITY,
  DIRECTION_OPTIONS,
} from "../../app/constants";
import { PAYMENT_ORDER } from "../../generated/dashboard/types/resources";

export type ApprovalsPaymentOrderQueryFilter = {
  status?: string;
  type_with_priority?: string;
  description?: string;
  direction?: string;
  amount?: {
    lte?: string;
    gte?: string;
  };
  effective_date?: DateRangeFormValues;
  counterparty_id?: string;
  originating_account_id?: string;
  metadata?: string;
  scopeByPendingMyApproval?: string;
  scopeByPendingReviewer?: string;
  created_at?: DateRangeFormValues;
  reviewAsGroupId: string;
  reviewAsAdminOverride: string;
  reviewAsGroupSelectedLabel: string;
  includeFutureApprovals: boolean | string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "reviewAsGroupId",
    label: "Approve As",
    component: ReviewAsGroupSearch,
    includeAdminOverride: true,
  },
];

const DEFAULT_SEARCH_COMPONENTS_SEQUENTIAL_APPROVALS: SearchComponent[] = [
  {
    field: "reviewAsGroupId",
    label: "Approve As",
    component: ReviewAsGroupSearch,
    includeAdminOverride: true,
  },
  {
    field: "includeFutureApprovals",
    label: "Include Future Approvals",
    component: BooleanSearch,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "originating_account_id",
    component: AccountSearch,
    label: "Originating Account",
  },
  {
    field: "type_with_priority",
    component: ChoiceSearch,
    label: "Payment Type",
    options: PAYMENT_TYPE_OPTIONS_WITH_PRIORITY,
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: DIRECTION_OPTIONS,
  },
  {
    field: "counterparty_id",
    component: CounterpartySearch,
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Created Date",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    key: "effective_date",
    field: "effective_date",
    label: "Effective Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    key: "amount[gte]",
    field: "amount",
    component: AmountSearch,
    operator: "gte",
    label: "Minimum Amount",
  },
  {
    key: "amount[lte]",
    field: "amount",
    component: AmountSearch,
    operator: "lte",
    label: "Maximum Amount",
  },
  {
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: PAYMENT_ORDER,
  },
];

export function getApprovalsPaymentOrderSearchComponents(
  sequentialApprovalRulesEnabled: boolean,
  reviewAsSearch?: boolean | null,
  disabled?: boolean,
) {
  const defaultSearchComponents = sequentialApprovalRulesEnabled
    ? DEFAULT_SEARCH_COMPONENTS_SEQUENTIAL_APPROVALS
    : DEFAULT_SEARCH_COMPONENTS;

  return formatComponents(
    reviewAsSearch ? defaultSearchComponents : [],
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
