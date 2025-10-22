import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { BULK_IMPORT_RESOURCE_OPTIONS } from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import UserGroupSearch from "../../app/components/search/UserGroupSearch";
import { DateRangeFormValues } from "../ui-components";

export type BulkImportQueryFilter = {
  resource_type?: string;
  created_at?: DateRangeFormValues;
  bulk_import_id?: string;
  filename?: string;
  user_id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "bulk_import_id",
    label: "Bulk Import ID",
    component: TextSearch,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "created_at",
    field: "created_at",
    label: "Timestamp",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    field: "resource_type",
    component: ChoiceSearch,
    label: "Resource",
    options: BULK_IMPORT_RESOURCE_OPTIONS,
  },
  {
    field: "filename",
    label: "Filename",
    component: TextSearch,
  },
  {
    field: "user_id",
    label: "User",
    component: UserGroupSearch,
  },
];

export function getBulkImportSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
