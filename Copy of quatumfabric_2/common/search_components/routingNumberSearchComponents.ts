import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";

export type RoutingNumberQueryFilter = {
  routing_number?: string;
  show_expired?: string | boolean;
  show_invalid?: string | null;
  organization_id?: string | null;
};

const TYPE_CHOICE_OPTIONS = [
  { value: "All", label: "All" },
  { value: "Valid", label: "Valid" },
  { value: "Invalid", label: "Invalid" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "routing_number",
    component: TextSearch,
    label: "Routing Number",
    placeholder: "All Routing Numbers",
  },
  { field: "show_expired", component: BooleanSearch, label: "Include Expired" },
];

export function getRoutingNumberSearchComponents(
  disabled?: boolean,
  organizationId?: string,
) {
  const additionalSearchComponents: SearchComponent[] = [
    {
      key: "show_invalid",
      field: "show_invalid",
      label: "Validity",
      component: ChoiceSearch,
      options: TYPE_CHOICE_OPTIONS,
    },
    {
      field: "organization_id",
      component: TextSearch,
      label: "Organization ID",
      placeholder: organizationId,
    },
  ];

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    additionalSearchComponents,
    disabled,
  );
}
