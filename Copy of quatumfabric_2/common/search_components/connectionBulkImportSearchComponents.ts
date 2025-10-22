import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import {
  ConnectionBulkImport__StatusEnum,
  ConnectionBulkImportResourceTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import { makeOptionsFromEnum } from "~/app/utilities/selectUtilities";
import TextSearch from "../../app/components/search/TextSearch";
import UserGroupSearch from "../../app/components/search/UserGroupSearch";

type ConnectionBulkImportQueryFilter = {
  status?: ConnectionBulkImport__StatusEnum;
  filename?: string;
  connection_bulk_import_id?: string;
  user_id?: string;
  entity_id?: string;
  resource_type?: ConnectionBulkImportResourceTypeEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "filename",
    label: "Filename",
    component: TextSearch,
  },
  {
    field: "connection_bulk_import_id",
    label: "Connection Bulk Import ID",
    component: TextSearch,
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: makeOptionsFromEnum(ConnectionBulkImport__StatusEnum),
  },
  {
    field: "resource_type",
    component: ChoiceSearch,
    label: "Resource Type",
    options: Object.values(ConnectionBulkImportResourceTypeEnum).map(
      (value: string) => ({ value, label: value }),
    ),
  },
  {
    field: "user_id",
    label: "User",
    component: UserGroupSearch,
  },
  {
    field: "entity_id",
    label: "Entity ID",
    component: TextSearch,
  },
];

export function mapConnectionBulkImportQueryToVariables(
  query: ConnectionBulkImportQueryFilter,
) {
  return {
    status: query.status,
    filename: query.filename,
    connectionBulkImportId: query.connection_bulk_import_id,
    userId: query.user_id,
    entityId: query.entity_id,
    resourceType: query.resource_type,
  };
}

export function getConnectionBulkImportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
