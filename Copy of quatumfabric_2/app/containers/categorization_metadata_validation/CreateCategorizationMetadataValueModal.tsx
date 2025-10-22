import React from "react";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { FormikErrorMessage, FormikInputField } from "../../../common/formik";
import {
  Button,
  FieldGroup,
  Heading,
  Label,
  Modal,
  ModalContainer,
  ModalContent,
  ModalHeader,
  ModalHeading,
  ModalTitle,
} from "../../../common/ui-components";

export interface CreateCategorizationMetadataValueModalProps {
  isOpen: boolean;
  setCloseModal: (closeModal: boolean) => void;
  values: { id: string; name: string }[];
  setValues: (values: { id: string; name: string }[]) => void;
}

const validate = Yup.object({
  name: Yup.string().required("Name is required"),
});

function CreateCategorizationMetadataValueModal({
  isOpen,
  setCloseModal,
  values,
  setValues,
}: CreateCategorizationMetadataValueModalProps) {
  return (
    <Modal
      title="Add Metadata Validation Value"
      isOpen={isOpen}
      onRequestClose={() => setCloseModal(false)}
      className="max-w-[586px] rounded-sm"
    >
      <ModalContainer>
        <ModalHeader>
          <ModalHeading>
            <ModalTitle>
              <Heading level="h3" size="l">
                Add Metadata Validation Value
              </Heading>
            </ModalTitle>
          </ModalHeading>
        </ModalHeader>

        <ModalContent>
          <Formik
            initialValues={{
              name: "",
            }}
            onSubmit={({ name }, actions) => {
              setValues([...values, { name, id: "" }]);
              actions.resetForm();
              actions.setSubmitting(false);
              setCloseModal(false);
            }}
            validationSchema={validate}
          >
            {({ isSubmitting }) => (
              <Form>
                <div className="grid grid-cols-1 gap-4">
                  <FieldGroup>
                    <Label id="name">Name</Label>
                    <Field
                      id="name"
                      name="name"
                      component={FormikInputField}
                      placeholder="Key Name"
                    />
                    <FormikErrorMessage name="name" />
                  </FieldGroup>
                </div>
                <Button
                  buttonType="primary"
                  isSubmit
                  disabled={isSubmitting}
                  className="mt-4"
                >
                  Add
                </Button>
              </Form>
            )}
          </Formik>
        </ModalContent>
      </ModalContainer>
    </Modal>
  );
}

export default CreateCategorizationMetadataValueModal;
