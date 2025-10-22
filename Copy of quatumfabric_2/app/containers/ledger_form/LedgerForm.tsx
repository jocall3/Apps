import {
  ErrorMessage,
  Field,
  FieldProps,
  Form,
  Formik,
  FormikErrors,
  FormikProps,
  FormikTouched,
  getIn,
} from "formik";
import React, { ReactNode, useRef, useState } from "react";
import * as Yup from "yup";
import trackEvent from "../../../common/utilities/trackEvent";
import { FormValues } from "../../constants/ledger_form";
import { useUpsertLedgerMutation } from "../../../generated/dashboard/graphqlSchema";
import MetadataInput from "../../components/MetadataInput";
import { validation as metadataValidation } from "../../components/KeyValueInput";
import { Button, Icon, Input } from "../../../common/ui-components";
import { LEDGER } from "../../../generated/dashboard/types/resources";
import { useDispatchContext } from "../../MessageProvider";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";
import { LEDGERS_EVENTS } from "../../../common/constants/analytics";

interface LedgerFormProps {
  initialValues: FormValues;
}

function FormElement({ children }: { children: ReactNode }) {
  return (
    <div className="pb-4">
      <div className="form-group">{children}</div>
    </div>
  );
}

function LedgerForm({ initialValues }: LedgerFormProps) {
  const formikRef = useRef<FormikProps<FormValues>>();
  const { dispatchError } = useDispatchContext();

  const [hideMetadata, setHideMetadata] = useState(true);
  const [upsertLedger] = useUpsertLedgerMutation();

  const handleSubmit = () => {
    if (formikRef.current) {
      formikRef.current.handleSubmit();
    }
  };

  const cancelLedgerEdit = () => {
    window.location.href = "/ledgers";
  };

  const createLedger = (values: FormValues) => {
    trackEvent(null, LEDGERS_EVENTS.CREATE_LEDGER_CLICKED);

    const ledger = {
      metadata: JSON.stringify(values.metadata),
      name: values.name,
      description: values.description,
    };

    upsertLedger({
      variables: {
        input: ledger,
      },
    })
      .then(({ data }) => {
        if (data?.upsertLedger?.errors.length) {
          dispatchError(data?.upsertLedger?.errors.toString());
        } else {
          window.location.href = "/ledgers";
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  const validate = (initialFormValues: FormValues) =>
    Yup.object({
      name: Yup.string().required("Required"),
      description: Yup.string(),
      metadata: metadataValidation(initialFormValues.metadata),
    });

  const fieldInvalid = (
    errors: FormikErrors<FormValues>,
    touched: FormikTouched<FormValues>,
    fieldName: string,
  ) => (getIn(errors, fieldName) && getIn(touched, fieldName)) as boolean;

  return (
    <PageHeader hideBreadCrumbs title="Create New Ledger">
      <div className="form-create form-create-wide">
        <Formik
          initialValues={initialValues}
          onSubmit={(values) => createLedger(values)}
          innerRef={formikRef as React.RefObject<FormikProps<FormValues>>}
          validationSchema={validate(initialValues)}
        >
          {({ errors, touched }: FormikProps<FormValues>) => (
            <Form>
              <div className="form-row flex">
                <Field>
                  {({
                    field,
                    form,
                  }: FieldProps<FormValues> & FormikProps<FormValues>) => (
                    <FormElement>
                      <Input
                        name="name"
                        label="Name"
                        required
                        value={field.value.name}
                        invalid={fieldInvalid(errors, touched, "name")}
                        onChange={field.onChange}
                        onBlur={() => {
                          void form.setFieldTouched("name", true);
                        }}
                      />
                      <ErrorMessage
                        name="name"
                        component="span"
                        className="error-message"
                      />
                    </FormElement>
                  )}
                </Field>
              </div>
              <div className="form-section additional-information-form-section pt-5">
                <h3>
                  <div className="flex">
                    <div className="flex flex-grow">
                      <span>Additional Information</span>
                    </div>
                    <div className="flex self-center">
                      <div className="text-sans text-xs text-gray-500">
                        Optional
                      </div>
                    </div>
                  </div>
                </h3>
                <Field>
                  {({
                    field,
                    form,
                  }: FieldProps<FormValues> & FormikProps<FormValues>) => (
                    <FormElement>
                      <Input
                        label="Description"
                        name="description"
                        required
                        value={field.value.description}
                        invalid={fieldInvalid(errors, touched, "description")}
                        onChange={field.onChange}
                        onBlur={() => {
                          void form.setFieldTouched("description", true);
                        }}
                      />
                      <ErrorMessage
                        name="description"
                        component="span"
                        className="error-message"
                      />
                    </FormElement>
                  )}
                </Field>
              </div>
              <div className="form-section additional-information-form-section pt-5">
                <h3>
                  <div className="flex">
                    <div className="flex flex-grow">
                      <span>Metadata</span>
                    </div>
                    {hideMetadata && (
                      <div className="flex self-center">
                        <Button
                          id="add-metadata-btn"
                          buttonType="text"
                          onClick={() => setHideMetadata(false)}
                        >
                          <Icon iconName="add" />
                          <span>Add Metadata</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </h3>
              </div>
              {!hideMetadata && (
                <FormElement>
                  <Field name="metadata">
                    {({
                      form,
                    }: FieldProps<FormValues> & FormikProps<FormValues>) => (
                      <MetadataInput
                        onChange={(value) => {
                          void form.setFieldValue("metadata", value);
                        }}
                        resource={LEDGER}
                        hideLabel
                        completedValuesAndKeys={false}
                      />
                    )}
                  </Field>
                  <ErrorMessage
                    name="metadata"
                    component="span"
                    className="error-message"
                  />
                </FormElement>
              )}
              <div className="flex flex-row space-x-4 pt-5">
                <Button onClick={() => cancelLedgerEdit()}>Cancel</Button>
                <Button buttonType="primary" onClick={() => handleSubmit()}>
                  Create
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </PageHeader>
  );
}

export default LedgerForm;
