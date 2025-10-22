import BooleanSearch from "../../app/components/search/BooleanSearch";
import TextSearch from "../../app/components/search/TextSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type VendorSubscriptionQueryFilter = {
  config_id?: string;
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "config_id",
    label: "Config ID",
    component: TextSearch,
  },
  {
    field: "show_deleted",
    label: "Include Deleted",
    component: BooleanSearch,
  },
];

export function mapVendorSubscriptionQueryToVariables(
  query: VendorSubscriptionQueryFilter,
) {
  return {
    configId: query.config_id,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

type VendorSubscriptionSearchComponentOptions = {
  disabled?: boolean;
};

export function getVendorSubscriptionSearchComponents(
  searchComponentOptions?: VendorSubscriptionSearchComponentOptions,
) {
  const { disabled = undefined } = searchComponentOptions || {};

  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
