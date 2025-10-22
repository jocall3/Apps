import React from "react";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import {
  BlockAllowEntityActionsEnum,
  BlockAllowEntityTypesEnum,
  useCreateBlockAllowEntityMutation,
} from "../../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../../common/utilities/useErrorBanner";
import {
  FormikDatePicker,
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "../../../common/formik";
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
import {
  BLOCK_LIST_ENTITY_OPTIONS,
  ALLOW_LIST_ENTITY_OPTIONS,
} from "../../../common/search_components/blockAllowEntitiesSearchComponents";

export interface CreateBlockAllowEntityModalProps {
  action: BlockAllowEntityActionsEnum;
  isOpen: boolean;
  setCloseModal: (closeModal: boolean) => void;
}

const validate = Yup.object({
  entityType: Yup.string().required("Type is required"),
  entityValue: Yup.string()
    .required("Value is required")
    .when("entityType", {
      is: "bank_account",
      then: Yup.string()
        .matches(
          /^\d{9}:\d{8,17}$/,
          "Bank Account must be in the format routing_number:account_number",
        )
        .required("Value is required"),
    }),
});

export default function CreateBlockAllowEntityModal({
  isOpen,
  setCloseModal,
  action,
}: CreateBlockAllowEntityModalProps) {
  const flashError = useErrorBanner();
  const [createBlockAllowEntity] = useCreateBlockAllowEntityMutation();

  const onSubmit = (
    entityType: BlockAllowEntityTypesEnum,
    entityValue: string,
    expiryDate: string,
  ) => {
    const date = new Date(expiryDate);
    createBlockAllowEntity({
      variables: {
        input: {
          input: {
            action,
            entityType,
            value: entityValue,
            expiry: date.toISOString(),
          },
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.createBlockAllowEntity?.errors) {
          flashError(response?.createBlockAllowEntity.errors);
        } else {
          window.location.href = "/compliance/block_allow_entities";
        }
      })
      .catch(() => {
        flashError("An error occurred");
      });
  };

  return (
    <Modal
      title={`Add to the ${action}list`}
      isOpen={isOpen}
      onRequestClose={() => setCloseModal(false)}
      className="max-w-[586px] rounded-sm"
    >
      <ModalContainer>
        <ModalHeader>
          <ModalHeading>
            <ModalTitle>
              <Heading level="h3" size="l">
                {`Add to the ${action}list`}
              </Heading>
            </ModalTitle>
          </ModalHeading>
        </ModalHeader>

        <ModalContent>
          <Formik
            initialValues={{
              entityType: BlockAllowEntityTypesEnum.Email,
              entityValue: "",
              expiryDate: "",
            }}
            onSubmit={({ entityType, entityValue, expiryDate }, actions) => {
              onSubmit(entityType, entityValue, expiryDate);
              actions.resetForm();
              actions.setSubmitting(false);
              setCloseModal(false);
            }}
            validationSchema={validate}
          >
            {({ values, isSubmitting }) => (
              <Form>
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup>
                    <Label id="entityType">Type</Label>
                    <Field
                      id="entityType"
                      name="entityType"
                      component={FormikSelectField}
                      options={
                        action === BlockAllowEntityActionsEnum.Block
                          ? BLOCK_LIST_ENTITY_OPTIONS
                          : ALLOW_LIST_ENTITY_OPTIONS
                      }
                    />
                    <FormikErrorMessage name="entityType" />
                  </FieldGroup>
                  <FieldGroup>
                    <Label id="entityValue">Value</Label>
                    <Field
                      id="entityValue"
                      name="entityValue"
                      component={FormikInputField}
                      placeholder={
                        values.entityType === "bank_account"
                          ? "routing_number:account_number"
                          : ""
                      }
                    />
                    <FormikErrorMessage name="entityValue" />
                  </FieldGroup>
                </div>
                <FieldGroup>
                  <Label id="expiryDate">Expiration Date</Label>
                  <Field
                    id="expiryDate"
                    name="expiryDate"
                    component={FormikDatePicker}
                  />
                  <FormikErrorMessage name="expiryDate" />
                </FieldGroup>
                <Button
                  buttonType="primary"
                  isSubmit
                  disabled={isSubmitting}
                  className="mt-4"
                >
                  Create
                </Button>
              </Form>
            )}
          </Formik>
        </ModalContent>
      </ModalContainer>
    </Modal>
  );
}
