import React from "react";
import { FieldArray, Form, Formik, connect, Field, FormikProps } from "formik";
import { ConfirmModal, Icon } from "../../../../common/ui-components";
import { FormValues } from "../../../constants/payment_order_form";

interface DocumentEditModalProps {
  isOpen: boolean;
  handleModalClose: () => void;
}

function DocumentEditModal({
  isOpen,
  handleModalClose,
  formik: { values: POFormValues, setFieldValue: setPOFormFieldValue },
}: DocumentEditModalProps & { formik: FormikProps<FormValues> }) {
  const { documents = [] } = POFormValues;

  return (
    <Formik
      initialValues={{ editDocuments: [...documents] }}
      onSubmit={(values) => {
        const { editDocuments } = values;
        void setPOFormFieldValue("documents", [...editDocuments]);
        handleModalClose();
      }}
    >
      {({ values, handleSubmit, resetForm }) => {
        const { editDocuments } = values;
        return (
          <ConfirmModal
            title="Edit Documents"
            isOpen={isOpen}
            onAfterOpen={() =>
              resetForm({ values: { editDocuments: [...documents] } })
            }
            confirmText="Save Documents"
            onConfirm={handleSubmit}
            setIsOpen={handleModalClose}
            bodyClassName="w-full overflow-y-scroll max-h-96 min-h-[188px]"
          >
            <Form>
              <FieldArray
                name="editDocuments"
                render={({ remove }) => (
                  <>
                    {editDocuments.length === 0 && (
                      <p className="text-xs text-text-muted">
                        No documents added
                      </p>
                    )}
                    {editDocuments.map((d, index) => (
                      <div
                        key={`editDocuments[${index}]`}
                        className="group mb-4 flex w-full flex-col gap-2"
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
                              id={`editDocuments[${index}].remove`}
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
                            id={`editDocuments[${index}].documentType`}
                            name={`editDocuments[${index}].documentType`}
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
          </ConfirmModal>
        );
      }}
    </Formik>
  );
}

export default connect<DocumentEditModalProps, FormValues>(DocumentEditModal);
