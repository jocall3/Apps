import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import TextSearch from "../../app/components/search/TextSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import { VIRTUAL_ACCOUNT } from "../../generated/dashboard/types/resources";

export type VirtualAccountQueryFilter = {
  virtual_account_number?: string;
  virtual_account_name?: string;
  internal_account_ids?: Array<string>;
  show_deleted?: boolean;
  metadata?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    label: "Internal Account",
    disabled: false,
    showAllAccountsByDefault: true,
  },
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deleted",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "virtual_account_number",
    field: "virtual_account_number",
    component: TextSearch,
    label: "Virtual Account Number",
    helpText: `Use double quotes (“1234") when using partial account numbers. This could take additional time to filter.`,
  },
  {
    key: "virtual_account_name",
    field: "virtual_account_name",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: VIRTUAL_ACCOUNT,
  },
];

export function getVirtualAccountSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
