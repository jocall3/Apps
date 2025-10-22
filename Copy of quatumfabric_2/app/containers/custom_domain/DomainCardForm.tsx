import { ClipLoader } from "react-spinners";
import { Field, Form, Formik, FormikHelpers } from "formik";
import React from "react";
import * as Yup from "yup";
import { FormikErrorMessage, FormikInputField } from "../../../common/formik";
import {
  Button,
  ExpandableCard,
  FieldGroup,
  Label,
} from "../../../common/ui-components";

interface DomainCardFormProps {
  onSubmitFunc: (
    fieldName: string,
    actions: FormikHelpers<{
      customEmailDomainInput: string;
    }>,
  ) => void;
  onClickFunc: () => void;
}

const VALIDATION = Yup.object().shape({
  customEmailDomainInput: Yup.string()
    .matches(
      /^[a-zA-Z0-9][a-zA-Z0-9-]{0,61}[a-zA-Z0-9](?:\.[a-zA-Z]{2,})+$/,
      "Invalid Domain",
    )
    .required("A domain is required"),
});

function DomainCardForm({ onSubmitFunc, onClickFunc }: DomainCardFormProps) {
  return (
    <ExpandableCard heading="Add a Custom Domain" className="mb-4 w-1/2">
      <div className="flex flex-col">
        <Formik
          initialValues={{ customEmailDomainInput: "" }}
          onSubmit={({ customEmailDomainInput }, actions) => {
            onSubmitFunc(customEmailDomainInput, actions);
          }}
          validationSchema={VALIDATION}
        >
          {({ isSubmitting }) => (
            <div>
              <Form>
                <FieldGroup>
                  <Label className="mb-8">
                    Duplicate or other invalid domains will be rejected
                  </Label>
                  <Label>Enter your Domain</Label>
                  <Field
                    id="customEmailDomainInput"
                    name="customEmailDomainInput"
                    component={FormikInputField}
                  />
                  <FormikErrorMessage name="customEmailDomainInput" />
                </FieldGroup>
                <div className="mb-4 mt-4 flex flex-row justify-end gap-x-2">
                  <Button
                    buttonHeight="small"
                    onClick={() => {
                      onClickFunc();
                    }}
                  >
                    <span>Cancel</span>
                  </Button>
                  <Button
                    buttonHeight="small"
                    isSubmit
                    disabled={isSubmitting}
                    buttonType="primary"
                  >
                    <span>Submit</span>
                  </Button>
                  <ClipLoader loading={isSubmitting} />
                </div>
              </Form>
            </div>
          )}
        </Formik>
      </div>
    </ExpandableCard>
  );
}

export default DomainCardForm;
