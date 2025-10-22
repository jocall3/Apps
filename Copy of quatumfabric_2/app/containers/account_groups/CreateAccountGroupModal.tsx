import React from "react";
import { Field, Form, Formik } from "formik";
import * as Yup from "yup";
import { useCreateAccountGroupMutation } from "../../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../../common/utilities/useErrorBanner";
import {
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "../../../common/formik";
import {
  Button,
  FieldGroup,
  Heading,
  Label,
  LoadingLine,
  Modal,
  ModalContainer,
  ModalContent,
  ModalHeader,
  ModalHeading,
  ModalTitle,
} from "../../../common/ui-components";
import { ISO_CODES } from "../../constants";

export interface CreateBlockAllowEntityModalProps {
  isOpen: boolean;
  setCloseModal: (closeModal: boolean) => void;
  currencies: { value: string; label: string }[];
}

const validate = Yup.object({
  name: Yup.string().required("Name is required"),
});

export default function CreateAccountGroupModal({
  isOpen,
  setCloseModal,
  currencies,
}: CreateBlockAllowEntityModalProps) {
  const flashError = useErrorBanner();
  const [createAccountGroup] = useCreateAccountGroupMutation();

  const onSubmit = (name: string, currency: string, description: string) => {
    createAccountGroup({
      variables: {
        input: {
          input: {
            name,
            currency,
            description,
          },
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.createAccountGroup?.errors) {
          flashError(response?.createAccountGroup.errors);
        } else {
          // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
          window.location.href = `/settings/account_groups/${response?.createAccountGroup?.accountGroup?.id}/edit`;
        }
      })
      .catch(() => {
        flashError("An error occurred");
      });
  };

  const firstCurrency = currencies.length > 0 ? currencies[0].value : "USD";

  return (
    <Modal
      title="Create a new Account Group"
      isOpen={isOpen}
      onRequestClose={() => setCloseModal(false)}
      className="max-w-[586px] rounded-sm"
    >
      <ModalContainer>
        <ModalHeader>
          <ModalHeading>
            <ModalTitle>
              <Heading level="h3" size="l">
                Create a new Account Group
              </Heading>
            </ModalTitle>
          </ModalHeading>
        </ModalHeader>

        <ModalContent>
          {!currencies ? (
            <LoadingLine />
          ) : (
            <Formik
              initialValues={{
                name: "",
                currency: firstCurrency,
                description: "",
              }}
              onSubmit={({ name, currency, description }, actions) => {
                onSubmit(name, currency, description);
                actions.resetForm();
                actions.setSubmitting(false);
                setCloseModal(false);
              }}
              validationSchema={validate}
            >
              {({ isSubmitting }) => (
                <Form>
                  <div className="grid grid-cols-2 gap-4">
                    <FieldGroup>
                      <Label id="name">Name</Label>
                      <Field
                        id="name"
                        name="name"
                        component={FormikInputField}
                        placeholder={`${firstCurrency} Operations`}
                      />
                      <FormikErrorMessage name="name" />
                    </FieldGroup>
                    <FieldGroup>
                      <Label id="entityValue">Description</Label>
                      <Field
                        id="description"
                        name="description"
                        component={FormikInputField}
                        placeholder={`${firstCurrency} Operations accounts`}
                      />
                      <FormikErrorMessage name="description" />
                    </FieldGroup>
                  </div>
                  <FieldGroup>
                    <Label id="currency">Currency</Label>
                    <Field
                      required
                      id="currency"
                      name="currency"
                      component={FormikSelectField}
                      placeholder={firstCurrency}
                      options={
                        currencies.length === 0
                          ? ISO_CODES.map((c) => ({ value: c, label: c }))
                          : currencies
                      }
                    />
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
          )}
        </ModalContent>
      </ModalContainer>
    </Modal>
  );
}
