import React from "react";
import { useHistory } from "react-router";
import ListView from "~/app/components/ListView";
import { ALL_ACCOUNTS_ID } from "~/app/constants";
import { mapQuoteQueryToVariables } from "~/common/search_components/quoteSearchComponents";
import { Button, PageHeader } from "~/common/ui-components";
import { getDrawerContent } from "~/common/utilities/getDrawerContent";
import { QuotesHomeDocument } from "~/generated/dashboard/graphqlSchema";
import { QUOTE } from "~/generated/dashboard/types/resources";

function TransactionCategorizationRulesHome() {
  const history = useHistory();

  return (
    <PageHeader
      hideBreadCrumbs
      title="Quotes"
      right={
        <Button buttonType="primary" onClick={() => history.push("quotes/new")}>
          Create Quote
        </Button>
      }
    >
      <ListView
        enableNewFilters
        renderDrawerContent={getDrawerContent}
        graphqlDocument={QuotesHomeDocument}
        mapQueryToVariables={mapQuoteQueryToVariables}
        resource={QUOTE}
        customizableColumns={false}
        enableExportData={false}
        overrideFilterValue={{
          internalAccountIds: {
            default: true,
            value: [ALL_ACCOUNTS_ID],
          },
        }}
      />
    </PageHeader>
  );
}

export default TransactionCategorizationRulesHome;
