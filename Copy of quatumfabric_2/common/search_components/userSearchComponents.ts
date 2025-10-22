import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { ROLES, PERMISSION_CHOICES } from "./role_definitions";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";

export type UserQueryFilter = {
  name?: string;
  id?: string;
  email?: string;
  show_deleted?: string | boolean;
};

export function mapUserQueryToVariables(query: UserQueryFilter) {
  return {
    name: query.name,
    email: query.email,
    id: query.id,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

export { ROLES };

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Name",
    placeholder: "All Users",
  },
  { field: "show_deleted", component: BooleanSearch, label: "Include Deleted" },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "email",
    component: TextSearch,
    label: "Email",
  },
  {
    field: "id",
    component: TextSearch,
    label: "User Id",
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

const ADDITIONAL_SEARCH_COMPONENTS_WITHOUT_ROLES: SearchComponent[] = [
  {
    field: "email",
    component: TextSearch,
    label: "Email",
  },
  {
    field: "id",
    component: TextSearch,
    label: "User Id",
  },
];

export function getUserSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function getUserSearchComponentsWithoutRoles(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS_WITHOUT_ROLES,
    disabled,
  );
}
