import React from "react";
import { Field } from "formik";
import FormikAsyncSelectField from "./FormikAsyncSelectField";
import useErrorBanner from "../utilities/useErrorBanner";
import { useFlowAliasAsyncSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";

export type FlowAliasOption = {
  label: string;
  value: string;
};

type AdditionalProps = {
  page?: number;
  afterCursor?: string;
};

const PAGE_SIZE = 25;
const FIELD_ID = "flowAlias";
const FIELD_NAME = "flowAlias";
const LOADING_FAILED_ERROR_MSG = "Error loading flow data.";

function FormikFlowAliasAsyncSelect() {
  const flashError = useErrorBanner();
  const [getFlows] = useFlowAliasAsyncSelectLazyQuery();

  const loadOptions = async (
    inputValue: string,
    _loadedOptions,
    additionalProps: AdditionalProps,
  ) =>
    new Promise((resolve, reject) => {
      getFlows({
        variables: {
          first: PAGE_SIZE,
          name: inputValue,
          after: additionalProps?.afterCursor,
        },
      })
        .then(({ data }) => {
          if (!data) {
            flashError(LOADING_FAILED_ERROR_MSG);
            reject();
            return;
          }

          const flowAliasOptions: FlowAliasOption[] = data.flows.edges.map(
            ({ node }) => ({
              label: node.name,
              value: node.flowAlias,
            }),
          );

          resolve({
            options: flowAliasOptions,
            hasMore: data?.flows.pageInfo.hasNextPage,
            additional: {
              afterCursor: data?.flows.pageInfo.endCursor ?? null,
            },
          });
        })
        .catch((e) => {
          flashError(LOADING_FAILED_ERROR_MSG);
          reject(e);
        });
    });

  return (
    <Field
      id={FIELD_ID}
      name={FIELD_NAME}
      component={FormikAsyncSelectField}
      loadOptions={loadOptions}
    />
  );
}

export default FormikFlowAliasAsyncSelect;
