import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import {
  EVENTS_NAME_OPTIONS,
  EVENTS_RESOURCE_OPTIONS,
} from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";

export type EventQueryFilter = {
  name?: string;
  event_time?: DateRangeFormValues;
  entity_id?: string;
  resource?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "resource",
    component: ChoiceSearch,
    label: "Resource",
    options: EVENTS_RESOURCE_OPTIONS,
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: ChoiceSearch,
    label: "Event",
    options: EVENTS_NAME_OPTIONS,
  },
  {
    key: "event_time",
    field: "event_time",
    label: "Event Time",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    field: "entity_id",
    component: TextSearch,
    label: "Entity ID",
  },
];

export function getEventSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
