import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";

type CustomProcessingWindowQueryFilter = {
  connection_id?: string;
  custom_processing_window_id?: string;
  config_id?: string;
  show_deleted?: string | boolean;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "config_id",
    label: "Config ID",
    component: TextSearch,
  },
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deleted",
  },
];

const CONNECTION_ID_SEARCH = {
  field: "connection_id",
  label: "Connection ID",
  component: TextSearch,
};

const BASE_ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "custom_processing_window_id",
    label: "Custom Processing Window ID",
    component: TextSearch,
  },
];

export function mapCustomProcessingWindowQueryToVariables(
  query: CustomProcessingWindowQueryFilter,
) {
  return {
    connectionId: query.connection_id,
    customProcessingWindowId: query.custom_processing_window_id,
    configId: query.config_id,
    showDeleted:
      typeof query.show_deleted === "string"
        ? query.show_deleted === "true"
        : query.show_deleted,
  };
}

type CustomProcessingWindowSearchComponentOptions = {
  disabled?: boolean;
  includeConnectionSearch?: boolean;
};

export function getCustomProcessingWindowSearchComponents(
  searchComponentOptions?: CustomProcessingWindowSearchComponentOptions,
) {
  const { disabled = undefined, includeConnectionSearch = true } =
    searchComponentOptions || {};

  const additionalSearchComponents = [...BASE_ADDITIONAL_SEARCH_COMPONENTS];
  if (includeConnectionSearch) {
    additionalSearchComponents.push(CONNECTION_ID_SEARCH);
  }

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    additionalSearchComponents,
    disabled,
  );
}
