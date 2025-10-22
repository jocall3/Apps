import React, { useContext } from "react";
import { Layout, PageHeader } from "~/common/ui-components";
import { useDataIngestionBulkResultDetailsTableQuery } from "~/generated/dashboard/graphqlSchema";
import { DATA_INGESTION_BULK_RESULT } from "~/generated/dashboard/types/resources";
import DetailsTable from "~/app/components/DetailsTable";
import DataIngestionBulkImportContext from "~/app/contexts/DataIngestionBulkImportContext";

type RouterProps = {
  match: {
    params: {
      bulk_import_id?: string;
      bulk_result_id: string;
    };
  };
  hideBreadCrumbs?: boolean;
};

function BulkResultView({
  match: {
    params: {
      bulk_import_id: bulkImportIdFromRoute,
      bulk_result_id: bulkResultId,
    },
  },
  hideBreadCrumbs = false,
}: RouterProps) {
  // TODO[will]: This is a workaround for getDrawerContent accepting only a single "id" arg; the "right" fix is
  // probably to change that API, but this code probably won't last long.
  const bulkImportIdFromContext = useContext(DataIngestionBulkImportContext);
  const bulkImportId = bulkImportIdFromRoute || bulkImportIdFromContext;

  return (
    <PageHeader
      title="Result"
      hideBreadCrumbs={hideBreadCrumbs}
      crumbs={[
        { name: "Data Import" },
        {
          name: "Imports",
          path: "/imports",
        },
        {
          name: "Import",
          path: `/imports/${bulkImportId}`,
        },
      ]}
    >
      <Layout
        primaryContent={
          <DetailsTable
            graphqlQuery={useDataIngestionBulkResultDetailsTableQuery}
            id={bulkResultId}
            constantQueryVariables={{ bulkImportId }}
            resource={DATA_INGESTION_BULK_RESULT}
          />
        }
      />
    </PageHeader>
  );
}

export default BulkResultView;
