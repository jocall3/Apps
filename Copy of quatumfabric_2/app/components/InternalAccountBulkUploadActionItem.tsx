import React from "react";
import { CellValueUnion } from "@flatfile/api/api";
import {
  useBulkCreateInternalAccountsMutation,
  useBulkValidateInternalAccountsMutation,
} from "~/generated/dashboard/graphqlSchema";
import FlatfileBulkUploadButton, {
  BulkResourceType,
} from "~/app/components/FlatfileBulkUploadButton";
import {
  internalAccountBlueprint,
  internalAccountBlueprintFields,
} from "./bulk_imports/blueprints/internalAccountBlueprint";

export const INTERNAL_ACCOUNT_CSV_HEADERS = internalAccountBlueprintFields.map(
  (field) => field.key,
);

interface InternalAccountBulkUploadActionItemProps {
  connectionId: string;
}

function InternalAccountBulkUploadActionItem({
  connectionId,
}: InternalAccountBulkUploadActionItemProps) {
  const [bulkValidateInternalAccounts] =
    useBulkValidateInternalAccountsMutation();
  const [bulkCreateInternalAccounts] = useBulkCreateInternalAccountsMutation();

  const validate = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => {
    const response = await bulkValidateInternalAccounts({
      variables: {
        input: {
          connectionId,
          internalAccounts: resultsData,
        },
      },
    });
    return response.data?.bulkValidateInternalAccounts?.recordErrors;
  };

  const submit = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    flatfileSheetId: string,
    flatfileSpaceId: string,
  ) => {
    const { data } = await bulkCreateInternalAccounts({
      variables: {
        input: {
          connectionId,
          flatfileSheetId,
          flatfileSpaceId,
          internalAccounts: resultsData,
        },
      },
    });

    const { id } = data?.bulkCreateInternalAccounts?.connectionBulkImport ?? {};
    if (id) {
      return {
        success: true,
        path: `/operations/connection_bulk_imports/${id}`,
      };
    }
    return { success: false, path: "/" };
  };

  return (
    <div>
      <FlatfileBulkUploadButton
        resource={BulkResourceType.InternalAccounts}
        blueprint={internalAccountBlueprint}
        expectedFields={internalAccountBlueprintFields}
        onValidate={validate}
        onSubmit={submit}
        launchFromActionsList
      />
    </div>
  );
}

export default InternalAccountBulkUploadActionItem;
