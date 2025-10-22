import React from "react";
import { CellValueUnion } from "@flatfile/api/api";
import useLiveConfiguration from "~/common/utilities/useLiveConfiguration";
import {
  useBulkCreateExpectedPaymentsMutation,
  useBulkValidateExpectedPaymentsMutation,
} from "../../generated/dashboard/graphqlSchema";
import { BulkResourceType } from "./FlatfileBulkUploadButton";
import BulkImportHeader from "./BulkImportHeader";
import InternalAccountIdsList from "./InternalAccountIdsList";
import { PageHeader } from "../../common/ui-components/PageHeader/PageHeader";
import { getExpectedPaymentBlueprint } from "./bulk_imports/blueprints/expectedPaymentBlueprint";

function ExpectedPaymentBulkImport(): JSX.Element {
  const [bulkCreateExpectedPayments] = useBulkCreateExpectedPaymentsMutation();
  const [bulkValidateExpectedPayments] =
    useBulkValidateExpectedPaymentsMutation();
  const [useLegacyMatchFilters] = useLiveConfiguration({
    featureName: "reconciliation/legacy_match_filters",
  });

  const submit = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    flatfileSheetId: string,
    flatfileSpaceId: string,
  ) => {
    const { data } = await bulkCreateExpectedPayments({
      variables: {
        input: {
          expectedPayments: resultsData,
          flatfileSheetId,
          flatfileSpaceId,
        },
      },
    });
    const { bulkImportId } = data?.bulkCreateExpectedPayments ?? {};
    if (bulkImportId) {
      return { success: true, bulkImportId };
    }
    return { success: false, bulkImportId: "" };
  };

  const validate = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => {
    const response = await bulkValidateExpectedPayments({
      variables: {
        input: {
          expectedPayments: resultsData,
        },
      },
    });
    return response.data?.bulkValidateExpectedPayments?.recordErrors;
  };
  const expectedPaymentBlueprint = getExpectedPaymentBlueprint(
    typeof useLegacyMatchFilters === "boolean" ? useLegacyMatchFilters : false,
  );

  return (
    <PageHeader
      crumbs={[
        {
          name: "Expected Payments",
          path: "/expected_payments",
        },
      ]}
      title="Bulk Imports"
    >
      <BulkImportHeader
        bulkImportType="Expected Payment"
        validate={validate}
        submit={submit}
        expectedFields={expectedPaymentBlueprint.sheets?.[0].fields || []}
        blueprint={expectedPaymentBlueprint}
        resource={BulkResourceType.ExpectedPayments}
      />
      <InternalAccountIdsList />
    </PageHeader>
  );
}

export default ExpectedPaymentBulkImport;
