import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { ROLES, PERMISSION_CHOICES } from "./role_definitions";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";

export type GroupQueryFilter = {
  name?: string;
  show_deleted?: string | boolean;
};

export { ROLES };

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Name",
    placeholder: "All Roles",
  },
  ...Object.keys(ROLES).map(
    (role): SearchComponent => ({
      field: role,
      component: ChoiceSearch,
      label: `Permission: ${ROLES[role]}`,
      options: PERMISSION_CHOICES,
    }),
  ),
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

export function getGroupSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function getGroupNameSearchComponent() {
  return [
    {
      field: "name",
      component: TextSearch,
      placeholder: "Filter groups by name",
    },
  ];
}

export function mapGroupQueryToVariables(query: GroupQueryFilter) {
  return {
    name: query.name,
  };
}
