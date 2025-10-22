import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type InternalAccountQueryFilter = {
  show_inactive?: string | boolean;
  id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "id",
    component: TextSearch,
    label: "Filter by Id",
    placeholder: "All Accounts",
  },
  {
    field: "show_inactive",
    component: BooleanSearch,
    label: "Include Inactive",
  },
];

export function getInternalAccountSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
