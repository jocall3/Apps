import React from "react";
import * as Sentry from "@sentry/browser";
import { debounce } from "lodash";
import { Button, Layout, PageHeader } from "~/common/ui-components";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import {
  useDataIngestionBulkImportDetailsTableQuery,
  useDataIngestionBulkImportUrlLazyQuery,
  useCurrentOrganizationQuery,
} from "~/generated/dashboard/graphqlSchema";
import { DATA_INGESTION_BULK_IMPORT } from "~/generated/dashboard/types/resources";
import DetailsTable from "~/app/components/DetailsTable";
import { useDispatchContext } from "~/app/MessageProvider";
import DataIngestionBulkImportContext from "~/app/contexts/DataIngestionBulkImportContext";
import BulkResults from "./BulkResults";

type RouterProps = {
  match: {
    params: {
      bulk_import_id: string;
    };
  };
};

function Actions({ bulkImportId }: { bulkImportId: string }) {
  const {
    loading: organizationDataLoading,
    data: organizationData,
    error: organizationDataError,
  } = useCurrentOrganizationQuery();
  const { dispatchError } = useDispatchContext();
  const handleLinkClick = useHandleLinkClick();

  const [getBulkImportUrlQuery] = useDataIngestionBulkImportUrlLazyQuery();

  const isEnabled =
    organizationDataLoading || organizationDataError || !organizationData
      ? false
      : organizationData.currentOrganization.canEdit;

  const onDownloadClick = debounce(
    () => {
      void getBulkImportUrlQuery({
        variables: {
          id: bulkImportId,
        },
      })
        .then(({ data }) => {
          if (data?.dataIngestionBulkImport?.fileUrl) {
            window.open(data.dataIngestionBulkImport.fileUrl);
          } else {
            dispatchError(
              "Failed to download. If this persists please contact your Modern Treasury administrator",
            );
          }
        })
        .catch((err) => {
          Sentry.captureException(err);
        });
    },
    1000,
    { leading: true, trailing: true },
  );

  return (
    <div className="grid grid-flow-col gap-3">
      <Button onClick={onDownloadClick} disabled={!isEnabled}>
        Export
      </Button>
      <Button
        buttonType="primary"
        onClick={(e) => {
          handleLinkClick("/reconcile", e);
        }}
        isSubmit
      >
        Reconcile
      </Button>
    </div>
  );
}

function BulkImportView({
  match: {
    params: { bulk_import_id: bulkImportId },
  },
}: RouterProps) {
  return (
    <DataIngestionBulkImportContext.Provider value={bulkImportId}>
      <PageHeader
        title="Import"
        right={<Actions bulkImportId={bulkImportId} />}
        crumbs={[
          { name: "Data Import" },
          {
            name: "Imports",
            path: "/imports",
          },
        ]}
      >
        <Layout
          primaryContent={
            <DetailsTable
              graphqlQuery={useDataIngestionBulkImportDetailsTableQuery}
              id={bulkImportId}
              resource={DATA_INGESTION_BULK_IMPORT}
            />
          }
          secondaryContent={<BulkResults bulkImportId={bulkImportId} />}
        />
      </PageHeader>
    </DataIngestionBulkImportContext.Provider>
  );
}

export default BulkImportView;
