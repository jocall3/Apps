import React, { useCallback } from "react";
import {
  FieldArray,
  Form,
  Formik,
  connect,
  Field,
  FormikProps,
  FormikHelpers,
} from "formik";
import { ConfirmModal, Dropzone, Icon } from "../../../../common/ui-components";
import {
  FormValues,
  DocumentValue,
  DocumentFile,
} from "../../../constants/payment_order_form";
import { useDocumentExtensionsQuery } from "../../../../generated/dashboard/graphqlSchema";

interface UploadAreaProps {
  children: React.ReactNode;
  newDocuments: DocumentValue[];
  setFieldValue: FormikHelpers<{
    newDocuments: DocumentValue[];
  }>["setFieldValue"];
  validExtensions?: string[] | undefined;
}

function UploadArea({
  children,
  newDocuments,
  setFieldValue,
  validExtensions,
}: UploadAreaProps) {
  const onDrop = useCallback(
    (acceptedFiles: DocumentFile[]) => {
      const files: DocumentValue[] = acceptedFiles.map((file) => ({
        file,
      }));
      void setFieldValue("newDocuments", [...newDocuments, ...files]);
    },
    [newDocuments, setFieldValue],
  );
  return (
    <>
      {children}
      <Dropzone name="documents-dropzone" onDrop={onDrop}>
        {validExtensions?.length && (
          <div className="mx-auto mt-4 max-w-sm text-center text-xs text-gray-500">
            Supported files are{" "}
            {validExtensions.map((e, i) => (i ? `, .${e}` : `.${e}`))}
          </div>
        )}
      </Dropzone>
    </>
  );
}

interface DocumentUploadModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
}

function DocumentUploadModal({
  isOpen,
  handleModalClose,
  formik: { values: POFormValues, setFieldValue: setPOFormFieldValue },
}: DocumentUploadModalProps & { formik: FormikProps<FormValues> }) {
  const { documents = [] } = POFormValues;
  const { data, loading } = useDocumentExtensionsQuery();
  const validExtensions = data?.documentExtensions?.validExtensions;

  return (
    <Formik
      initialValues={{ newDocuments: [] }}
      onSubmit={(values, actions) => {
        const { newDocuments } = values as { newDocuments: DocumentValue[] };
        void setPOFormFieldValue("documents", [...documents, ...newDocuments]);
        actions.resetForm({ values: { newDocuments: [] } });
        handleModalClose();
      }}
    >
      {({ values, setFieldValue, handleSubmit }) => {
        const { newDocuments } = values as { newDocuments: DocumentValue[] };
        return (
          <ConfirmModal
            title="Upload Documents"
            isOpen={isOpen}
            confirmText="Save Documents"
            confirmType="confirm"
            onConfirm={handleSubmit}
            setIsOpen={handleModalClose}
            confirmDisabled={newDocuments.length === 0 || loading}
            bodyClassName="w-full overflow-y-scroll max-h-96"
          >
            <UploadArea
              newDocuments={newDocuments}
              setFieldValue={setFieldValue}
              validExtensions={validExtensions}
            >
              <Form>
                <FieldArray
                  name="newDocuments"
                  render={({ remove }) => (
                    <>
                      {newDocuments.map((d, index) => (
                        <div
                          key={`newDocuments[${index}]`}
                          className="group mb-4 flex w-full cursor-default flex-col gap-2"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          onKeyPress={(e) => {
                            e.stopPropagation();
                          }}
                          role="button"
                          tabIndex={-1}
                        >
                          <div className="flex w-full flex-row items-center justify-between">
                            {/* eslint-disable-next-line tailwindcss/no-unnecessary-arbitrary-value */}
                            <span className="w-[50%] overflow-hidden overflow-ellipsis whitespace-nowrap text-xs font-medium">
                              {d.file.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => remove(index)}
                              className="flex h-6 w-6 flex-none items-center justify-center hover:bg-gray-100"
                            >
                              <div
                                id={`newDocuments[${index}].remove`}
                                className="hidden h-6 w-6 items-center justify-center group-hover:flex"
                              >
                                <Icon
                                  iconName="add_to_trash"
                                  color="currentColor"
                                  className="text-gray-500"
                                  size="s"
                                />
                              </div>
                            </button>
                          </div>
                          <div className="flex w-full flex-row justify-between text-xs font-normal">
                            <span>Category</span>
                            <span className="text-gray-500">Optional</span>
                          </div>
                          <div className="w-full">
                            <Field
                              id={`newDocuments[${index}].documentType`}
                              name={`newDocuments[${index}].documentType`}
                              placeholder="ex. verification documents"
                              className="w-full rounded-sm border border-border-default px-2 py-1 text-xs placeholder-gray-500 shadow-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100"
                            />
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                />
              </Form>
            </UploadArea>
          </ConfirmModal>
        );
      }}
    </Formik>
  );
}

export default connect<DocumentUploadModalProps, FormValues>(
  DocumentUploadModal,
);
