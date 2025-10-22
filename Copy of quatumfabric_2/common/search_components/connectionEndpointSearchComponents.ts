import { EndpointLabelEnum } from "~/generated/dashboard/graphqlSchema";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type ConnectionEndpointQueryFilter = {
  label?: string;
  endpoint_id?: string;
  connection_endpoint_id?: string;
  show_deleted?: string | boolean;
};

const labelOptions = Object.values(EndpointLabelEnum).map((value) => ({
  label: value,
  value,
}));

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "label",
    label: "Label",
    component: ChoiceSearch,
    options: labelOptions,
  },
  {
    field: "show_deleted",
    label: "Include Deleted",
    component: BooleanSearch,
  },
];

const BASE_ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "endpoint_id",
    label: "Endpoint ID",
    component: TextSearch,
  },
  {
    field: "connection_endpoint_id",
    label: "Connection Endpoint ID",
    component: TextSearch,
  },
];

const CONNECTION_ID_SEARCH = {
  field: "connection_id",
  label: "Connection ID",
  component: TextSearch,
};

export function mapConnectionEndpointQueryToVariables(
  query: ConnectionEndpointQueryFilter,
) {
  return {
    endpointId: query.endpoint_id,
    connectionEndpointId: query.connection_endpoint_id,
    label: query.label,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

type ConnectionEndpointSearchComponentOptions = {
  disabled?: boolean;
  includeConnectionSearch?: boolean;
};

export function getConnectionEndpointSearchComponents(
  searchComponentOptions?: ConnectionEndpointSearchComponentOptions,
) {
  const { disabled = undefined, includeConnectionSearch = true } =
    searchComponentOptions || {};

  const additionalSearchComponents = [...BASE_ADDITIONAL_SEARCH_COMPONENTS];
  if (includeConnectionSearch) {
    additionalSearchComponents.push(CONNECTION_ID_SEARCH);
  }

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    BASE_ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
