import React, { useState } from "react";
import { ErrorMessage, Field, Form, Formik } from "formik";
import {
  MTEnv,
  useMTUserOnboarding,
} from "@modern-treasury/user-onboarding-react";
import {
  useCreateDemoUserOnboardingMutation,
  useUserOnboardingDemoQuery,
} from "../../../generated/dashboard/graphqlSchema";
import FormikInputField from "../../../common/formik/FormikInputField";
import {
  Drawer,
  Button,
  ExpandableCard,
  Label,
} from "../../../common/ui-components";
import APIKeysHome from "../APIKeysHome";
import DecisionView from "./DecisionView";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

function MTUserOnboardingDemo() {
  const [apiKey, setApiKey] = useState("");
  const [userOnboardingId, setUserOnboardingId] = useState("");
  const [env, setEnv] = useState(MTEnv.PROD);

  const [createDemoUserOnboarding] = useCreateDemoUserOnboardingMutation();
  const [hasSuccess, setHasSuccess] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [hasCancel, setHasCancel] = useState(false);
  const [errorMessage, dispatchError] = useState({});

  const { data, refetch } = useUserOnboardingDemoQuery({
    variables: {
      id: userOnboardingId,
    },
    skip: userOnboardingId === "",
  });

  const options = {
    env,
    onSuccess: () => {
      setHasSuccess(true);
    },
    onError: (error: Record<string, unknown>) => {
      setHasError(true);
      dispatchError(error);
    },
    onCancel: () => {
      setHasCancel(true);
    },
  };

  const [, , open] = useMTUserOnboarding(options);

  const startUserOnboarding = () => {
    open(userOnboardingId);
  };

  const createUserOnboarding = async (apiKeyValue: string) => {
    if (window.location.hostname === "demo.moderntreasury.com") {
      setEnv(MTEnv.DEMO);
    } else if (window.location.hostname === "localhost") {
      setEnv(MTEnv.DEV);
    }
    const createDemoUserOnboardingInput = {
      apiKey: apiKeyValue,
    };
    try {
      const response = await createDemoUserOnboarding({
        variables: {
          input: createDemoUserOnboardingInput,
        },
      });

      const userOnboarding = response?.data?.createDemoUserOnboarding;
      setUserOnboardingId(userOnboarding?.id ?? "");
      return userOnboarding?.id;
    } catch (error) {
      dispatchError("Something went wrong.");
      return error;
    }
  };

  const updateApiKeyValue = (values: { apiKey: string }) => {
    setApiKey(values.apiKey);
  };

  const refresh = () => {
    refetch({
      id: userOnboardingId,
    }).catch((decisionQueryError) => {
      dispatchError(decisionQueryError as string);
    });
  };

  const decisionId = data?.userOnboarding?.decision?.id;

  const renderUserOnboardingMessage = () => {
    let message = "";
    switch (true) {
      case hasCancel:
        message = "The User Onboarding flow was cancelled.";
        break;
      case hasSuccess:
        message = "The User Onboarding flow was succesfully submitted.";
        break;
      case hasError:
        message = `Something went wrong. Error: ${JSON.stringify(
          errorMessage,
        )}`;
        break;
      default:
        break;
    }

    return message;
  };

  return (
    <PageHeader title="User Onboarding Demo">
      <ExpandableCard
        heading="Step 1:  Retrieve an API Key"
        className="h-fit max-h-fit w-1/2 items-center"
      >
        <div className="h-full w-full border-t border-t-gray-200 p-4">
          <div className="pt-4">
            <Formik
              initialValues={{ apiKey: "" }}
              onSubmit={(values: { apiKey: string }, { setSubmitting }) => {
                updateApiKeyValue(values);
                setSubmitting(false);
              }}
            >
              {({ isSubmitting }) => (
                <Form>
                  <Label className="py-1">API Key</Label>
                  <Field
                    name="apiKey"
                    placeholder="API Key"
                    component={FormikInputField}
                  />
                  <Button
                    buttonType="primary"
                    isSubmit
                    disabled={isSubmitting}
                    className="mb-6 mt-4"
                  >
                    Set API Key
                  </Button>
                  <ErrorMessage
                    name="createDemoUserOnboarding"
                    component="span"
                    className="error-message"
                  />
                </Form>
              )}
            </Formik>
          </div>
          <div className="flex w-full flex-row-reverse">
            <Drawer trigger={<Button buttonType="text">View API Keys</Button>}>
              <APIKeysHome />
            </Drawer>
          </div>
        </div>
      </ExpandableCard>
      <ExpandableCard
        heading="Step 2:  Create a User Onboarding"
        className="h-48 max-h-fit w-1/2 items-center"
      >
        <div className="h-full w-full  border-t border-t-gray-200 p-4">
          <Button
            buttonType="primary"
            className="mb-4 mt-2"
            disabled={apiKey === ""}
            onClick={() => {
              void createUserOnboarding(apiKey);
            }}
          >
            Create User Onboarding
          </Button>
          <code className="border-muted mt-10 rounded-md border-2 bg-background-light p-1 px-2 text-left">
            {userOnboardingId === ""
              ? "No User Onboarding Generated"
              : `User Onboarding ID: ${userOnboardingId}`}
          </code>
        </div>
      </ExpandableCard>
      <ExpandableCard
        heading="Step 3: Open User Onboarding"
        className="h-fit w-1/2 items-center"
      >
        <div className="h-full w-full  border-t border-t-gray-200 p-4">
          <Button
            buttonType="primary"
            disabled={userOnboardingId === ""}
            onClick={startUserOnboarding}
          >
            Start User Onboarding Flow
          </Button>
          <p className="py-4">{renderUserOnboardingMessage()}</p>
          <div className="flex w-full flex-row-reverse">
            {decisionId === undefined ? (
              <Button
                buttonType="text"
                disabled={userOnboardingId === ""}
                onClick={() => {
                  refresh();
                }}
              >
                Refresh
              </Button>
            ) : (
              <Drawer
                trigger={
                  <Button buttonType="text" disabled={userOnboardingId === ""}>
                    View Results
                  </Button>
                }
              >
                <DecisionView
                  match={{
                    params: {
                      decisionId,
                    },
                  }}
                />
              </Drawer>
            )}
          </div>
        </div>
      </ExpandableCard>
    </PageHeader>
  );
}

export default MTUserOnboardingDemo;
