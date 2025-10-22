import React, { useEffect } from "react";
import { Field, useFormikContext } from "formik";
import FormikAsyncSelectField from "./FormikAsyncSelectField";
import { useLedgerAccountsSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../utilities/useErrorBanner";
import type { AdditionalProps } from "~/common/ui-components";

interface FormikLedgerAccountAsyncSelectProps {
  name?: string;
  ledgerId: string;
}

const PAGE_SIZE = 25;
const LOADING_FAILED_ERROR_MSG = "Error loading ledger account data.";

export default function FormikLedgerAccountAsyncSelect({
  name = "ledgerAccount",
  ledgerId,
}: FormikLedgerAccountAsyncSelectProps) {
  const formik = useFormikContext();
  const { setFieldValue } = formik;
  useEffect(() => {
    void setFieldValue(name, "");
  }, [setFieldValue, ledgerId, name]);

  const flashError = useErrorBanner();
  const [getLedgerAccounts] = useLedgerAccountsSelectLazyQuery();

  const loadOptions = async (
    inputValue: string,
    _loadedOptions,
    additionalProps: AdditionalProps,
  ) =>
    new Promise((resolve, reject) => {
      getLedgerAccounts({
        variables: {
          ledgerId,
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

          const ledgerAccountsOptions = data.ledgerAccounts.edges.map(
            ({ node }) => ({
              label: node.name,
              value: node.id,
            }),
          );

          resolve({
            options: ledgerAccountsOptions,
            hasMore: data?.ledgerAccounts.pageInfo.hasNextPage,
            additional: {
              afterCursor: data?.ledgerAccounts.pageInfo.endCursor ?? null,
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
      name={name}
      component={FormikAsyncSelectField}
      loadOptions={loadOptions}
      placeholder="Select an account"
      key={ledgerId} // forces re-mount so accounts refresh when ledger changes
    />
  );
}
