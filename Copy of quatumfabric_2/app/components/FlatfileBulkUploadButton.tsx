import React, { useState } from "react";
import { camelCase, startCase } from "lodash";
import { useSpace } from "@flatfile/react";
import {
  Property as FlatfileProperty,
  RecordsWithLinks,
  CreateWorkbookConfig,
  CellValueUnion,
} from "@flatfile/api/api";
import { FlatfileListener } from "@flatfile/listener";
import { RecordRejections } from "@flatfile/util-response-rejection";
import * as Sentry from "@sentry/browser";
import colors from "../../common/styles/colors";
import {
  BulkValidationError,
  ValidationError,
} from "../../generated/dashboard/graphqlSchema";
import { ActionItem, Button } from "../../common/ui-components";
import getFlatfileListener from "./bulk_imports/listener";
import Gon from "../../common/utilities/gon";

export enum BulkResourceType {
  ExpectedPayments = "expected_payments",
  PaymentOrders = "payment_orders",
  Counterparties = "counterparties",
  InternalAccounts = "internal_accounts",
  AccountCapabilities = "account_capabilities",
  AccountACHSettings = "account_ach_settings",
  Invoices = "invoices",
}
const UNEXPECTED_ERROR =
  "Sorry, an unexpected error occurred. Please contact us at support@moderntreasury.com if this error persists.";

const resourceButtonName = (resourceType: BulkResourceType) => {
  let resourceName: string;

  switch (resourceType) {
    case BulkResourceType.AccountACHSettings:
      resourceName = "Account ACH Settings";
      break;
    default:
      resourceName = startCase(resourceType.replace("_", " "));
  }
  return `Import ${resourceName}`;
};

const ReusableFlatfileSpace = ({
  setShowSpace,
  spaceId,
  accessToken,
}: {
  setShowSpace: (showSpace: boolean) => void;
  spaceId: string;
  accessToken: string;
}) => {
  const {
    flatfile: { environmentId },
  }: { flatfile: { environmentId: string; publishableKey: string } } = Gon.gon;

  const space = useSpace({
    space: { id: spaceId, accessToken },
    environmentId,
    closeSpace: {
      operation: "submitActionFg",
      onClose: () => setShowSpace(false),
    },
  });
  return space;
};

const FlatfileSpace = ({
  setShowSpace,
  flatfileListener,
  blueprint,
}: {
  setShowSpace: (showSpace: boolean) => void;
  flatfileListener: FlatfileListener;
  blueprint:
    | Pick<CreateWorkbookConfig, "name" | "sheets" | "actions">
    | undefined;
}) => {
  const {
    flatfile: { environmentId, publishableKey },
  }: { flatfile: { environmentId: string; publishableKey: string } } = Gon.gon;

  const space = useSpace({
    name: "Bulk Import",
    publishableKey,
    environmentId,
    themeConfig: {
      root: {
        buttonBorderRadius: "4px",
        actionColor: colors.green["500"],
        dangerColor: colors.red["500"],
        primaryColor: colors.green["500"],
      },
    },
    workbook: blueprint,
    listener: flatfileListener,
    closeSpace: {
      operation: "submitActionFg",
      onClose: () => setShowSpace(false),
    },
  });
  return space;
};

export interface FlatfileBulkUploadButtonProps {
  onSubmit?: (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    flatfileSheetId: string,
    flatfileSpaceId: string,
  ) => Promise<Record<string, string | boolean>>;
  onValidate?: (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => Promise<Array<BulkValidationError> | undefined | null>;
  expectedFields: FlatfileProperty[];
  blueprint?:
    | Pick<CreateWorkbookConfig, "name" | "sheets" | "actions">
    | undefined;
  resource: BulkResourceType;
  spaceId?: string;
  accessToken?: string;
  launchFromActionsList?: boolean;
}

function FlatfileBulkUploadButton({
  onSubmit,
  onValidate,
  expectedFields,
  blueprint,
  spaceId,
  accessToken,
  resource,
  launchFromActionsList,
}: FlatfileBulkUploadButtonProps): JSX.Element {
  const fieldKeySet = new Set<string>(expectedFields.map((field) => field.key));

  // Returns an array of validation errors to set the entire file to be red.
  const unexpectedErrors = (numRows: number) =>
    Array(numRows)
      .fill(0)
      .map((_, index) => {
        const validationError: BulkValidationError = {
          errors: [],
          recordIndex: index,
        };
        const entireRecordError: Array<ValidationError> = [];
        expectedFields
          .map((field) => field.key)
          .forEach((key: string) => {
            entireRecordError.push({
              fieldName: key,
              messages: [UNEXPECTED_ERROR],
            });
          });
        validationError.errors = entireRecordError;
        return validationError;
      });

  const queryValidation = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
  ) => {
    if (onValidate !== undefined) {
      try {
        return await onValidate(resultsData);
      } catch (error) {
        Sentry.captureException(error);
        return unexpectedErrors(resultsData.length);
      }
    } else {
      return unexpectedErrors(1);
    }
  };

  /**
   * Queries for validations against the parsed file results. If there are any errors,
   * it formats our BulkValidationErrors into an Array of ResponseRejectionRecords
   * for each record that has an error.
   *
   * @param resultsData
   * @param sheetRecords
   * @returns list of records with validation errors
   */
  const validate = async (
    resultsData: Array<Record<string, CellValueUnion | null>>,
    sheetRecords: RecordsWithLinks,
  ): Promise<RecordRejections[]> => {
    const validations = await queryValidation(resultsData);

    if (validations) {
      const expectedFieldKeys = expectedFields.map((field) => field.key);
      const inputtedFieldKeys = Object.keys(resultsData[0]);
      const flatfileRejectedRecords: RecordRejections[] = [];

      // validations = MT mutation validation results
      validations.forEach((val) => {
        // get the record ID from the sheet data to associate with the mutation validation results
        // brittle since it finds it by using array index
        const recordId = sheetRecords[val.recordIndex]?.id;
        // Transforms BulkValidationError into Flatfile's ResponseRejection interface.
        // https://flatfile.com/docs/plugins/utils/response-rejection#responserejection-interface
        const flatfileRecordFieldErrors: {
          field: string;
          message: string;
        }[] = [];
        val.errors.forEach((error) => {
          // Field names are snake_cased from backend.
          const fieldName = camelCase(error.fieldName);
          if (
            expectedFieldKeys.includes(fieldName) &&
            inputtedFieldKeys.includes(fieldName)
          ) {
            flatfileRecordFieldErrors.push({
              field: fieldName,
              message: error.messages.join(", "),
            });
          } else {
            // Highlight all cells in row if field name not found
            expectedFieldKeys.forEach((fieldKey) => {
              if (
                !flatfileRecordFieldErrors.some(
                  (fieldError) => fieldError.field === fieldKey,
                )
              ) {
                flatfileRecordFieldErrors.push({
                  field: fieldKey,
                  message: error.messages.join(", "),
                });
              }
            });
          }
        });
        if (flatfileRecordFieldErrors.length > 0) {
          flatfileRejectedRecords.push({
            id: recordId,
            values: flatfileRecordFieldErrors,
          });
        }
      });
      return flatfileRejectedRecords;
    }
    return [];
  };

  const [showSpace, setShowSpace] = useState<boolean>(false);
  const uploadButtonName = resourceButtonName(resource);
  const onClick = () => setShowSpace(!showSpace);

  return (
    <div>
      {launchFromActionsList ? (
        <ActionItem onClick={onClick}>{uploadButtonName} </ActionItem>
      ) : (
        <Button buttonType="primary" onClick={onClick}>
          {uploadButtonName}
        </Button>
      )}
      {showSpace &&
        (spaceId ? (
          <ReusableFlatfileSpace
            setShowSpace={setShowSpace}
            spaceId={spaceId}
            accessToken={accessToken || ""}
          />
        ) : (
          onSubmit !== undefined && (
            <FlatfileSpace
              setShowSpace={setShowSpace}
              flatfileListener={getFlatfileListener(
                resource,
                fieldKeySet,
                validate,
                onSubmit,
              )}
              blueprint={blueprint}
            />
          )
        ))}
    </div>
  );
}

export default FlatfileBulkUploadButton;
