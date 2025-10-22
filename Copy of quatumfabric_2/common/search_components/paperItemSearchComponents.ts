import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import CounterpartySearch from "../../app/components/search/CounterpartySearch";
import AmountSearch from "../../app/components/search/AmountSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS,
} from "../../app/components/search/DateSearch";
import MetadataSearch from "../../app/components/search/MetadataSearch";
import { PAPER_ITEM_STATUS_OPTIONS } from "../../app/constants";
import { DateRangeFormValues } from "../ui-components";
import { PaperItem__StatusEnum } from "../../generated/dashboard/graphqlSchema";
import MultiAccountSearch from "../../app/components/search/MultiAccountSearch";
import { PAPER_ITEM } from "../../generated/dashboard/types/resources";

export type PaperItemQueryFilter = {
  amount?: {
    lte?: string;
    gte?: string;
  };
  deposit_date?: DateRangeFormValues;
  counterparty_id?: string;
  internal_account_ids?: Array<string>;
  metadata?: string;
  status?: PaperItem__StatusEnum;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "internal_account_ids",
    component: MultiAccountSearch,
    showAllAccountsByDefault: true,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "counterparty_id",
    component: CounterpartySearch,
  },
  {
    key: "deposit_date",
    field: "deposit_date",
    label: "Deposit Date",
    options: DATE_SEARCH_FILTER_OPTIONS,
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
    field: "metadata",
    component: MetadataSearch,
    resource: PAPER_ITEM,
  },
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: PAPER_ITEM_STATUS_OPTIONS,
  },
];

export function getPaperItemSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
