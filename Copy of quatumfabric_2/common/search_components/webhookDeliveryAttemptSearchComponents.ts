import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";

export type WebhookDeliveryAttemptQueryFilter = {
  created_at?: DateRangeFormValues;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "created_at",
    field: "created_at",
    label: "Time",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
];

export function getWebhookDeliveryAttemptSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
