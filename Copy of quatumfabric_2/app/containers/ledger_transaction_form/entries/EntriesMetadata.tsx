import React from "react";
import { Field, FieldProps, FormikProps } from "formik";
import MetadataInput from "../../../components/MetadataInput";
import { FormValues } from "../../../constants/ledger_transaction_form";
import { LEDGER } from "../../../../generated/dashboard/types/resources";

export default function EntriesMetadata({
  disabled,
  initialMetadata,
  index,
}: {
  disabled: boolean;
  initialMetadata: string;
  index: number;
}) {
  const isInitialEmpty =
    initialMetadata !== null &&
    initialMetadata !== undefined &&
    initialMetadata !== "{}";
  const metadataRecordFormat = JSON.parse(initialMetadata ?? "{}") as Record<
    string,
    string
  >;
  return (
    <Field>
      {({ form }: FieldProps<FormValues> & FormikProps<FormValues>) => (
        <div className="form-group">
          <div id={`ledgerEntries[${index}].metadata`} className="flex">
            <MetadataInput
              initialValues={
                isInitialEmpty
                  ? metadataRecordFormat
                  : ({} as Record<string, string>)
              }
              resource={LEDGER}
              hideLabel
              onChange={(value) => {
                void form.setFieldValue(
                  `ledgerEntries[${index}].metadata`,
                  JSON.stringify(value),
                );
              }}
              completedValuesAndKeys={false}
              disabled={disabled}
              noInitialEmptyEntry
              inlineAddButton
            />
          </div>
        </div>
      )}
    </Field>
  );
}
