import React from "react";
import { getDrawerContent } from "~/common/utilities/getDrawerContent";
import {
  BulkResultStatusEnum,
  GetDataIngestionBulkResultsDocument,
} from "~/generated/dashboard/graphqlSchema";
import { DATA_INGESTION_BULK_RESULT } from "~/generated/dashboard/types/resources";
import ListView from "~/app/components/ListView";
import ChoiceSearch from "../../components/search/ChoiceSearch";

type QueryFilter = {
  status?: BulkResultStatusEnum;
};

const DEFAULT_SEARCH_COMPONENTS = [
  {
    field: "status",
    label: "Status",
    component: ChoiceSearch,
    options: [
      { value: BulkResultStatusEnum.Successful, label: "Successful" },
      { value: BulkResultStatusEnum.Failed, label: "Failed" },
    ],
  },
];
const INITIAL_QUERY = {
  orderBy: { request_params_index: "asc" },
};

interface BulkObjectProps {
  bulkImportId: string;
}

export default function BulkResults({ bulkImportId }: BulkObjectProps) {
  return (
    <ListView
      renderDrawerContent={getDrawerContent}
      resource={DATA_INGESTION_BULK_RESULT}
      graphqlDocument={GetDataIngestionBulkResultsDocument}
      mapQueryToVariables={(query: QueryFilter) => ({
        bulkImportId,
        status: query.status,
      })}
      initialQuery={INITIAL_QUERY}
      defaultSearchComponents={DEFAULT_SEARCH_COMPONENTS}
      disableMetadata
      disableQueryURLParams
    />
  );
}
