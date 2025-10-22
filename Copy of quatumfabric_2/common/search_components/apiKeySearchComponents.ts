import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type ApiKeyQueryFilter = {
  name?: string;
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    placeholder: "All API Keys",
  },
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deactivated",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [];

export function getAPIKeySearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
