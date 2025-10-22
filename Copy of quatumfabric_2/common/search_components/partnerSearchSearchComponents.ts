import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type PartnerSearchQueryFilter = {
  organization_name?: string;
  rapid_underwriter_partner?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "organization_name",
    component: TextSearch,
    label: "Organization Name",
    placeholder: "All Partner Searches",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "rapid_underwriter_partner",
    component: BooleanSearch,
    label: "Rapid Underwriter Partner Matches",
  },
];

export function getPartnerSearchSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
