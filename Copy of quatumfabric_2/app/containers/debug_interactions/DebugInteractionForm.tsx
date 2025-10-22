import { Formik } from "formik";
import React, { useState } from "react";
import { useApolloClient } from "@apollo/client";
import { v4 as uuidv4 } from "uuid";
import { toFlexibleInput } from "~/common/formik/flexible_form/flexibleFormUtils";
import { PageHeader } from "~/common/ui-components";
import {
  useDebugInteractionsQuery,
  useRunDebugInteractionMutation,
} from "~/generated/dashboard/graphqlSchema";
import { useURLState } from "~/common/utilities/useURLState";
import { FormValues } from "./types";
import DebugInteractionLayout from "./DebugInteractionLayout";

export default function DebugInteractionForm() {
  const [urlParams, setUrlParams] = useURLState({
    initialState: { interaction_id: "" },
  });

  const client = useApolloClient();

  const interactionId = urlParams.interaction_id;

  const queryResult = useDebugInteractionsQuery();
  const [runDebugInteraction, { loading: running }] =
    useRunDebugInteractionMutation();

  const [runResult, setRunResult] = useState<string>();

  const onFormikSubmit = async (values: FormValues) => {
    if (
      !values.interaction_id ||
      !values.cell ||
      !queryResult?.data?.debugInteractions
    ) {
      return;
    }

    const selectedInteraction = queryResult.data.debugInteractions.find(
      (interaction) => interaction.interactionId === values.interaction_id,
    );

    if (!selectedInteraction) {
      return;
    }

    try {
      const result = await runDebugInteraction({
        variables: {
          input: {
            executionId: uuidv4(),
            interactionId: values.interaction_id,
            cell: values.cell,
            arguments: toFlexibleInput(
              values.arguments,
              selectedInteraction.parameters || undefined,
            ),
          },
        },
      });
      if (result.errors) {
        setRunResult(result.errors.toString());
      } else if (result.data?.runDebugInteraction?.result) {
        setRunResult(result.data?.runDebugInteraction?.result);
      }
      void client.refetchQueries({
        include: ["DebugInteractionExecutions"],
      });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setRunResult(err.message);
      }
      void client.refetchQueries({
        include: ["DebugInteractionExecutions"],
      });
      throw err;
    }
  };

  return (
    <PageHeader title="Run Debug Interactions" hideBreadCrumbs>
      <Formik<FormValues>
        onSubmit={onFormikSubmit}
        initialValues={{ interaction_id: interactionId }}
      >
        <DebugInteractionLayout
          interactionQueryResult={queryResult}
          setUrlParams={setUrlParams}
          runResult={runResult}
          running={running}
        />
      </Formik>
    </PageHeader>
  );
}
