import BooleanSearch from "../../app/components/search/BooleanSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type AccountAchSettingQueryFilter = {
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deleted",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [];

export function mapAccountAchSettingQueryToVariables(
  query: AccountAchSettingQueryFilter,
) {
  return {
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

export function getAccountAchSettingSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
