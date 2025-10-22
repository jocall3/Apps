import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import { DateRangeFormValues } from "../ui-components";
import { EXPECTED_PAYMENT } from "../../generated/dashboard/types/resources";

export type ExpectedPaymentMatchQueryFilter = {
  amount?: {
    lte?: string;
    gte?: string;
  };
  description?: string;
  date?: DateRangeFormValues;
  metadata?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "date",
    field: "date",
    label: "Expected Date",
    component: DateSearch,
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
    key: "description",
    field: "description",
    component: TextSearch,
    label: "Description",
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: EXPECTED_PAYMENT,
  },
];

export function getExpectedPaymentMatchSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
