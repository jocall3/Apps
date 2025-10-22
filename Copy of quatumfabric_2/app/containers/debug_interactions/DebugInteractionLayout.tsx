import { Field, Form, useFormikContext } from "formik";
import React from "react";
import SanitizedHTML from "react-sanitized-html";
import { QueryResult } from "@apollo/client";
import { FormikErrorMessage, FormikSelectField } from "~/common/formik";
import {
  Button,
  FieldGroup,
  FieldsRow,
  FormContainer,
  Label,
  Layout,
  LoadingLine,
} from "~/common/ui-components";
import GraphqlQueryResult from "~/common/ui-components/GraphqlQueryResult/GraphqlQueryResult";
import {
  DebugInteractionsQuery,
  Exact,
} from "~/generated/dashboard/graphqlSchema";
import { OptionType } from "~/common/formik/FormikSelectField";
import InteractionFields, { ALLOWED_TAGS } from "./InteractionFields";
import { FormValues } from "./types";
import { required } from "../../../common/ui-components/validations";
import DebugInteractionExecutionSection from "./DebugInteractionExecutionSection";

interface DebugInteractionLayoutProps {
  interactionQueryResult: QueryResult<
    DebugInteractionsQuery,
    Exact<{ [key: string]: never }>
  >;
  setUrlParams: (state: Record<string, string>) => void;
  runResult?: string;
  running: boolean;
}

export default function DebugInteractionLayout({
  interactionQueryResult,
  setUrlParams,
  runResult,
  running,
}: DebugInteractionLayoutProps) {
  const {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    values: { interaction_id },
    handleSubmit,
    isSubmitting,
    setFieldValue,
    isValid,
    dirty,
  } = useFormikContext<FormValues>();

  return (
    <Layout
      ratio="1/3"
      primaryContent={
        <FormContainer>
          <Form>
            <p className="pb-4">
              Debug interactions make it easy to execute code in live
              environments for debugging and maintenance operations. Guide to
              create a new interaction:{" "}
              <a
                href="https://www.notion.so/moderntreasury/How-To-Add-a-debug-interaction-82113f91366941088c9c566fb41b34e9"
                rel="noreferrer"
                target="_blank"
              >
                Add a debug interaction
              </a>
            </p>
            <GraphqlQueryResult result={interactionQueryResult}>
              {({ data }) => (
                <FieldsRow columns={1}>
                  <FieldGroup>
                    <Label>Interaction Name</Label>
                    <Field
                      id="interaction_id"
                      name="interaction_id"
                      options={data.debugInteractions.map((interaction) => ({
                        value: interaction.interactionId,
                        label: interaction.interactionId,
                      }))}
                      component={FormikSelectField}
                      validate={required}
                      onChange={(option: OptionType | null) => {
                        if (option) {
                          void setFieldValue("interaction_id", option.value);
                          setUrlParams({ interaction_id: option.value });
                        } else {
                          void setFieldValue("interaction_id", null);
                          setUrlParams({});
                        }
                      }}
                    />
                    <FormikErrorMessage name="interaction_id" />
                  </FieldGroup>

                  {interaction_id && (
                    <>
                      <InteractionFields
                        debugInteraction={data.debugInteractions.find(
                          (interaction) =>
                            interaction.interactionId === interaction_id,
                        )}
                      />

                      <Button
                        buttonType="primary"
                        onClick={() => handleSubmit()}
                        disabled={isSubmitting || !isValid || !dirty || running}
                      >
                        Run
                      </Button>
                      {(running || runResult) && (
                        <div>
                          <p className="pb-2 text-xl">Result</p>

                          {running && <LoadingLine />}
                          <SanitizedHTML
                            allowedTags={ALLOWED_TAGS}
                            html={runResult}
                          />
                        </div>
                      )}
                    </>
                  )}
                </FieldsRow>
              )}
            </GraphqlQueryResult>
          </Form>
        </FormContainer>
      }
      secondaryContent={
        interaction_id && (
          <DebugInteractionExecutionSection interactionId={interaction_id} />
        )
      }
    />
  );
}
