import React, { useRef } from "react";
import {
  Field,
  Form,
  Formik,
  FormikErrors,
  FormikHelpers,
  FormikProps,
  FieldArray,
} from "formik";
import * as yup from "yup";
import { Button, Heading, Icon, Label } from "../../common/ui-components";
import { required } from "../../common/ui-components/validations";
import { useUpsertPublishableKeyMutation } from "../../generated/dashboard/graphqlSchema";
import { FormikErrorMessage, FormikInputField } from "../../common/formik";
import useErrorBanner from "../../common/utilities/useErrorBanner";

interface FormValues {
  id?: string;
  name?: string;
  domainAllowlist?: string[];
}

interface PublishableKeyFormProps {
  publishableKeyId?: string;
  isEditing?: boolean;
  publishableKeyData?: FormValues;
}

const validate = yup.object().shape({
  name: yup.string().required("Name is required"),
});

function PublishableKeyForm({
  publishableKeyId,
  isEditing,
  publishableKeyData,
}: PublishableKeyFormProps) {
  const formikRef = useRef<FormikProps<FormValues>>(null);
  const [upsertPublishableKey] = useUpsertPublishableKeyMutation();
  const flashError = useErrorBanner();

  let initialValues: FormValues;
  if (isEditing && publishableKeyId) {
    initialValues = {
      name: publishableKeyData?.name,
      domainAllowlist: publishableKeyData?.domainAllowlist,
    };
  } else {
    initialValues = {
      name: "",
      domainAllowlist: [],
    };
  }

  function submitPublishableKey(
    formValues: FormValues,
    setErrors: (errors: FormikErrors<FormValues>) => void,
    setSubmitting: (isSubmitting: boolean) => void,
  ) {
    setSubmitting(true);

    const formData: FormValues = {
      name: formValues.name,
      domainAllowlist: formValues.domainAllowlist,
      ...(isEditing && { id: publishableKeyId }),
    };

    upsertPublishableKey({
      variables: { input: formData },
    })
      .then(({ data }) => {
        if (data?.upsertPublishableKey?.errors?.length) {
          flashError(data.upsertPublishableKey.errors.join(", "));
          window.scrollTo(0, 0);
          setSubmitting(false);
        } else if (data?.upsertPublishableKey?.publishableKey?.id) {
          window.location.href = `/developers/publishable_keys/${data.upsertPublishableKey.publishableKey.id}`;
        }
      })
      .catch((error: Error) => {
        flashError(error.message);
      });
  }

  return (
    <div className="flex flex-col">
      <div className="mt-8 flex flex-col">
        <Formik
          initialValues={initialValues}
          onSubmit={(
            values,
            { setErrors, setSubmitting }: FormikHelpers<FormValues>,
          ) => {
            submitPublishableKey(values, setErrors, setSubmitting);
          }}
          innerRef={formikRef}
          validationSchema={validate}
        >
          {({ values, isSubmitting }) => (
            <div>
              <Form>
                <div className="flex flex-col">
                  <div className="pb-4">
                    <Label id="name">Name</Label>
                    <Field
                      id="name"
                      name="name"
                      placeholder="Publishable Key"
                      component={FormikInputField}
                      validate={required}
                    />
                    <FormikErrorMessage name="name" />
                  </div>
                  <div className="bg-background-light p-4">
                    <Heading level="h4" size="l" className="pb-4">
                      Allowed Domains
                    </Heading>
                    <FieldArray name="domainAllowlist">
                      {({ remove, push }) => (
                        <div className="grid gap-4">
                          {!!values?.domainAllowlist?.length &&
                            values?.domainAllowlist?.map((domain, index) => (
                              <div
                                className="grid grid-cols-2 gap-6"
                                key="index"
                              >
                                <div>
                                  <Field
                                    name={`domainAllowlist.${index}`}
                                    placeholder="https://www.example.domain"
                                    type="text"
                                    className="max-w-md"
                                    component={FormikInputField}
                                  />
                                </div>
                                <div>
                                  <Button
                                    buttonType="destructive"
                                    onClick={() => remove(index)}
                                  >
                                    <Icon
                                      color="currentColor"
                                      className="text-white"
                                      iconName="remove_circle"
                                    />
                                    <span>Remove Domain</span>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          <div />
                          <div className="flex flex-row space-x-4">
                            <Button
                              buttonType="secondary"
                              onClick={() => push("")}
                            >
                              <Icon iconName="add" />
                              Add Allowed Domain
                            </Button>
                          </div>
                        </div>
                      )}
                    </FieldArray>
                  </div>
                  <div className="flex flex-row space-x-4 pt-5">
                    <Button
                      buttonType="primary"
                      disabled={isSubmitting}
                      isSubmit
                    >
                      {isEditing ? "Update" : "Create"}
                    </Button>
                  </div>
                </div>
              </Form>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default PublishableKeyForm;
