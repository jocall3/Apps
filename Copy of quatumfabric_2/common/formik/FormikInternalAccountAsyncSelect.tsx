import React from "react";
import { Field } from "formik";
import { useInternalAccountsAsyncSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";
import FormikAsyncSelectField from "./FormikAsyncSelectField";
import useErrorBanner from "../utilities/useErrorBanner";

export type InternalAccountOption = {
  label: string;
  value: string;
};

type AdditionalProps = {
  page?: number;
  afterCursor?: string;
};

const PAGE_SIZE = 25;
const FIELD_ID = "internalAccount";
const FIELD_NAME = "internalAccount";
const LOADING_FAILED_ERROR_MSG = "Error loading internal account data.";

function FormikInternalAccountAsyncSelect() {
  const flashError = useErrorBanner();
  const [getInternalAccounts] = useInternalAccountsAsyncSelectLazyQuery();

  const loadOptions = async (
    inputValue: string,
    _loadedOptions,
    additionalProps: AdditionalProps,
  ) =>
    new Promise((resolve, reject) => {
      getInternalAccounts({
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

          const internalAccountOptions: InternalAccountOption[] =
            data.internalAccounts.edges.map(({ node }) => ({
              label: node.longName,
              value: node.id,
            }));

          resolve({
            options: internalAccountOptions,
            hasMore: data.internalAccounts.pageInfo.hasNextPage,
            additional: {
              afterCursor: data.internalAccounts.pageInfo.endCursor,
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

export default FormikInternalAccountAsyncSelect;
