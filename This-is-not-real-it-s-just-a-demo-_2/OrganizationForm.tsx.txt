import React from "react";
import { ClipLoader } from "react-spinners";
import { Field, FieldArray, Form, Formik } from "formik";
import { required } from "../../common/ui-components/validations";
import {
  Button,
  EmailForm,
  FieldGroup,
  FieldsRow,
  FormContainer,
  Label,
} from "../../common/ui-components";
import { PageHeader } from "../../common/ui-components/PageHeader/PageHeader";
import { useCreateOrganizationMutation } from "~/generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../MessageProvider";
import {
  FormikCheckboxField,
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "~/common/formik";
import { CellEnum } from "../constants";

export interface FormValues {
  organization_name?: string;
  send_emails_enabled?: [boolean];
  cell?: string;
  emails?: { key: string }[];
}

const CELL_OPTIONS = [
  {
    label: "Commercial, Free, Demo, or Dev/QA (default)",
    value: CellEnum.US000,
  },
  {
    label: "Mid Market",
    value: CellEnum.US001,
  },
  {
    label: "Enterprise (US_2)",
    value: CellEnum.US002,
  },
  {
    label: "Enterprise (US_5)",
    value: CellEnum.US005,
  },
];

function OrganizationForm() {
  const [createOrganization, { loading: submitting }] =
    useCreateOrganizationMutation();
  const { dispatchSuccess } = useDispatchContext();

  async function onFormikSubmit(values: FormValues) {
    if (!values.organization_name || !values.cell) {
      return;
    }

    const result = await createOrganization({
      variables: {
        input: {
          organizationName: values.organization_name,
          sendEmailsEnabled: values.send_emails_enabled?.[0] || false,
          cell: values.cell,
          adminEmails: values.emails?.map((v) => v.key),
        },
      },
    });

    if (result.data?.createOrganization?.organizationId) {
      window.location.href = "/admin";
      dispatchSuccess("Organization successfully created");
    }
  }
  return (
    <Formik<FormValues>
      onSubmit={onFormikSubmit}
      initialValues={{ emails: [], cell: CellEnum.US000 }}
    >
      {({ handleSubmit, isValid }) => (
        <PageHeader hideBreadCrumbs title="Create New Organization">
          <Form>
            <FormContainer>
              <FieldsRow columns={1}>
                <FieldGroup>
                  <Label>Organization name</Label>
                  <Field
                    name="organization_name"
                    type="text"
                    component={FormikInputField}
                    validate={required}
                  />
                  <FormikErrorMessage name="organization_name" />
                </FieldGroup>
              </FieldsRow>
              <FieldsRow columns={1}>
                <FieldGroup direction="left-to-right">
                  <Field
                    name="send_emails_enabled"
                    type="checkbox"
                    value
                    component={FormikCheckboxField}
                  />
                  <Label
                    className="pl-2"
                    helpText="If you would like this organization to have sending emails capabilities, check this box."
                  >
                    Send Emails Capability
                  </Label>
                </FieldGroup>
              </FieldsRow>
              <FieldsRow columns={1}>
                <FieldGroup>
                  <Label>Cell Allocation</Label>
                  <Label className="text-xs text-text-muted">
                    Select a customer segment to create their production
                    organization in the correct cell. If not creating a
                    customers production organization, select the default
                  </Label>
                  <Field
                    id="cell"
                    name="cell"
                    options={CELL_OPTIONS}
                    component={FormikSelectField}
                    validate={required}
                  />
                  <FormikErrorMessage name="cell" />
                </FieldGroup>
              </FieldsRow>
              <FieldArray
                name="emails"
                render={(props) => <EmailForm {...props} />}
              />
              <FieldsRow columns={1}>
                <Button
                  id="create-org-btn"
                  buttonType="primary"
                  onClick={() => handleSubmit()}
                  disabled={submitting || !isValid}
                >
                  Create
                </Button>
                <ClipLoader loading={submitting} />
              </FieldsRow>
            </FormContainer>
          </Form>
        </PageHeader>
      )}
    </Formik>
  );
}

export default OrganizationForm;
