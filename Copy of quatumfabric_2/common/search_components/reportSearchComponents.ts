import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import TextSearch from "../../app/components/search/TextSearch";

export type ReportQueryFilter = {
  name?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    label: "Name",
    placeholder: "All Reports",
  },
];

export function getReportSearchComponents(disabled?: boolean) {
  return formatComponents(DEFAULT_SEARCH_COMPONENTS, [], disabled);
}
