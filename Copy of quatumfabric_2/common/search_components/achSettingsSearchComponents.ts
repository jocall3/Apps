import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import TextSearch from "../../app/components/search/TextSearch";

type AchSettingQueryFilter = {
  id?: string;
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "id",
    label: "ID",
    component: TextSearch,
  },
  {
    field: "show_deleted",
    label: "Include Deleted",
    component: BooleanSearch,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [];

export function mapAchSettingQueryToVariables(query: AchSettingQueryFilter) {
  return {
    id: query.id,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

export function getAchSettingSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
