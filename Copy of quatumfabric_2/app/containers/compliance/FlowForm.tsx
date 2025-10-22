import { Field, Form, Formik, FormikProps, FormikHelpers } from "formik";
import React, { useCallback } from "react";
import ReactTooltip from "react-tooltip";
import * as Yup from "yup";
import { cn } from "~/common/utilities/cn";
import {
  Flow__PartyTypeEnum,
  FlowConfiguration__FieldModeEnum,
  useCreateFlowMutation,
  useUpdateFlowMutation,
  VendorCheckEnum,
  BeneficialOwnersVendorCheckEnum,
} from "../../../generated/dashboard/graphqlSchema";
import {
  Button,
  FieldGroup,
  Heading,
  Label,
  Stack,
  Tooltip,
} from "../../../common/ui-components";
import {
  FormikCheckboxField,
  FormikErrorMessage,
  FormikInputField,
  FormikSelectGroupField,
} from "../../../common/formik";
import SelectGroup from "../../../common/ui-components/SelectGroup/SelectGroup";
import { useDispatchContext } from "../../MessageProvider";
import { isChecked } from "../../utilities/CheckboxUtils";

export interface FlowFormValues {
  id?: string;
  name: string;
  partyType: Flow__PartyTypeEnum;
  showEntityPage: boolean[];
  kycEmailField: FlowConfiguration__FieldModeEnum;
  kybBeneficialOwnerEmailField: FlowConfiguration__FieldModeEnum;
  phoneField: FlowConfiguration__FieldModeEnum;
  kybWebsiteField: FlowConfiguration__FieldModeEnum;
  showTaxIdPage: boolean[];
  showBankAccountsPage: boolean[];
  showKybBeneficialOwnersPage: boolean[];
  kybBeneficialOwnerPhoneField: FlowConfiguration__FieldModeEnum;
  runEntityChecks: boolean[];
  runBankAccountChecks: boolean[];
  enableOngoingWatchlistMonitoring: boolean[];
  vendorChecksInput: VendorChecksInput;
  beneficialOwnersVendorChecksInput: BeneficialOwnersVendorChecksInput;
}

interface VendorChecksInput {
  sanction: boolean[];
  politicallyExposedPerson: boolean[];
  adverseMedia: boolean[];
  deviceAndBehavior: boolean[];
  taxIdVerification: boolean[];
  bankRisk: boolean[];
  phone: boolean[];
  email: boolean[];
  kybIdentity: boolean[];
}

interface BeneficialOwnersVendorChecksInput {
  taxIdVerification: boolean[];
  phone: boolean[];
  email: boolean[];
}

interface NewFlowFormProps {
  initialValues: FlowFormValues;
}

const FIELD_MODE_OPTIONS = [
  {
    id: FlowConfiguration__FieldModeEnum.Required,
    text: "Required",
    value: FlowConfiguration__FieldModeEnum.Required,
  },
  {
    id: FlowConfiguration__FieldModeEnum.Optional,
    text: "Optional",
    value: FlowConfiguration__FieldModeEnum.Optional,
  },
  {
    id: FlowConfiguration__FieldModeEnum.Disabled,
    text: "Disabled",
    value: FlowConfiguration__FieldModeEnum.Disabled,
  },
];

function BoKybChecks({
  setFieldValue,
}: {
  setFieldValue: FormikHelpers<FlowFormValues>["setFieldValue"];
}) {
  return (
    <Stack className="gap-4">
      {/* todo: remove mb-0 when global styles are removed */}
      <Heading level="h3" className="!mb-0">
        Beneficial Owners Checks{" "}
        <ReactTooltip
          multiline
          id="sanctions-tooltip"
          data-place="top"
          data-type="dark"
          data-effect="float"
        />
        <Tooltip
          className="ml-1"
          data-for="sanctions-tooltip"
          data-tip="Modern Treasury can also perform sanctions checks on beneficial owners across all Onboarding Flows. Contact support to change your settings."
        />
      </Heading>
      <Stack className="gap-2">
        <FieldGroup direction="left-to-right">
          <Field
            name="beneficialOwnersVendorChecksInput.email"
            type="checkbox"
            value
            component={FormikCheckboxField}
            onChange={() => {
              void setFieldValue(
                "kybBeneficialOwnerEmailField",
                FlowConfiguration__FieldModeEnum.Required,
              );
              void setFieldValue("showKybBeneficialOwnersPage", [true]);
            }}
          />
          <Label>Email</Label>
          <FormikErrorMessage name="beneficialOwnersVendorChecksInput.email" />
        </FieldGroup>
        <FieldGroup direction="left-to-right">
          <Field
            name="beneficialOwnersVendorChecksInput.phone"
            type="checkbox"
            value
            component={FormikCheckboxField}
            onChange={() => {
              void setFieldValue(
                "kybBeneficialOwnerPhoneField",
                FlowConfiguration__FieldModeEnum.Required,
              );
              void setFieldValue("showKybBeneficialOwnersPage", [true]);
            }}
          />
          <Label>Phone</Label>
          <FormikErrorMessage name="beneficialOwnersVendorChecksInput.phone" />
        </FieldGroup>
        <FieldGroup direction="left-to-right">
          <Field
            name="beneficialOwnersVendorChecksInput.taxIdVerification"
            type="checkbox"
            value
            component={FormikCheckboxField}
            onChange={() => {
              void setFieldValue("showKybBeneficialOwnersPage", [true]);
            }}
          />
          <Label id="taxIdVerificationCheckbox">Tax ID Verification</Label>
          <FormikErrorMessage name="beneficialOwnersVendorChecksInput.taxIdVerification" />
        </FieldGroup>
      </Stack>
    </Stack>
  );
}

function FlowForm({ initialValues }: NewFlowFormProps) {
  const { dispatchError } = useDispatchContext();
  const [createFlow] = useCreateFlowMutation();
  const [updateFlow] = useUpdateFlowMutation();
  const isNew = !initialValues.id;
  const isKYC = initialValues.partyType === Flow__PartyTypeEnum.Individual;
  const isKYB = initialValues.partyType === Flow__PartyTypeEnum.Business;
  const cancelAction = () => {
    if (isNew) {
      window.location.href = "/compliance/flows";
    } else {
      window.location.href = `/compliance/flows/${initialValues.id ?? ""}`;
    }
  };

  const parseInputToVendorChecksArray = useCallback(
    (
      vendorChecksInput: VendorChecksInput,
      runEntityChecks: boolean[],
    ): VendorCheckEnum[] => {
      const vendorChecks: VendorCheckEnum[] = [];

      if (isKYC && isChecked(vendorChecksInput.sanction)) {
        vendorChecks.push(VendorCheckEnum.Sanction);
      }

      if (isKYC && isChecked(vendorChecksInput.politicallyExposedPerson)) {
        vendorChecks.push(VendorCheckEnum.PoliticallyExposedPerson);
      }

      if (isKYC && isChecked(vendorChecksInput.adverseMedia)) {
        vendorChecks.push(VendorCheckEnum.AdverseMedia);
      }

      if (isKYC && isChecked(vendorChecksInput.deviceAndBehavior)) {
        vendorChecks.push(VendorCheckEnum.DeviceAndBehavior);
      }

      if (isKYC && isChecked(vendorChecksInput.email)) {
        vendorChecks.push(VendorCheckEnum.Email);
      }

      if (isKYC && isChecked(vendorChecksInput.phone)) {
        vendorChecks.push(VendorCheckEnum.Phone);
      }

      if (isKYC && isChecked(vendorChecksInput.taxIdVerification)) {
        vendorChecks.push(VendorCheckEnum.TaxIdVerification);
      }

      if (!isKYC && isChecked(runEntityChecks)) {
        vendorChecks.push(VendorCheckEnum.KybIdentity);
      }

      if (isChecked(vendorChecksInput.bankRisk)) {
        vendorChecks.push(VendorCheckEnum.BankRisk);
      }

      return vendorChecks;
    },
    [isKYC],
  );

  const parseBOInputToVendorChecksArray = useCallback(
    (
      boVendorChecksInput: BeneficialOwnersVendorChecksInput,
    ): BeneficialOwnersVendorCheckEnum[] => {
      const vendorChecks: BeneficialOwnersVendorCheckEnum[] = [];

      if (isKYB && isChecked(boVendorChecksInput.email)) {
        vendorChecks.push(BeneficialOwnersVendorCheckEnum.Email);
      }

      if (isKYB && isChecked(boVendorChecksInput.phone)) {
        vendorChecks.push(BeneficialOwnersVendorCheckEnum.Phone);
      }

      if (isKYB && isChecked(boVendorChecksInput.taxIdVerification)) {
        vendorChecks.push(BeneficialOwnersVendorCheckEnum.TaxIdVerification);
      }

      return vendorChecks;
    },
    [isKYB],
  );

  const checkRunEntityChecks = (
    vendorChecksInput: VendorChecksInput,
  ): boolean =>
    isChecked(vendorChecksInput.sanction) &&
    isChecked(vendorChecksInput.adverseMedia) &&
    isChecked(vendorChecksInput.deviceAndBehavior) &&
    isChecked(vendorChecksInput.phone) &&
    isChecked(vendorChecksInput.email) &&
    isChecked(vendorChecksInput.politicallyExposedPerson) &&
    isChecked(vendorChecksInput.taxIdVerification);

  const flowConfiguration = (values: FlowFormValues) => ({
    showEntityPage: isChecked(values.showEntityPage),
    kycEmailField: isKYC ? values.kycEmailField : undefined,
    kybBeneficialOwnerEmailField: isKYB
      ? values.kybBeneficialOwnerEmailField
      : undefined,
    phoneField: values.phoneField,
    kybWebsiteField: isKYC ? undefined : values.kybWebsiteField,
    showTaxIdPage: isChecked(values.showTaxIdPage),
    showBankAccountsPage: isChecked(values.showBankAccountsPage),
    showKybBeneficialOwnersPage: isChecked(values.showKybBeneficialOwnersPage),
    kybBeneficialOwnerPhoneField: isKYC
      ? undefined
      : values.kybBeneficialOwnerPhoneField,
    runEntityChecks: isKYC
      ? checkRunEntityChecks(values.vendorChecksInput)
      : isChecked(values.runEntityChecks),
    runBankAccountChecks: isChecked(values.vendorChecksInput.bankRisk),
    enableOngoingWatchlistMonitoring: isChecked(
      values.enableOngoingWatchlistMonitoring,
    ),
    vendorChecks: parseInputToVendorChecksArray(
      values.vendorChecksInput,
      values.runEntityChecks,
    ),
    beneficialOwnersVendorChecks: parseBOInputToVendorChecksArray(
      values.beneficialOwnersVendorChecksInput,
    ),
  });

  const createFlowAction = (
    values: FlowFormValues,
    setSubmitting: (submitting: boolean) => void,
  ) => {
    createFlow({
      variables: {
        input: {
          flow: {
            name: values.name,
            partyType: values.partyType,
          },
          flowConfiguration: flowConfiguration(values),
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.createFlow?.errors) {
          dispatchError(response?.createFlow?.errors.toString());
        }
        if (response?.createFlow?.flow) {
          window.location.href = `/compliance/flows/${response?.createFlow?.flow.id}`;
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      })
      .finally(() => setSubmitting(false));
  };

  const updateFlowAction = (
    values: FlowFormValues,
    setSubmitting: (submitting: boolean) => void,
  ) => {
    updateFlow({
      variables: {
        input: {
          flowId: values.id || "",
          flowConfiguration: flowConfiguration(values),
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.updateFlow?.errors) {
          dispatchError(response?.updateFlow?.errors.toString());
        } else {
          window.location.href = `/compliance/flows/${initialValues.id ?? ""}`;
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      })
      .finally(() => setSubmitting(false));
  };

  const validate = Yup.object({
    name: Yup.string().required("Required"),
  });

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={(values, { setSubmitting }) =>
        isNew
          ? createFlowAction(values, setSubmitting)
          : updateFlowAction(values, setSubmitting)
      }
      validationSchema={validate}
    >
      {({
        isSubmitting,
        values,
        setFieldValue,
      }: FormikProps<FlowFormValues>) => (
        <Form>
          <Stack className="form-section max-w-2xl gap-6">
            {isNew && (
              <FieldGroup className="pb-6">
                <Label>Name</Label>
                <Field name="name" component={FormikInputField} />
                <FormikErrorMessage name="name" />
              </FieldGroup>
            )}
            <Stack className="gap-4">
              {/* todo: remove mb-0 when global styles are removed */}
              <Heading level="h3" className="!mb-0">
                Checks
              </Heading>
              <Stack className="gap-2">
                {isKYC ? (
                  <Stack className="gap-2">
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.email"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue(
                            "kycEmailField",
                            FlowConfiguration__FieldModeEnum.Required,
                          );
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label>Email</Label>
                      <FormikErrorMessage name="vendorChecksInput.email" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.phone"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue(
                            "phoneField",
                            FlowConfiguration__FieldModeEnum.Required,
                          );
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label>Phone</Label>
                      <FormikErrorMessage name="vendorChecksInput.phone" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.taxIdVerification"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue("showTaxIdPage", [true]);
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label id="taxIdVerificationCheckbox">
                        Tax ID Verification
                      </Label>
                      <FormikErrorMessage name="vendorChecksInput.taxIdVerification" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.sanction"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label id="sanctionCheckbox">Sanctions</Label>
                      <FormikErrorMessage name="vendorChecksInput.sanction" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.politicallyExposedPerson"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label id="politicallyExposedPersonCheckbox">
                        Politically Exposed Person
                      </Label>
                      <FormikErrorMessage name="vendorChecksInput.politicallyExposedPerson" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.adverseMedia"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          void setFieldValue("showEntityPage", [true]);
                        }}
                      />
                      <Label id="adverseMediaCheckbox">Adverse Media</Label>
                      <FormikErrorMessage name="vendorChecksInput.adverseMedia" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="vendorChecksInput.deviceAndBehavior"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                      />
                      <Label id="deviceAndBehaviorCheckbox">
                        Device and Behavior
                      </Label>
                      <FormikErrorMessage name="vendorChecksInput.deviceAndBehavior" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="enableOngoingWatchlistMonitoring"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                      />
                      <Label>Ongoing Watchlist Monitoring</Label>
                      <FormikErrorMessage name="enableOngoingWatchlistMonitoring" />
                    </FieldGroup>
                  </Stack>
                ) : (
                  <Stack className="gap-2">
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="runEntityChecks"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        onChange={() => {
                          if (isChecked(values.runEntityChecks)) {
                            void setFieldValue(
                              "enableOngoingWatchlistMonitoring",
                              [false],
                            );
                          }
                        }}
                      />
                      <Label>KYB Identity Checks</Label>
                      <FormikErrorMessage name="runEntityChecks" />
                    </FieldGroup>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="enableOngoingWatchlistMonitoring"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        disabled={!isChecked(values.runEntityChecks)}
                      />
                      <Label>Ongoing Watchlist Monitoring</Label>
                      <ReactTooltip
                        multiline
                        id="ongoing-watchlist-tooltip"
                        data-place="top"
                        data-type="dark"
                        data-effect="float"
                      />
                      <Tooltip
                        data-for="ongoing-watchlist-tooltip"
                        data-tip="Ongoing Watchlist Monitoring requires KYB Identity Checks to be enabled."
                      />
                      <FormikErrorMessage name="enableOngoingWatchlistMonitoring" />
                    </FieldGroup>
                  </Stack>
                )}
                <FieldGroup direction="left-to-right">
                  <Field
                    name="vendorChecksInput.bankRisk"
                    type="checkbox"
                    value
                    component={FormikCheckboxField}
                    onChange={() => {
                      void setFieldValue("showBankAccountsPage", [true]);
                    }}
                  />
                  <Label>Bank Risk Check</Label>
                  <FormikErrorMessage name="vendorChecksInput.bankRisk" />
                </FieldGroup>
              </Stack>
            </Stack>
            {isKYB && <BoKybChecks setFieldValue={setFieldValue} />}
            <Stack className="gap-4">
              {/* todo: remove mb-0 when global styles are removed */}
              <Heading level="h3" className="!mb-0">
                Collected Data
              </Heading>
              <Stack className="gap-2">
                <FieldGroup direction="left-to-right">
                  <Field
                    name="showEntityPage"
                    type="checkbox"
                    value
                    disabled={
                      isKYC
                        ? isChecked(values.vendorChecksInput.phone) ||
                          isChecked(values.vendorChecksInput.email) ||
                          isChecked(
                            values.vendorChecksInput.taxIdVerification,
                          ) ||
                          isChecked(values.vendorChecksInput.sanction) ||
                          isChecked(
                            values.vendorChecksInput.politicallyExposedPerson,
                          ) ||
                          isChecked(values.vendorChecksInput.adverseMedia)
                        : false
                    }
                    component={FormikCheckboxField}
                  />
                  <Label>{isKYC ? "Personal" : "Business"} Information</Label>
                  <FormikErrorMessage name="showEntityPage" />
                </FieldGroup>
                <Stack
                  className={cn(
                    "mb-2 gap-6 rounded-md border border-alpha-black-100 bg-white px-6 py-6",
                    !isChecked(values.showEntityPage) && "hidden",
                  )}
                >
                  <FieldGroup>
                    <Label>Name</Label>
                    <SelectGroup
                      onChange={function noOp() {}}
                      disabled
                      value={FlowConfiguration__FieldModeEnum.Required}
                      selectOptions={FIELD_MODE_OPTIONS}
                    />
                    <FormikErrorMessage name="nameField" />
                  </FieldGroup>
                  {isKYC && (
                    <FieldGroup>
                      <Label>Date of Birth</Label>
                      <SelectGroup
                        onChange={function noOp() {}}
                        disabled
                        value={FlowConfiguration__FieldModeEnum.Required}
                        selectOptions={FIELD_MODE_OPTIONS}
                      />
                      <FormikErrorMessage name="dateOfBirthField" />
                    </FieldGroup>
                  )}
                  <FieldGroup>
                    <Label>Address</Label>
                    <SelectGroup
                      onChange={function noOp() {}}
                      disabled
                      value={FlowConfiguration__FieldModeEnum.Required}
                      selectOptions={FIELD_MODE_OPTIONS}
                    />
                    <FormikErrorMessage name="addressField" />
                  </FieldGroup>
                  {isKYC && (
                    <FieldGroup>
                      <Label>Email</Label>
                      <Field
                        name="kycEmailField"
                        type="select"
                        disabled={isChecked(values.vendorChecksInput.email)}
                        value={FlowConfiguration__FieldModeEnum.Required}
                        selectOptions={FIELD_MODE_OPTIONS}
                        component={FormikSelectGroupField}
                      />
                      <FormikErrorMessage name="kycEmailField" />
                    </FieldGroup>
                  )}
                  <FieldGroup>
                    <Label>Phone</Label>
                    <Field
                      name="phoneField"
                      type="select"
                      disabled={isChecked(values.vendorChecksInput.phone)}
                      value={FlowConfiguration__FieldModeEnum.Required}
                      selectOptions={FIELD_MODE_OPTIONS}
                      component={FormikSelectGroupField}
                    />
                    <FormikErrorMessage name="kycPhoneField" />
                  </FieldGroup>
                  {!isKYC && (
                    <FieldGroup>
                      <Label>Website</Label>
                      <Field
                        name="kybWebsiteField"
                        type="select"
                        value
                        selectOptions={FIELD_MODE_OPTIONS}
                        component={FormikSelectGroupField}
                      />
                      <FormikErrorMessage name="kybWebsiteField" />
                    </FieldGroup>
                  )}
                </Stack>
                <FieldGroup direction="left-to-right">
                  <Field
                    name="showTaxIdPage"
                    type="checkbox"
                    disabled={
                      isKYC &&
                      isChecked(values.vendorChecksInput.taxIdVerification)
                    }
                    value
                    component={FormikCheckboxField}
                  />
                  <Label>Tax ID</Label>
                  <FormikErrorMessage name="showTaxIdPage" />
                </FieldGroup>
                {!isKYC && (
                  <>
                    <FieldGroup direction="left-to-right">
                      <Field
                        name="showKybBeneficialOwnersPage"
                        type="checkbox"
                        value
                        component={FormikCheckboxField}
                        disabled={
                          isKYB
                            ? isChecked(
                                values.beneficialOwnersVendorChecksInput.email,
                              ) ||
                              isChecked(
                                values.beneficialOwnersVendorChecksInput.phone,
                              ) ||
                              isChecked(
                                values.beneficialOwnersVendorChecksInput
                                  .taxIdVerification,
                              )
                            : false
                        }
                      />
                      <Label>Beneficial Owners</Label>
                      <FormikErrorMessage name="showKybBeneficialOwnersPage" />
                    </FieldGroup>
                    <Stack
                      className={cn(
                        "mb-2 gap-6 rounded-md border border-alpha-black-100 bg-white px-6 py-6",
                        !isChecked(values.showKybBeneficialOwnersPage) &&
                          "hidden",
                      )}
                    >
                      <FieldGroup>
                        <Label>Name</Label>
                        <SelectGroup
                          onChange={function noOp() {}}
                          disabled
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerNameField" />
                      </FieldGroup>
                      <FieldGroup>
                        <Label>Date of Birth</Label>
                        <SelectGroup
                          onChange={function noOp() {}}
                          disabled
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerDateOfBirthField" />
                      </FieldGroup>
                      <FieldGroup>
                        <Label>Address</Label>
                        <SelectGroup
                          onChange={function noOp() {}}
                          disabled
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerAddressField" />
                      </FieldGroup>
                      <FieldGroup>
                        <Label>Email</Label>
                        <Field
                          name="kybBeneficialOwnerEmailField"
                          type="select"
                          disabled={isChecked(
                            values.beneficialOwnersVendorChecksInput.email,
                          )}
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                          component={FormikSelectGroupField}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerEmailField" />
                      </FieldGroup>
                      <FieldGroup>
                        <Label>Phone</Label>
                        <Field
                          name="kybBeneficialOwnerPhoneField"
                          type="select"
                          disabled={isChecked(
                            values.beneficialOwnersVendorChecksInput.phone,
                          )}
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                          component={FormikSelectGroupField}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerPhoneField" />
                      </FieldGroup>
                      <FieldGroup>
                        <Label>Taxpayer Identifier</Label>
                        <SelectGroup
                          onChange={function noOp() {}}
                          disabled
                          value={FlowConfiguration__FieldModeEnum.Required}
                          selectOptions={FIELD_MODE_OPTIONS}
                        />
                        <FormikErrorMessage name="kybBeneficialOwnerTaxIDField" />
                      </FieldGroup>
                    </Stack>
                  </>
                )}
                <FieldGroup direction="left-to-right">
                  <Field
                    name="showBankAccountsPage"
                    type="checkbox"
                    disabled={isChecked(values.vendorChecksInput.bankRisk)}
                    value
                    component={FormikCheckboxField}
                  />
                  <Label>Bank Accounts</Label>
                  <FormikErrorMessage name="showBankAccountsPage" />
                </FieldGroup>
                <div className="flex flex-row space-x-4 pt-5">
                  <Button onClick={() => cancelAction()}>Cancel</Button>
                  <Button buttonType="primary" isSubmit disabled={isSubmitting}>
                    {isNew ? "Create" : "Update"}
                  </Button>
                </div>
              </Stack>
            </Stack>
          </Stack>
        </Form>
      )}
    </Formik>
  );
}

export default FlowForm;
