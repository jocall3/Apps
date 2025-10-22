import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import {
  REQUEST_LOGS_METHOD_OPTIONS,
  RESPONSE_STATUS_OPTIONS,
} from "../../app/constants";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import ApiKeySearch from "../../app/components/search/ApiKeySearch";
import { DateRangeFormValues } from "../ui-components";

type RequestLogQueryFilter = {
  path?: string;
  event_time?: DateRangeFormValues;
  request_method?: string;
  response_status?: string;
  idempotency_key?: string;
  api_key_id?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "path",
    component: TextSearch,
    label: "Path",
    placeholder: "All API Request Paths",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    key: "event_time",
    field: "event_time",
    label: "Event Time",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    field: "request_method",
    component: ChoiceSearch,
    label: "Method",
    options: REQUEST_LOGS_METHOD_OPTIONS,
  },
  {
    field: "response_status",
    component: ChoiceSearch,
    label: "Status",
    options: RESPONSE_STATUS_OPTIONS,
  },
  {
    field: "idempotency_key",
    component: TextSearch,
    label: "Idempotency Key",
    placeholder: "Any Idempotency Key",
  },
  {
    field: "api_key_id",
    component: ApiKeySearch,
  },
];

export function mapRequestLogQueryToVariables(query: RequestLogQueryFilter) {
  return {
    eventTime: dateSearchMapper(query.event_time),
    path: query.path,
    requestMethod: query.request_method,
    responseStatus: query.response_status,
    idempotencyKey: query.idempotency_key,
    apiKeyId: query.api_key_id,
  };
}

export function getRequestLogSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
