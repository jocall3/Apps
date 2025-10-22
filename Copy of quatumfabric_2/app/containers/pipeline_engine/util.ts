import { CellEnum } from "~/app/constants";
import ChoiceSearch from "../../components/search/ChoiceSearch";

export const DEFAULT_PIPELINE_ENGINE_RESOURCE_SEARCH_COMPONENTS = [
  {
    field: "cell",
    component: ChoiceSearch,
    label: "Cell",
    defaultValue: CellEnum.US000,
    options: Object.entries(CellEnum).map(([, value]) => ({
      label: value,
      value,
    })),
    isClearable: false,
  },
  {
    field: "live_mode",
    component: ChoiceSearch,
    label: "Live Mode",
    defaultValue: "true",
    options: [
      { value: "true", label: "True" },
      { value: "false", label: "False" },
    ],
    isClearable: false,
  },
];
