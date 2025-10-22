import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type WebhookEndpointQueryFilter = {
  url?: string;
  showDeleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "url",
    component: TextSearch,
    label: "Webhook URL",
    placeholder: "All Webhook URLs",
  },
  { field: "showDeleted", component: BooleanSearch, label: "Include Deleted" },
];

export function getWebhookEndpointsSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}

export function mapWebhookEndpointQueryToVariables(
  query: WebhookEndpointQueryFilter,
) {
  return {
    url: query.url,
    showDeleted:
      typeof query.showDeleted === "string"
        ? query.showDeleted === "true"
        : query.showDeleted,
  };
}
