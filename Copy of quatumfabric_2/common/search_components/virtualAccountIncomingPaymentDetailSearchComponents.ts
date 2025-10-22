import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import {
  DIRECTION_OPTIONS,
  INCOMING_PAYMENT_DETAILS_STATUS_OPTIONS,
  ISO_CODES,
  PAYMENT_TYPE_OPTIONS,
} from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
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

export type VirtualAccountIncomingPaymentDetailQueryFilter = {
  currency?: string;
  incoming_payment_detail_type?: IncomingPaymentDetailTypeEnum;
  metadata?: string;
  status?: IncomingPaymentDetail__StatusEnum;
  direction?: string;
  as_of_date?: DateRangeFormValues;
  amount?: {
    lte?: string;
    gte?: string;
  };
  virtualAccountId: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "incoming_payment_detail_type",
    component: ChoiceSearch,
    label: "Payment Type",
    options: PAYMENT_TYPE_OPTIONS,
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
    key: "as_of_date",
    field: "as_of_date",
    label: "Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
    component: DateSearch,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: INCOMING_PAYMENT_DETAIL,
  },
];

export function getVirtualAccountIncomingPaymentDetailSearchComponents(
  disabled?: boolean,
) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
