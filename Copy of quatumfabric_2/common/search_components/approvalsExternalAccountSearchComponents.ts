import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { EXTERNAL_ACCOUNT } from "../../generated/dashboard/types/resources";
import ReviewAsGroupSearch from "../../app/components/search/ReviewAsGroupSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type ApprovalsExternalAccountQueryFilter = {
  status?: string;
  name?: string;
  metadata?: string;
  scopeByPendingMyApproval?: string;
  reviewAsGroupId: string;
  reviewAsGroupSelectedLabel: string;
  includeFutureApprovals: boolean | string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "reviewAsGroupId",
    label: "Approve As",
    component: ReviewAsGroupSearch,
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
    field: "name",
    component: TextSearch,
    label: "Name",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: EXTERNAL_ACCOUNT,
  },
];

export function getApprovalsExternalAccountSearchComponents(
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
