import React from "react";
import { Field } from "formik";
import FormikAsyncSelectField from "./FormikAsyncSelectField";
import { useLedgerSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../utilities/useErrorBanner";

type AdditionalProps = {
  page?: number;
  afterCursor?: string;
};

const PAGE_SIZE = 25;
const LOADING_FAILED_ERROR_MSG = "Error loading ledger data.";

export default function FormikLedgerAsyncSelect() {
  const flashError = useErrorBanner();
  const [getLedgers] = useLedgerSelectLazyQuery();

  const loadOptions = async (
    inputValue: string,
    _loadedOptions,
    additionalProps: AdditionalProps,
  ) =>
    new Promise((resolve, reject) => {
      getLedgers({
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

          const ledgersOptions = data.ledgers.edges.map(({ node }) => ({
            label: node.name,
            value: node.id,
          }));

          resolve({
            options: ledgersOptions,
            hasMore: data?.ledgers.pageInfo.hasNextPage,
            additional: {
              afterCursor: data?.ledgers.pageInfo.endCursor ?? null,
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
      name="ledger"
      component={FormikAsyncSelectField}
      loadOptions={loadOptions}
      placeholder="Select a ledger"
    />
  );
}
