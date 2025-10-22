import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import {
  DIRECTION_OPTIONS,
  INCOMING_PAYMENT_DETAILS_STATUS_OPTIONS,
  ISO_CODES,
  PRETTY_PAYMENT_TYPE_MAPPING,
} from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import {
  IncomingPaymentDetailTypeEnum,
  IncomingPaymentDetail__StatusEnum,
} from "../../generated/dashboard/graphqlSchema";
import { DateRangeFormValues } from "../ui-components";
import { INCOMING_PAYMENT_DETAIL } from "../../generated/dashboard/types/resources";

export type IncomingPaymentDetailQueryFilter = {
  internal_account_ids?: Array<string>;
  currency?: string;
  incoming_payment_detail_type: IncomingPaymentDetailTypeEnum;
  metadata?: string;
  status?: IncomingPaymentDetail__StatusEnum;
  direction?: string;
  as_of_date: DateRangeFormValues;
  amount?: {
    lte?: string;
    gte?: string;
  };
  virtual_account_name?: string;
  virtual_account_number?: string;
  virtual_account_id?: string;
};

const IPD_PAYMENT_TYPE_OPTIONS = Object.values(
  IncomingPaymentDetailTypeEnum,
).map((paymentType) => ({
  value: paymentType,
  label: PRETTY_PAYMENT_TYPE_MAPPING[paymentType] || paymentType.toUpperCase(),
}));

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    disabled: false,
    showAllAccountsByDefault: true,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "incoming_payment_detail_type",
    component: ChoiceSearch,
    label: "Payment Type",
    options: IPD_PAYMENT_TYPE_OPTIONS,
  },
  {
    field: "direction",
    component: ChoiceSearch,
    label: "Direction",
    options: DIRECTION_OPTIONS,
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: INCOMING_PAYMENT_DETAILS_STATUS_OPTIONS,
  },
  {
    field: "currency",
    component: ChoiceSearch,
    key: "currency",
    label: "Currency",
    options: ISO_CODES.map((c) => ({ value: c, label: c })),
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
    key: "date",
    field: "as_of_date",
    label: "Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    key: "virtual_account_name",
    field: "virtual_account_name",
    component: TextSearch,
    label: "Virtual Account Name",
  },
  {
    key: "virtual_account_number",
    field: "virtual_account_number",
    component: TextSearch,
    label: "Virtual Account Number",
  },
  {
    key: "virtual_account_id",
    field: "virtual_account_id",
    component: TextSearch,
    label: "Virtual Account Id",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: INCOMING_PAYMENT_DETAIL,
  },
];

export function getIncomingPaymentDetailSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
