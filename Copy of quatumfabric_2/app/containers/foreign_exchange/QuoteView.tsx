import React from "react";
import DetailsTable from "~/app/components/DetailsTable";
import MetadataView from "~/app/components/MetadataView";
import { Layout, PageHeader, SectionNavigator } from "~/common/ui-components";
import {
  useQuoteDetailsTableQuery,
  useQuoteViewQuery,
} from "~/generated/dashboard/graphqlSchema";
import { QUOTE } from "~/generated/dashboard/types/resources";
import sectionWithNavigator from "../sectionWithNavigator";

interface QuoteViewProps {
  match: {
    params: {
      quote_id: string;
    };
  };
  setCurrentSection: (section: string) => void;
  currentSection: string;
}

function QuoteView({
  match: {
    params: { quote_id: quoteId },
  },
  setCurrentSection,
  currentSection,
}: QuoteViewProps) {
  const { loading, data, error } = useQuoteViewQuery({
    variables: {
      id: quoteId,
    },
  });
  const quote = !data || loading || error ? null : data.quote;

  const sections = {
    metadata: "Metadata",
  };

  let content;
  switch (currentSection) {
    case "metadata":
      content = !loading && quote && (
        <MetadataView
          initialMetadata={
            JSON.parse(quote.metadata) as Array<{
              key: string;
              value: string;
            }>
          }
          enableActions={false}
          saveEntity={undefined}
          resource={QUOTE}
        />
      );
      break;
    default:
      content = null;
      break;
  }

  return (
    <PageHeader title={`Quote ID: ${quoteId}`}>
      <Layout
        primaryContent={
          <DetailsTable
            graphqlQuery={useQuoteDetailsTableQuery}
            id={quoteId}
            resource={QUOTE}
          />
        }
        secondaryContent={
          <div>
            <SectionNavigator
              sections={sections}
              currentSection={currentSection}
              onClick={(section: string) => setCurrentSection(section)}
            />
            {content}
          </div>
        }
        ratio="1/3"
      />
    </PageHeader>
  );
}

export default sectionWithNavigator(QuoteView, "metadata");
