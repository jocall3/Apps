import { Field, Form, Formik, FormikErrors } from "formik";
import React, { useCallback, useEffect, useState } from "react";
import {
  FormikCheckboxField,
  FormikErrorMessage,
  FormikInputField,
  FormikSelectField,
} from "../../common/formik";
import {
  Button,
  FieldGroup,
  Label,
  SelectGroup,
} from "../../common/ui-components";
import { parse, stringify } from "../../common/utilities/queryString";
import {
  Decision__ScoreEnum,
  useAdminOrganizationComplianceSettingQuery,
  useAdminUpdateOrganizationComplianceSettingMutation,
} from "../../generated/dashboard/graphqlSchema";
import { DECISION_SCORE_OPTIONS } from "../constants";
import { useDispatchContext } from "../MessageProvider";

interface FormValues {
  sardineClientId: string;
  sardineApiKey: string;
  middeskApiKey: string;
  userOnboardingEnabled: boolean[];
  transactionMonitoringEnabled: boolean[];
  autoFeedbackOnReturns: boolean[];
  maxAutoApproveScore: Decision__ScoreEnum | null;
  minAutoDenyScore: Decision__ScoreEnum | null;
}

const INITIAL_FORM_VALUES = {
  sardineClientId: "",
  sardineApiKey: "",
  middeskApiKey: "",
  userOnboardingEnabled: [false],
  transactionMonitoringEnabled: [false],
  autoFeedbackOnReturns: [false],
  maxAutoApproveScore: null,
  minAutoDenyScore: null,
};

const ACCOUNT_TYPE_OPTIONS = [
  { value: "true", text: "Live", id: "live" },
  { value: "false", text: "Sandbox", id: "sandbox" },
];

interface UpdateComplianceSettingsFormProps {
  organizationId: string;
}

function UpdateComplianceSettingsForm({
  organizationId,
}: UpdateComplianceSettingsFormProps) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const { liveMode: initialLiveMode } = parse(window.location.search);
  const [initialFormValues, setInitialFormValues] = useState<FormValues>(
    {} as FormValues,
  );
  const [liveMode, setLiveMode] = useState<boolean>(
    initialLiveMode === undefined ? true : initialLiveMode === "true",
  );
  const [adminUpdateOrganizationComplianceSettings] =
    useAdminUpdateOrganizationComplianceSettingMutation({
      refetchQueries: ["AdminOrganizationComplianceSetting"],
    });
  const { data, refetch } = useAdminOrganizationComplianceSettingQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      organizationId,
      liveMode,
    },
  });
  const organizationComplianceSetting =
    data?.adminOrganizationComplianceSetting;
  const decisionScoreOptions = [
    { label: "None", value: null },
    ...DECISION_SCORE_OPTIONS,
  ];

  useEffect(() => {
    if (organizationComplianceSetting) {
      setInitialFormValues({
        sardineClientId: organizationComplianceSetting?.sardineClientId || "",
        sardineApiKey: organizationComplianceSetting?.sardineApiKey || "",
        middeskApiKey: organizationComplianceSetting?.middeskApiKey || "",
        userOnboardingEnabled: [
          organizationComplianceSetting?.userOnboardingEnabled,
        ],
        transactionMonitoringEnabled: [
          organizationComplianceSetting?.transactionMonitoringEnabled,
        ],
        autoFeedbackOnReturns: [
          organizationComplianceSetting?.autoFeedbackOnReturns,
        ],
        maxAutoApproveScore:
          organizationComplianceSetting?.maxAutoApproveScore || null,
        minAutoDenyScore:
          organizationComplianceSetting?.minAutoDenyScore || null,
      });
    } else {
      setInitialFormValues(INITIAL_FORM_VALUES);
    }
  }, [organizationComplianceSetting]);

  const userOnboardingEnabledValue = (userOnboardingEnabled: boolean[]) => {
    const uoValueLength = userOnboardingEnabled?.length;
    const isUserOnboardingEnabled =
      uoValueLength > 0 ? userOnboardingEnabled[uoValueLength - 1] : false;
    return isUserOnboardingEnabled;
  };

  const transactionMonitoringEnabledValue = (
    transactionMonitoringEnabled: boolean[],
  ) => {
    const tmValueLength = transactionMonitoringEnabled?.length;
    const isTransactionMonitoringEnabled =
      tmValueLength > 0
        ? transactionMonitoringEnabled[tmValueLength - 1]
        : false;
    return isTransactionMonitoringEnabled;
  };

  const autoFeedbackOnReturnsValue = (autoFeedbackOnReturns: boolean[]) => {
    const afValueLength = autoFeedbackOnReturns?.length;
    const isAutoFeedbackOnReturns =
      afValueLength > 0 ? autoFeedbackOnReturns[afValueLength - 1] : false;
    return isAutoFeedbackOnReturns;
  };

  const updateComplianceSettings = async (values: FormValues) => {
    const userOnboardingEnabled = userOnboardingEnabledValue(
      values.userOnboardingEnabled,
    );
    const transactionMonitoringEnabled = transactionMonitoringEnabledValue(
      values.transactionMonitoringEnabled,
    );

    const autoFeedbackOnReturns = autoFeedbackOnReturnsValue(
      values.autoFeedbackOnReturns,
    );

    const updateComplianceSettingsInput = {
      organizationId,
      liveMode,
      sardineClientId: values.sardineClientId,
      sardineApiKey: values.sardineApiKey,
      middeskApiKey: values.middeskApiKey,
      userOnboardingEnabled,
      transactionMonitoringEnabled,
      autoFeedbackOnReturns,
      maxAutoApproveScore: values.maxAutoApproveScore,
      minAutoDenyScore: values.minAutoDenyScore,
    };

    const response = await adminUpdateOrganizationComplianceSettings({
      variables: {
        input: {
          input: updateComplianceSettingsInput,
        },
      },
    });

    if (response?.data?.adminUpdateOrganizationComplianceSetting?.errors) {
      dispatchError("Sorry, but something went wrong.");
    } else {
      dispatchSuccess("The organization settings were updated successfully.");
    }
  };

  const validate = (values: FormValues) => {
    let errors: FormikErrors<FormValues> = {};
    const userOnboardingEnabled = userOnboardingEnabledValue(
      values.userOnboardingEnabled,
    );
    const transactionMonitoringEnabled = transactionMonitoringEnabledValue(
      values.transactionMonitoringEnabled,
    );

    if ((userOnboardingEnabled || transactionMonitoringEnabled) && liveMode) {
      if (values.sardineApiKey === "") {
        errors.sardineApiKey = "This field is required";
      }
      if (values.sardineClientId === "") {
        errors.sardineClientId = "This field is required";
      }
    }

    if (userOnboardingEnabled && !transactionMonitoringEnabled && liveMode) {
      if (
        values.sardineApiKey === "" &&
        values.sardineClientId === "" &&
        values.middeskApiKey !== ""
      ) {
        errors = {};
      }
    }

    return errors;
  };

  const onSelect = useCallback(
    (value) => {
      setLiveMode(value === "true");

      const parsedQueryString = parse(window.location.search);
      const newQuery = {
        ...parsedQueryString,
        liveMode: value === "true",
      };

      refetch({
        liveMode: value === "true",
      })
        .then(() => {
          window.history.replaceState(null, "", `?${stringify(newQuery)}`);
        })
        .catch(() => {});
    },
    [setLiveMode, refetch],
  );

  return (
    <>
      <SelectGroup
        label="Account Type"
        selectClasses="w-1/4"
        onChange={onSelect}
        value={liveMode.toString()}
        selectOptions={ACCOUNT_TYPE_OPTIONS}
      />
      <Formik
        initialValues={initialFormValues}
        onSubmit={updateComplianceSettings}
        validate={validate}
        validateOnMount
        enableReinitialize
      >
        {({ isSubmitting }) => (
          <Form className="w-1/2">
            {liveMode && (
              <>
                <FieldGroup>
                  <Label
                    id="sardineClientId"
                    helpText="Required for KYC and Transaction Monitoring Activation"
                  >
                    Sardine Client ID
                  </Label>
                  <Field
                    id="sardineClientId"
                    name="sardineClientId"
                    component={FormikInputField}
                  />
                  <FormikErrorMessage name="sardineClientId" />
                </FieldGroup>
                <FieldGroup>
                  <Label
                    id="sardineApiKey"
                    helpText="Required for KYC and Transaction Monitoring Activation"
                  >
                    Sardine API Key
                  </Label>
                  <Field
                    id="sardineApiKey"
                    name="sardineApiKey"
                    component={FormikInputField}
                  />
                  <FormikErrorMessage name="sardineApiKey" />
                </FieldGroup>
                <FieldGroup>
                  <Label
                    id="middeskApiKey"
                    helpText="Required for KYB Activation"
                  >
                    Middesk API Key
                  </Label>
                  <Field
                    id="middeskApiKey"
                    name="middeskApiKey"
                    component={FormikInputField}
                  />
                  <FormikErrorMessage name="middeskApiKey" />
                </FieldGroup>
              </>
            )}
            <FieldGroup>
              <div
                className={`flex flex-1 items-center gap-1 ${
                  !liveMode ? "mt-4" : ""
                }`}
              >
                <div className="mb-2">
                  <Field
                    id="userOnboardingEnabled"
                    type="checkbox"
                    name="userOnboardingEnabled"
                    value
                    component={FormikCheckboxField}
                  />
                </div>
                <Label id="userOnboardingEnabled">Enable User Onboarding</Label>
                <FormikErrorMessage name="userOnboardingEnabled" />
              </div>
              <div className="flex flex-1 items-center gap-1">
                <div className="mb-2">
                  <Field
                    id="transactionMonitoringEnabled"
                    type="checkbox"
                    name="transactionMonitoringEnabled"
                    value
                    component={FormikCheckboxField}
                  />
                </div>
                <Label id="transactionMonitoringEnabled">
                  Enable Transaction Monitoring
                </Label>
                <FormikErrorMessage name="transactionMonitoringEnabled" />
              </div>
              <div className="flex flex-1 items-center gap-1">
                <div className="mb-2">
                  <Field
                    id="autoFeedbackOnReturns"
                    type="checkbox"
                    name="autoFeedbackOnReturns"
                    value
                    component={FormikCheckboxField}
                  />
                </div>
                <Label id="autoFeedbackOnReturns">
                  Automatically Submit Decision Feedback on ACH Returns
                </Label>
                <FormikErrorMessage name="autoFeedbackOnReturns" />
              </div>
            </FieldGroup>
            <FieldGroup>
              <Label
                id="maxAutoApproveScore"
                helpText="Disables auto-approval when set to None."
              >
                Maximum Auto-approve Score
              </Label>
              <Field
                id="maxAutoApproveScore"
                type="select"
                name="maxAutoApproveScore"
                value
                component={FormikSelectField}
                options={decisionScoreOptions}
              />
              <FormikErrorMessage name="maxAutoApproveScore" />
            </FieldGroup>
            <FieldGroup>
              <Label
                id="minAutoDenyScore"
                helpText="Disables auto-denial when set to None."
              >
                Minimum Auto-deny Score
              </Label>
              <Field
                id="minAutoDenyScore"
                type="select"
                name="minAutoDenyScore"
                value
                component={FormikSelectField}
                options={decisionScoreOptions}
              />
              <FormikErrorMessage name="minAutoDenyScore" />
            </FieldGroup>
            <Button buttonType="primary" isSubmit disabled={isSubmitting}>
              Update
            </Button>
          </Form>
        )}
      </Formik>
    </>
  );
}

export default UpdateComplianceSettingsForm;
