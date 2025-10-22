import React from "react";
import { DATA_INGESTION_BULK_IMPORT } from "~/generated/dashboard/types/resources";
import {
  GetDataIngestionBulkImportsDocument,
  DataIngestion__ResourceTypeEnum,
} from "~/generated/dashboard/graphqlSchema";
import ListView from "~/app/components/ListView";
import ChoiceSearch from "../../components/search/ChoiceSearch";
import TextSearch from "../../components/search/TextSearch";
import { Button, PageHeader } from "~/common/ui-components";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";

type QueryFilter = {
  resource_type?: DataIngestion__ResourceTypeEnum;
  id?: string;
};

const DEFAULT_SEARCH_COMPONENTS = [
  {
    field: "id",
    component: TextSearch,
    label: "ID",
    placeholder: "Import ID",
  },
];

const ADDITIONAL_SEARCH_COMPONENTS = [
  {
    field: "resource_type",
    component: ChoiceSearch,
    label: "Resource",
    options: [
      {
        value: DataIngestion__ResourceTypeEnum.Transaction,
        label: "Transaction",
      },
      {
        value: DataIngestion__ResourceTypeEnum.ExpectedPayment,
        label: "Expected Payment",
      },
    ],
  },
];

function DataIngestionBulkImportsHome() {
  const handleLinkClick = useHandleLinkClick();

  return (
    <PageHeader
      title="Imports"
      crumbs={[{ name: "Data Import" }]}
      right={
        <Button
          buttonType="primary"
          onClick={(e) => {
            handleLinkClick("/imports/new", e);
          }}
          isSubmit
        >
          Import New
        </Button>
      }
    >
      <ListView
        resource={DATA_INGESTION_BULK_IMPORT}
        graphqlDocument={GetDataIngestionBulkImportsDocument}
        mapQueryToVariables={(query: QueryFilter) => ({
          id: query.id,
          resourceType: query.resource_type,
        })}
        defaultSearchComponents={DEFAULT_SEARCH_COMPONENTS}
        additionalSearchComponents={ADDITIONAL_SEARCH_COMPONENTS}
        disableMetadata
        disableQueryURLParams
      />
    </PageHeader>
  );
}

export default DataIngestionBulkImportsHome;
