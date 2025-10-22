import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import DateSearch, {
  dateSearchMapper,
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
} from "../../app/components/search/DateSearch";
import { DateRangeFormValues } from "../ui-components";

type ComplianceRuleQueryFilter = {
  name?: string;
  created_at?: DateRangeFormValues;
  action?: string;
};

const ACTION_OPTIONS = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Very High", value: "very_high" },
];

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Name",
    placeholder: "Rule Name",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "action",
    component: ChoiceSearch,
    label: "Action",
    options: ACTION_OPTIONS,
  },
  {
    key: "created_at",
    field: "created_at",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
];

export function mapComplianceRuleQueryToVariables(
  query: ComplianceRuleQueryFilter,
) {
  return {
    name: query.name,
    createdAt: dateSearchMapper(query.created_at),
    action: query.action,
  };
}

export function getComplianceSearchComponents(disabled?: boolean) {
  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
