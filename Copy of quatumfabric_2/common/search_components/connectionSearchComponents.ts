import BooleanSearch from "../../app/components/search/BooleanSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type ConnectionQueryFilter = {
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "show_deleted",
    label: "Include Deleted",
    component: BooleanSearch,
  },
];

export function mapConnectionQueryToVariables(query: ConnectionQueryFilter) {
  return {
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

export function getConnectionSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
