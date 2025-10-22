import React from "react";
import { useHistory } from "react-router-dom";
import DetailsTable from "~/app/components/DetailsTable";
import ListView from "~/app/components/ListView";
import { Button, Layout, SectionNavigator } from "~/common/ui-components";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import {
  CategorizationMetadataValuesForAssociatedEntitiesDocument,
  useCategorizationMetadataKeyDetailsTableQuery,
} from "~/generated/dashboard/graphqlSchema";
import {
  CATEGORIZATION_METADATA_KEY,
  CATEGORIZATION_METADATA_VALUE,
} from "~/generated/dashboard/types/resources";
import sectionWithNavigator from "../sectionWithNavigator";

interface CategorizationMetadataValidationViewProps {
  match: {
    params: {
      metadata_validation_id: string;
    };
  };
  setCurrentSection: (section: string) => void;
  currentSection: string;
}

function CategorizationMetadataValidationView({
  match: {
    params: { metadata_validation_id: categorizationMetadataKeyId },
  },
  currentSection,
  setCurrentSection,
}: CategorizationMetadataValidationViewProps) {
  const history = useHistory();

  const editRuleButton = (
    <Button
      className="ml-4"
      buttonType="primary"
      onClick={() => history.push(`${categorizationMetadataKeyId}/edit`)}
    >
      Edit Validation
    </Button>
  );

  const sections = {
    values: "Values",
  };

  let content;
  switch (currentSection) {
    case "values":
      content = (
        <ListView
          graphqlDocument={
            CategorizationMetadataValuesForAssociatedEntitiesDocument
          }
          disableQueryURLParams
          resource={CATEGORIZATION_METADATA_VALUE}
          constantQueryVariables={{
            categorizationMetadataKeyId,
          }}
          customizableColumns={false}
        />
      );
      break;
    default:
      content = null;
  }

  return (
    <PageHeader
      title="Category"
      crumbs={[
        {
          name: "Metadata Validations",
        },
        {
          name: "Category",
          path: "/settings/metadata_validations",
        },
      ]}
      right={editRuleButton}
    >
      <Layout
        ratio="1/3"
        primaryContent={
          <DetailsTable
            graphqlQuery={useCategorizationMetadataKeyDetailsTableQuery}
            id={categorizationMetadataKeyId}
            resource={CATEGORIZATION_METADATA_KEY}
          />
        }
        secondaryContent={
          <div className="mt-4">
            <SectionNavigator
              sections={sections}
              currentSection={currentSection}
              onClick={(section: string) => setCurrentSection(section)}
            />
            {content}
          </div>
        }
      />
    </PageHeader>
  );
}

export default sectionWithNavigator(
  CategorizationMetadataValidationView,
  "values",
);
