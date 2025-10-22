import React from "react";
import { CellValueUnion } from "@flatfile/api/api";
import {
  useBulkCreateInvoicesMutation,
  useBulkValidateInvoiceImportMutation,
} from "~/generated/dashboard/graphqlSchema";
import { BulkResourceType } from "./FlatfileBulkUploadButton";
import BulkImportHeader from "./BulkImportHeader";
import { PageHeader } from "../../common/ui-components/PageHeader/PageHeader";
import {
  invoiceBlueprint,
  invoiceBlueprintFields,
} from "./bulk_imports/blueprints/invoiceBlueprint";

function InvoiceBulkImport(): JSX.Element {
  const [bulkCreateInvoices] = useBulkCreateInvoicesMutation();
  const [bulkValidateInvoiceImport] = useBulkValidateInvoiceImportMutation();

  const submit = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    flatfileSheetId: string,
    flatfileSpaceId: string,
  ) => {
    const { data } = await bulkCreateInvoices({
      variables: {
        input: {
          invoices: resultsData,
          flatfileSheetId,
          flatfileSpaceId,
        },
      },
    });
    const { bulkImportId } = data?.bulkCreateInvoices ?? {};
    if (bulkImportId) {
      return { success: true, bulkImportId };
    }
    return { success: false, bulkImportId: "" };
  };

  const validate = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => {
    const response = await bulkValidateInvoiceImport({
      variables: {
        input: {
          invoiceLineItemRows: resultsData,
        },
      },
    });
    return response.data?.bulkValidateInvoiceImport?.recordErrors;
  };
  return (
    <PageHeader
      crumbs={[
        {
          name: "Invoices",
          path: "/invoicing/invoices",
        },
      ]}
      title="Bulk Imports"
    >
      <BulkImportHeader
        bulkImportType="Invoice"
        validate={validate}
        submit={submit}
        expectedFields={invoiceBlueprintFields}
        blueprint={invoiceBlueprint}
        resource={BulkResourceType.Invoices}
      />
    </PageHeader>
  );
}

export default InvoiceBulkImport;
