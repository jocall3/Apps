import React from "react";
import { useHistory } from "react-router";
import ListView from "~/app/components/ListView";
import { Button } from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import { CategorizationMetadataKeysHomeDocument } from "~/generated/dashboard/graphqlSchema";
import { CATEGORIZATION_METADATA_KEY } from "~/generated/dashboard/types/resources";

function CategorizationMetadataValidationsHome() {
  const history = useHistory();

  const rightAction = (
    <Button
      buttonType="primary"
      onClick={() => history.push("metadata_validations/new")}
    >
      New Key
    </Button>
  );

  return (
    <PageHeader
      title="Metadata Validations"
      right={rightAction}
      hideBreadCrumbs
    >
      <ListView
        graphqlDocument={CategorizationMetadataKeysHomeDocument}
        resource={CATEGORIZATION_METADATA_KEY}
        customizableColumns={false}
      />
    </PageHeader>
  );
}

export default CategorizationMetadataValidationsHome;
