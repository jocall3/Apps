import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type UserInvitationQueryFilter = {
  email?: string;
  show_expired?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "email",
    component: TextSearch,
    label: "Filter by Email",
    placeholder: "All Invites",
  },
  { field: "show_expired", component: BooleanSearch, label: "Include Expired" },
];

export function getUserInvitationSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
