import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { Product__TypeEnum } from "../../generated/dashboard/graphqlSchema";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import MultiChoiceSearch from "../../app/components/search/MultiChoiceSearch";

export type SuperAdminQueryFilter = {
  name?: string;
  creation_source?: string;
  cell?: string;
  live?: string | boolean;
  active_product_types?: [string];
  show_deleted?: string | boolean;
  organization_id?: string;
};

const LIVE_STATUS_OPTIONS = [
  { value: "true", label: "Live" },
  { value: "false", label: "Sandbox" },
];

const CREATION_SOURCE_OPTIONS = [
  { value: "admin", label: "Admin" },
  { value: "self_serve", label: "Self Serve" },
];

const PRODUCT_OPTIONS = [
  { value: Product__TypeEnum.Payments, label: "Payments" },
  { value: Product__TypeEnum.Ledgers, label: "Ledgers" },
  { value: Product__TypeEnum.Compliance, label: "Compliance" },
  { value: Product__TypeEnum.VirtualAccounts, label: "Virtual Accounts" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Name",
    placeholder: "All Organizations",
  },
  { field: "show_deleted", component: BooleanSearch, label: "Include Deleted" },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "active_product_types",
    component: MultiChoiceSearch,
    label: "With Live Products",
    options: PRODUCT_OPTIONS,
  },
  {
    field: "live",
    component: ChoiceSearch,
    label: "Live",
    options: LIVE_STATUS_OPTIONS,
  },
  {
    field: "creation_source",
    component: ChoiceSearch,
    label: "Creation Source",
    options: CREATION_SOURCE_OPTIONS,
  },
  {
    field: "organization_id",
    component: TextSearch,
    label: "Organization Id",
  },
  {
    field: "cell",
    component: TextSearch,
    label: "Cell",
  },
];

export function getSuperAdminSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
