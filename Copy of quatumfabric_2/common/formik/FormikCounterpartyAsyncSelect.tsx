import React from "react";
import { Field } from "formik";
import { useCounterpartiesAsyncSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";
import FormikAsyncSelectField from "./FormikAsyncSelectField";
import useErrorBanner from "../utilities/useErrorBanner";

export type CounterpartyOption = {
  label: string;
  value: string;
};

type AdditionalProps = {
  page?: number;
  afterCursor?: string;
};

const PAGE_SIZE = 25;
const FIELD_ID = "counterparty";
const FIELD_NAME = "counterparty";
const LOADING_FAILED_ERROR_MSG = "Error loading counterparty data.";

interface FormikCounterpartyAsyncSelectProps {
  customOptions?: CounterpartyOption[];
}

function FormikCounterpartyAsyncSelect({
  customOptions = [],
}: FormikCounterpartyAsyncSelectProps) {
  const flashError = useErrorBanner();
  const [getCounterparties] = useCounterpartiesAsyncSelectLazyQuery();

  const loadOptions = async (
    inputValue: string,
    _loadedOptions,
    additionalProps: AdditionalProps,
  ) =>
    new Promise((resolve, reject) => {
      getCounterparties({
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

          const counterpartyOptions: CounterpartyOption[] =
            data.counterparties.edges.map(({ node }) => ({
              label: node.name,
              value: node.id,
            }));

          resolve({
            options: [...customOptions, ...counterpartyOptions],
            hasMore: data?.counterparties.pageInfo.hasNextPage,
            additional: {
              afterCursor: data?.counterparties.pageInfo.endCursor ?? null,
            },
          });
        })
        .catch((e) => {
          flashError(LOADING_FAILED_ERROR_MSG);
          reject(e);
        });
    });

  return (
    <div data-dd-action-name="counterparty select">
      <Field
        id={FIELD_ID}
        name={FIELD_NAME}
        component={FormikAsyncSelectField}
        loadOptions={loadOptions}
      />
    </div>
  );
}

export default FormikCounterpartyAsyncSelect;
