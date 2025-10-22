import { FormikHelpers, useFormikContext } from "formik";
import React from "react";
import capitalize from "lodash/capitalize";
import {
  Button,
  IndexTable,
  StatusIndicator,
  StatusIndicatorStatuses,
} from "~/common/ui-components";
import GraphqlQueryResult from "~/common/ui-components/GraphqlQueryResult/GraphqlQueryResult";
import {
  DebugInteractionExecutionsQuery,
  useDebugInteractionExecutionsQuery,
} from "~/generated/dashboard/graphqlSchema";
import { FormValues } from "./types";

interface ExecutionResult {
  status: string;
  data: string;
}

function transformData(
  data: DebugInteractionExecutionsQuery,
  formikContext: FormikHelpers<FormValues>,
) {
  const { setFieldValue, validateForm } = formikContext;

  const updateForm = async (
    execution: DebugInteractionExecutionsQuery["debugInteractionExecutions"][0],
  ) => {
    await setFieldValue("cell", execution.selectedCell);
    await setFieldValue("arguments", JSON.parse(execution.arguments));
    await validateForm();
  };

  return data.debugInteractionExecutions.map((execution) => {
    let status = "";
    let result = "";
    if (execution.result) {
      const cellResult = Object.values(
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        JSON.parse(execution.result),
      )?.[0] as ExecutionResult;

      if (cellResult) {
        if (cellResult.status === "completed") {
          status = "complete";
        } else {
          status = cellResult.status;
        }
        result = cellResult.data;
      } else {
        status = "pending";
      }
    }

    return {
      ...execution,
      user_name: execution.user.name,
      arguments: <div>{JSON.stringify(execution.arguments)}</div>,
      result: <div>{JSON.stringify(result)}</div>,
      status: (
        <StatusIndicator
          currentStatus={status as StatusIndicatorStatuses}
          statusDescriptor={capitalize(status)}
          verbose
        />
      ),
      action: (
        <Button
          onClick={() => {
            void updateForm(execution);
          }}
        >
          Prefill args
        </Button>
      ),
    };
  });
}

interface DebugInteractionExecutionSectionProps {
  interactionId: string;
}

export default function DebugInteractionExecutionSection({
  interactionId,
}: DebugInteractionExecutionSectionProps) {
  const queryResult = useDebugInteractionExecutionsQuery({
    variables: { interactionId },
  });

  const formikContext = useFormikContext<FormValues>();

  return (
    <div className="pl-4">
      <p className="pb-4 text-lg">Previous Executions</p>
      <GraphqlQueryResult result={queryResult}>
        {({ data }) => {
          const executions = transformData(data, formikContext);

          return (
            <div>
              <IndexTable
                data={executions}
                dataMapping={{
                  status: "Status",
                  createdAt: "Created At",
                  user_name: "User",
                  selectedCell: "Cell",
                  arguments: "Arguments",
                  result: "Result",
                  action: "Action",
                }}
              />
            </div>
          );
        }}
      </GraphqlQueryResult>
    </div>
  );
}
