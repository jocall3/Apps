import AmountSearch from "../../app/components/search/AmountSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import TextSearch from "../../app/components/search/TextSearch";
import MultiChoiceSearch from "../../app/components/search/MultiChoiceSearch";
import { DIRECTION_OPTIONS } from "../../app/constants";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import {
  RECONCILED_ITEM_TYPE_OPTIONS,
  TRANSACTION_PAYMENT_TYPES,
} from "./transactionSearchComponents";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import { TRANSACTION } from "../../generated/dashboard/types/resources";

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "as_of_date",
    field: "as_of_date",
    label: "Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "payment_type",
    component: ChoiceSearch,
    label: "Payment Type",
    options: TRANSACTION_PAYMENT_TYPES,
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: DIRECTION_OPTIONS,
  },
  {
    field: "counterparty_id",
    component: CounterpartySearch,
  },
  {
    field: "description",
    component: TextSearch,
    label: "Vendor Description",
  },
  {
    field: "vendor_id",
    component: TextSearch,
    label: "Vendor Id",
  },
  {
    key: "amount[gte]",
    field: "amount",
    component: AmountSearch,
    operator: "gte",
    label: "Minimum Amount",
  },
  {
    key: "amount[lte]",
    field: "amount",
    component: AmountSearch,
    operator: "lte",
    label: "Maximum Amount",
  },
  {
    field: "reconciled",
    component: ChoiceSearch,
    label: "Reconciliation Status",
    options: [
      { value: "true", label: "Reconciled" },
      { value: "false", label: "Unreconciled" },
    ],
  },
  {
    field: "reconciled_item_types",
    component: MultiChoiceSearch,
    label: "Reconciled Item Types",
    options: RECONCILED_ITEM_TYPE_OPTIONS,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: TRANSACTION,
  },
];

export function getInternalAccountTransactionSearchComponents(
  disabled?: boolean,
) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
