import React, { useCallback, useState } from "react";
import { ClipLoader } from "react-spinners";
import isEmpty from "lodash/isEmpty";
import { Field, FieldProps, Form, Formik, FormikHelpers } from "formik";
import { sanitizeMetadata } from "../actions";
import { Button, KeyValueTable, Stack } from "../../common/ui-components";
import MetadataInput from "./MetadataInput";
import { ResourcesEnum } from "../../generated/dashboard/types/resources";

type MetadataViewProps<T> = {
  initialMetadata: { key: string; value: string }[];
  saveEntity?: (metadata: Record<string, string>) => Promise<T>;
  enableActions: boolean;
  resource: ResourcesEnum;
};

function MetadataView<T>({
  initialMetadata,
  enableActions,
  saveEntity,
  resource,
}: MetadataViewProps<T>) {
  const [isAdding, setIsAdding] = useState(false);
  const onSubmit = useCallback(
    (
      metadata: Record<string, string>,
      actions: FormikHelpers<{
        metadata: Record<string, string>;
      }>,
    ) => {
      if (saveEntity) {
        saveEntity(metadata).then(
          () => {
            setIsAdding(false);
            actions.setSubmitting(false);
          },
          () => {},
        );
      }
    },
    [saveEntity],
  );
  const onClick = useCallback(() => setIsAdding(true), []);

  return (
    <Stack className="metadata-view justify-items-start gap-4">
      {!isAdding && isEmpty(initialMetadata) && !enableActions && "No Metadata"}
      {!isAdding && !isEmpty(initialMetadata) && (
        <div className="w-full rounded-md border border-alpha-black-100 bg-white p-6">
          <KeyValueTable
            data={initialMetadata}
            copyableData={initialMetadata.map(
              // we are combining the key/value because KeyValueTable does that when no dataMapping is passed
              (metadataKv) => metadataKv.key + metadataKv.value,
            )}
          />
        </div>
      )}
      {!isAdding && enableActions && (
        <Button id="update-metadata-btn" onClick={onClick}>
          Add or Update Metadata
        </Button>
      )}
      {isAdding && enableActions && (
        <Formik
          initialValues={{ metadata: {} }}
          onSubmit={(
            values: { metadata: Record<string, string> },
            actions: FormikHelpers<{ metadata: Record<string, string> }>,
          ) => onSubmit(values.metadata, actions)}
        >
          {({ isSubmitting }) => (
            <Form>
              <Field name="metadata">
                {({
                  form,
                }: FieldProps<{ metadata: Record<string, string> }>) => (
                  <MetadataInput
                    onChange={(value) => {
                      void form.setFieldValue("metadata", value);
                    }}
                    initialValues={sanitizeMetadata(initialMetadata)}
                    resource={resource}
                    completedValuesAndKeys={false}
                    noInitialEmptyEntry={
                      Object.keys(sanitizeMetadata(initialMetadata)).length > 0
                    }
                  />
                )}
              </Field>
              <Button
                id="save-metadata-btn"
                buttonType="primary"
                isSubmit
                disabled={isSubmitting}
                className="mt-2"
              >
                Save
              </Button>
              <ClipLoader loading={isSubmitting} />
            </Form>
          )}
        </Formik>
      )}
    </Stack>
  );
}

export default MetadataView;
