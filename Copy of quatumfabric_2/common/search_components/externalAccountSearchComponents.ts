import { startCase } from "lodash";
import {
  ExternalAccountVerificationStatusEnum,
  ExternalAccount__StatusEnum,
} from "~/generated/dashboard/graphqlSchema";
import { makeOptionsFromObject } from "~/app/constants";
import DateSearch, {
  DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
  dateSearchMapper,
} from "~/app/components/search/DateSearch";
import MetadataSearch from "~/app/components/search/MetadataSearch";
import { EXTERNAL_ACCOUNT } from "~/generated/dashboard/types/resources";
import { formatComponents, SearchComponent } from "./searchComponentsHelper";
import ChoiceSearch from "../../app/components/search/ChoiceSearch";
import TextSearch from "../../app/components/search/TextSearch";
import BooleanSearch from "../../app/components/search/BooleanSearch";
import { DateRangeFormValues } from "../ui-components";

export type ExternalAccountMiniQueryFilter = {
  showDeleted?: string | boolean;
};

export type ExternalAccountQueryFilter = {
  name?: string;
  showDeleted?: string | boolean;
  createdAt?: DateRangeFormValues;
  status?: ExternalAccount__StatusEnum;
  verificationStatus?: ExternalAccountVerificationStatusEnum;
  metadata?: string;
};

const DEFAULT_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "name",
    component: TextSearch,
    placeholder: "Name",
  },
  { field: "showDeleted", component: BooleanSearch, label: "Include Deleted" },
];

const DEFAULT_MINI_VIEW_SEARCH_COMPONENTS: SearchComponent[] = [
  { field: "showDeleted", component: BooleanSearch, label: "Include Deleted" },
];

const ADDITIONAL_SEARCH_COMPONENTS: SearchComponent[] = [
  {
    field: "status",
    component: ChoiceSearch,
    label: "Status",
    options: makeOptionsFromObject(
      Object.values(ExternalAccount__StatusEnum).reduce(
        (acc, key) => ({ ...acc, [key]: startCase(key) }),
        {},
      ),
    ),
  },
  {
    field: "verificationStatus",
    component: ChoiceSearch,
    label: "Verification Status",
    options: makeOptionsFromObject(
      Object.values(ExternalAccountVerificationStatusEnum).reduce(
        (acc, key) => ({ ...acc, [key]: startCase(key) }),
        {},
      ),
    ),
  },
  {
    key: "createdAt",
    field: "createdAt",
    label: "Created At",
    options: DATE_SEARCH_FILTER_OPTIONS_WITHOUT_FUTURE,
    dateTimeType: true,
    component: DateSearch,
  },
  {
    field: "metadata",
    component: MetadataSearch,
    resource: EXTERNAL_ACCOUNT,
  },
];

export function mapExternalAccountQueryToVariables(
  query: ExternalAccountQueryFilter,
) {
  return {
    name: query.name,
    showDeleted:
      typeof query.showDeleted === "string"
        ? query.showDeleted === "true"
        : query.showDeleted,
    createdAt: dateSearchMapper(query.createdAt),
    status: query.status,
    verificationStatus: query.verificationStatus,
    metadata: JSON.stringify(query.metadata),
  };
}

export function getExternalAccountSearchComponents(
  miniView?: boolean,
  disabled?: boolean,
) {
  if (miniView)
    return formatComponents(DEFAULT_MINI_VIEW_SEARCH_COMPONENTS, [], disabled);

  return formatComponents(
    DEFAULT_SEARCH_COMPONENTS,
    ADDITIONAL_SEARCH_COMPONENTS,
    disabled,
  );
}
