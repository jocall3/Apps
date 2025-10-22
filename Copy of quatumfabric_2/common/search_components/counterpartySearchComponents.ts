import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { DateRangeFormValues } from "../ui-components";
import { LEDGER_SYNC_STATUS_OPTIONS } from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import { COUNTERPARTY } from "../../generated/dashboard/types/resources";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";

export type CounterpartyQueryFilter = {
  name?: string;
  email?: string;
  showDeleted?: string | boolean;
  ledgerSyncStatus?: string;
  accountCollectionPending?: string;
  metadata?: string;
  createdAt?: DateRangeFormValues;
  updatedAt?: DateRangeFormValues;
};

const ACCOUNT_COLLECTION_STATUS_OPTIONS = [
  { value: "true", label: "Pending Account Collection" },
  { value: "false", label: "No Pending Account Collection" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    placeholder: "Name",
  },
  { field: "showDeleted", component: BooleanSearch, label: "Include Deleted" },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "email",
    component: TextSearch,
    label: "Email",
  },
  {
    key: "createdAt",
    field: "createdAt",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    key: "updatedAt",
    field: "updatedAt",
    label: "Updated At",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    field: "ledgerSyncStatus",
    component: ChoiceSearch,
    label: "Accounting Sync Status",
    options: LEDGER_SYNC_STATUS_OPTIONS,
  },
  {
    field: "accountCollectionPending",
    component: ChoiceSearch,
    label: "Account Collection Status",
    options: ACCOUNT_COLLECTION_STATUS_OPTIONS,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: COUNTERPARTY,
  },
];

export function mapCounterpartyQueryToVariables(
  query: CounterpartyQueryFilter,
) {
  return {
    name: query.name,
    email: query.email,
    showDeleted:
      typeof query.showDeleted === "string"
        ? query.showDeleted === "true"
        : query.showDeleted,
    ledgerSyncStatus: query.ledgerSyncStatus,
    createdAt: dateSearchMapper(query.createdAt),
    updatedAt: dateSearchMapper(query.updatedAt),
    accountCollectionPending: query.accountCollectionPending,
    metadata: JSON.stringify(query.metadata),
  };
}

export function getCounterpartySearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
