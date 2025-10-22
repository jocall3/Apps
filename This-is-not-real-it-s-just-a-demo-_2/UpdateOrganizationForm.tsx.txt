import React, { useState } from "react";
import { Field, Form, Formik } from "formik";
import {
  FormikCheckboxField,
  FormikErrorMessage,
  FormikInputField,
  FormikNumberFormatField,
} from "../../common/formik";
import {
  Button,
  ConfirmModal,
  CopyableText,
  FieldGroup,
  Label,
} from "../../common/ui-components";
import { isChecked } from "../utilities/CheckboxUtils";

export interface FormValues {
  name: string;
  live: boolean;
  domainName: string;
  billingCustomerId: string;
  billingSubscriptionId: string;
  mtInternalAdminTags: string;
  webhookEndpointsLimit: number;
  webhookEndpointsThrottlingEnabled: boolean[];
  sendEmailsEnabled: boolean[];
  authorizeAdminPaymentOrderApproval: boolean[];
  authorizePrebuiltUisWhitelabeling: boolean[];
  adminApprovalRuleEnabled: boolean[];
}

interface UpdateOrganizationFormProps {
  initialValues: FormValues;
  onSubmit: (values: FormValues) => Promise<void>;
  cell: string;
}

function UpdateOrganizationForm({
  initialValues,
  onSubmit,
  cell,
}: UpdateOrganizationFormProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleModalSubmit = (values: FormValues) => {
    setIsModalOpen(false);
    return onSubmit(values);
  };

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={handleModalSubmit}
      enableReinitialize
    >
      {({ values, isSubmitting, handleSubmit }) => (
        <Form className="mb-4 flex w-1/2 flex-col gap-4">
          <FieldGroup>
            <Label id="name">Name</Label>
            <Field id="name" name="name" component={FormikInputField} />
            <FormikErrorMessage name="name" />
          </FieldGroup>
          <FieldGroup>
            <Label>Cell</Label>
            <CopyableText text={cell}>{cell}</CopyableText>
          </FieldGroup>
          <FieldGroup>
            <Label id="domainName">Organization Domain</Label>
            <Field
              id="domainName"
              name="domainName"
              component={FormikInputField}
            />
            <FormikErrorMessage name="domainName" />
          </FieldGroup>
          <FieldGroup>
            <Label id="billingCustomerId">Ordway Customer ID</Label>
            <Field
              id="billingCustomerId"
              name="billingCustomerId"
              component={FormikInputField}
            />
            <FormikErrorMessage name="billingCustomerId" />
          </FieldGroup>
          <FieldGroup>
            <Label id="billingSubscriptionId">Ordway Subscription ID</Label>
            <Field
              id="billingSubscriptionId"
              name="billingSubscriptionId"
              component={FormikInputField}
            />
            <FormikErrorMessage name="billingSubscriptionId" />
          </FieldGroup>
          <FieldGroup>
            <Label id="mtInternalAdminTags">
              Internal Tags (comma-separated)
            </Label>
            <Field
              id="mtInternalAdminTags"
              name="mtInternalAdminTags"
              component={FormikInputField}
            />
            <FormikErrorMessage name="mtInternalAdminTags" />
          </FieldGroup>
          <FieldGroup>
            <Label id="webhookEndpointsLimit">Webhook Endpoint Limit</Label>
            <Field
              id="webhookEndpointsLimit"
              name="webhookEndpointsLimit"
              component={FormikNumberFormatField}
            />
            <FormikErrorMessage name="webhookEndpointsLimit" />
          </FieldGroup>
          <FieldGroup>
            <div className="flex flex-1 items-center gap-1">
              <div>
                <Field
                  id="webhookEndpointsThrottlingEnabled"
                  type="checkbox"
                  name="webhookEndpointsThrottlingEnabled"
                  value
                  component={FormikCheckboxField}
                />
              </div>
              <Label id="webhookEndpointsThrottlingEnabled">
                Enable Webhook Endpoints Throttling
              </Label>
              <FormikErrorMessage name="webhookEndpointsThrottlingEnabled" />
            </div>
            {isChecked(initialValues.webhookEndpointsThrottlingEnabled) && (
              <Label className="-mt-2 text-xs">
                Note: Throttling can only be disabled if all endpoints for the
                organization have no rate limit.
              </Label>
            )}
            <div className="flex flex-1 items-center gap-1">
              <div>
                <Field
                  id="sendEmailsEnabled"
                  type="checkbox"
                  name="sendEmailsEnabled"
                  value
                  component={FormikCheckboxField}
                />
              </div>
              <Label id="sendEmailsEnabled">Send Emails Enabled</Label>
              <FormikErrorMessage name="sendEmailsEnabled" />
            </div>
            <div className="flex flex-1 items-center gap-1">
              <div>
                <Field
                  id="authorizeAdminPaymentOrderApproval"
                  type="checkbox"
                  name="authorizeAdminPaymentOrderApproval"
                  value
                  component={FormikCheckboxField}
                />
              </div>
              <Label id="authorizeAdminPaymentOrderApproval">
                Enable Admin Rule Overriding
              </Label>
              <FormikErrorMessage name="authorizeAdminPaymentOrderApproval" />
            </div>
            <div className="flex flex-1 items-center gap-1">
              <div>
                <Field
                  id="adminApprovalRuleEnabled"
                  type="checkbox"
                  name="adminApprovalRuleEnabled"
                  value
                  component={FormikCheckboxField}
                />
              </div>
              <Label id="adminApprovalRuleEnabled">
                Enable Admin Approval Rule
              </Label>
              <FormikErrorMessage name="adminApprovalRuleEnabled" />
            </div>
            <div className="flex flex-1 items-center gap-1">
              <div>
                <Field
                  id="authorizePrebuiltUisWhitelabeling"
                  type="checkbox"
                  name="authorizePrebuiltUisWhitelabeling"
                  value
                  component={FormikCheckboxField}
                />
              </div>
              <Label id="authorizePrebuiltUisWhitelabeling">
                Enable removal of MT branding from Pre-built UIs
              </Label>
              <FormikErrorMessage name="authorizePrebuiltUisWhitelabeling" />
            </div>
          </FieldGroup>
          <Button
            buttonType="primary"
            onClick={() => setIsModalOpen(true)}
            disabled={isSubmitting}
            className="mt-4 w-fit"
          >
            Update
          </Button>
          <ConfirmModal
            isOpen={isModalOpen}
            setIsOpen={setIsModalOpen}
            onConfirm={handleSubmit}
            title={`Are you sure you want to update ${
              values.name ?? ""
            }’s internal settings?`}
          />
        </Form>
      )}
    </Formik>
  );
}

export default UpdateOrganizationForm;
