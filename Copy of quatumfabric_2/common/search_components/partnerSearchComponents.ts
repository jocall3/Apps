import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";

export type PartnerQueryFilter = {
  name?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Partner Name",
    placeholder: "All Partners",
  },
];

export function getPartnerSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
