import { Field, Form, useFormikContext } from "formik";
import Papa from "papaparse";
import React, { useState } from "react";
import { FormikErrorMessage, FormikSelectGroupField } from "~/common/formik";
import {
  Clickable,
  Dropzone,
  FieldGroup,
  Icon,
  Label,
} from "~/common/ui-components";
import { MappingResourceEnum } from "~/generated/dashboard/graphqlSchema";
import AccountSelect from "../AccountSelect";

export type UploadDataFormValues = {
  account: string | undefined;
  dataType: MappingResourceEnum | undefined;
  csvFile: File | undefined;
  csvHeaders: string[] | undefined | null;
  csvData: Array<Record<string, string>> | undefined | null;
};
const MAX_CSV_SIZE_BYTES = 5_000_000;
const MAX_ROWS = 1000;

const FILE_SIZE_ERROR = `Your file is too large. Please upload a CSV file with a maximum size of ${
  MAX_CSV_SIZE_BYTES / 1_000_000
} MB.`;
const EMPTY_HEADER_ERROR = `Your CSV file is invalid, some headers are empty.`;
const MAX_ROWS_ERROR = `Your CSV file is too large. Please upload a csv with ${MAX_ROWS} rows or less.`;

function MapColumnsForm({
  values,
  setColumnMappings,
  setAiMappings,
}: {
  values: UploadDataFormValues;
  setColumnMappings: (columnMapping: undefined) => void;
  setAiMappings: (aiMappings: Record<string, string>) => void;
}) {
  const { setFieldValue, validateForm } = useFormikContext();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const setCsvValues = (csvFile: File | undefined) => {
    if (csvFile !== undefined) {
      void setFieldValue("csvFile", csvFile);
      Papa.parse(csvFile, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const headers = result.meta.fields;
          const data = (result.data as Array<Record<string, string>>).map(
            (obj, index) => ({
              ...obj,
              id: String(index),
            }),
          );
          if (!headers || headers.some((header) => !header)) {
            setUploadError(EMPTY_HEADER_ERROR);
            return;
          }
          if (data.length > MAX_ROWS) {
            setUploadError(MAX_ROWS_ERROR);
            return;
          }
          void setFieldValue("csvHeaders", headers);
          void setFieldValue("csvData", data);
        },
        error: () => {},
      });
    }
  };
  const validateAndSet = ([file]: [File], [rejected]: [File]) => {
    if (rejected) {
      setUploadError(FILE_SIZE_ERROR);
    } else {
      setUploadError(null);
      void setCsvValues(file);
    }
  };
  const FIELD_MODE_OPTIONS = [
    {
      id: "expected-payments",
      text: "Expected Payments",
      value: MappingResourceEnum.ExpectedPayment,
    },
    {
      id: "transactions",
      text: "Transactions",
      value: MappingResourceEnum.Transaction,
    },
  ];
  return (
    <div>
      <Form className="flex flex-col gap-8">
        <FieldGroup>
          <Label id="account">Account</Label>
          <Field
            component={AccountSelect}
            classes="w-full"
            removeAllAccountsOption
            name="account"
            accountId={values.account}
            onAccountSelect={(value) => {
              void setFieldValue("account", value);
            }}
          />
          <FormikErrorMessage name="account" />
        </FieldGroup>
        <FieldGroup>
          <Label id="dataType">Object Type</Label>
          <Field
            name="dataType"
            type="select"
            selectOptions={FIELD_MODE_OPTIONS}
            component={FormikSelectGroupField}
            onChange={(value) => {
              void setFieldValue("dataType", value);
            }}
            helpText={
              values.dataType === MappingResourceEnum.ExpectedPayment ? (
                <>
                  Payments you expect to occur at a vendor such as a bank, or
                  payment processor.{" "}
                  <a
                    href="https://docs.moderntreasury.com/platform/reference/expected-payment-object"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Learn more{" "}
                    <Icon
                      iconName="external_link"
                      size="xs"
                      alignment="baseline"
                      color="currentColor"
                    />
                  </a>
                </>
              ) : (
                <>
                  Activity reported on statements from a vendor such as bank, or
                  payment processor.{" "}
                  <a href="https://docs.moderntreasury.com/platform/reference/transaction-object">
                    Learn more{" "}
                    <Icon
                      iconName="external_link"
                      size="xs"
                      alignment="baseline"
                      color="currentColor"
                    />
                  </a>
                </>
              )
            }
          />
          <FormikErrorMessage name="dataType" />
        </FieldGroup>
        <FieldGroup>
          <FieldGroup>
            <Label>File</Label>
            {values.csvFile && (
              <div className="flex justify-between rounded border border-gray-200 px-3 py-1">
                {values.csvFile.name}
                <Clickable
                  onClick={() => {
                    void setFieldValue("csvFile", undefined);
                    void setFieldValue("csvHeaders", null);
                    void setFieldValue("csvData", undefined);
                    setColumnMappings(undefined);
                    setAiMappings({});
                    setUploadError(null);
                    setTimeout(() => {
                      void validateForm();
                    });
                  }}
                >
                  <div>
                    <Icon
                      iconName="clear"
                      size="s"
                      alignment="baseline"
                      color="currentColor"
                      className="text-gray-500"
                    />
                  </div>
                </Clickable>
              </div>
            )}
            {uploadError && (
              <span className="font-medium text-red-500">{uploadError}</span>
            )}
            {!values.csvFile && (
              <Field
                component={Dropzone}
                maxSize={MAX_CSV_SIZE_BYTES}
                accept="application/csv, text/csv"
                name="csvAttachmentFile"
                onDrop={validateAndSet}
                handleChange={validateAndSet}
                icon={null}
                text={
                  <div className="-mb-4 flex flex-col items-center text-gray-500">
                    Drop file here
                  </div>
                }
              />
            )}
          </FieldGroup>
        </FieldGroup>
      </Form>
    </div>
  );
}

export default MapColumnsForm;
