import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import AutosuggestTextSearch from "../../app/components/search/AutosuggestTextSearch";
import TextSearch from "../../app/components/search/TextSearch";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import {
  AUDIT_RECORD_EVENT_NAME_SUGGESTION_OPTIONS,
  AUDIT_RECORD_ENTITY_TYPE_OPTIONS,
  AUDIT_RECORD_ACTOR_TYPE_OPTIONS,
} from "../../app/constants";
import AuditActorSearch from "../../app/components/AuditActorSearch";
import { DateRangeFormValues } from "../ui-components";
import { ExportDetailsViewQuery } from "../../generated/dashboard/graphqlSchema";

export type AuditTrailQueryFilter = {
  event_name?: string;
  event_time?: DateRangeFormValues;
  entity_id?: string;
  entity_type?: string;
  actor_type?: string;
  actor_id?: string;
};

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "event_name",
    component: AutosuggestTextSearch,
    label: "Event Name",
    placeholder: "Search",
    suggestions: AUDIT_RECORD_EVENT_NAME_SUGGESTION_OPTIONS,
    helpText: "Use double quotes if filtering by partial event names.",
  },
  {
    key: "event_time",
    field: "event_time",
    label: "Time",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    component: DateSearch,
    dateTimeType: true,
  },
  {
    field: "entity_id",
    component: TextSearch,
    placeholder: "Entity ID",
    label: "Entity ID",
  },
  {
    field: "entity_type",
    component: ChoiceSearch,
    label: "Entity Type",
    options: AUDIT_RECORD_ENTITY_TYPE_OPTIONS,
  },
  {
    field: "actor_type",
    component: ChoiceSearch,
    label: "Actor Type",
    options: AUDIT_RECORD_ACTOR_TYPE_OPTIONS,
  },
];

export function getAuditTrailSearchComponents(
  actor: Record<string, string> = {},
  disabled?: boolean,
) {
  const defaultComponents: SearchComponent[] = [
    {
      field: "actor_id",
      component: AuditActorSearch,
      actor,
      includeTopFilterMargin: true,
    },
  ];

  return formatComponents(
    defaultComponents,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}

export function getAuditTrailExportParams(data: ExportDetailsViewQuery): {
  actor: Record<string, string>;
} {
  const filters = JSON.parse(data.export?.filters as string) as {
    actor_id: string;
    actor_type: string;
  };

  return {
    actor: {
      actorType: filters.actor_type,
      actorId: filters.actor_id,
    },
  };
}
