import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import { LEDGER_TRANSACTION_STATUS_OPTIONS } from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import ButtonTextSearch from "../../app/components/search/ButtonTextSearch";
import { DateRangeFormValues } from "../ui-components";
import { LEDGER_TRANSACTION } from "../../generated/dashboard/types/resources";
import TextSearch from "../../app/components/search/TextSearch";
import LedgerAccountSearch from "../../app/components/search/LedgerAccountSearch";

export type LedgerTransactionQueryFilter = {
  id?: string;
  status?: string;
  description?: string;
  metadata?: string;
  created_at?: DateRangeFormValues;
  effective_at?: DateRangeFormValues;
  bulk_request_id?: string;
  ledger_account_id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "description",
    component: ButtonTextSearch,
    buttonText: "Search by description",
    placeholder: "Search by description",
  },
  {
    field: "id",
    component: ButtonTextSearch,
    buttonText: "Search by ID",
    placeholder: "Search by ID",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "ledger_account_id",
    component: LedgerAccountSearch,
    label: "Ledger Account",
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: LEDGER_TRANSACTION_STATUS_OPTIONS,
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    key: "effective_at",
    field: "effective_at",
    label: "Effective Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    key: "bulk_request_id",
    field: "bulk_request_id",
    component: TextSearch,
    label: "Bulk Request ID",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: LEDGER_TRANSACTION,
  },
];

export function getLedgerTransactionSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export const mapLedgerTransactionQueryToVariables = (
  query: LedgerTransactionQueryFilter,
) => ({
  id: query.id,
  status: query.status,
  description: query.description,
  metadata: JSON.stringify(query.metadata),
  createdAt: dateSearchMapper(query.created_at),
  effectiveAt: dateSearchMapper(query.effective_at),
  bulkRequestId: query.bulk_request_id,
  ledgerAccountId: query.ledger_account_id,
});
