import React, { useState } from "react";
import {
  connect,
  ErrorMessage,
  Field,
  useField,
  useFormikContext,
} from "formik";
import {
  Accounting__LedgerSyncEnum,
  useAccountingLedgerEntitiesSelectQuery,
} from "../../../generated/dashboard/graphqlSchema";
import { FormValues } from "../../constants/payment_order_form";
import { AsyncSelectField } from "../../../common/ui-components";

interface AccountingClassProps {
  id: string;
  name: string;
  placeholder?: string;
  className?: string;
  classNamePrefix?: string;
  iconColor?: string;
  iconName?: string;
  iconSize?: string;
  validate?: (value: string) => string;
  invalid?: boolean;
  accountingLedgerClassId?: string;
  isClearable?: boolean;
}

interface ILoadedOptions {
  label: string;
  value: string;
  classification: string;
}

function AccountingClassSelect({
  id,
  name,
  placeholder,
  className,
  classNamePrefix,
  iconColor,
  iconName,
  iconSize,
  validate,
  invalid,
  accountingLedgerClassId,
  isClearable = false,
}: AccountingClassProps) {
  const [field] = useField(name);
  const { setFieldValue } = useFormikContext<FormValues>();
  const ledgerEntityId = (field?.value as string) || accountingLedgerClassId;
  const { refetch } = useAccountingLedgerEntitiesSelectQuery({
    skip: true,
  });

  // State used for category pagination
  const [initialFetch, setInitialFetch] = useState<boolean>(true);
  const [oldInputValue, setOldInputValue] = useState<string | null>(null);
  const [selectValue, setSelectValue] = useState<Record<
    string,
    string | undefined | null
  > | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [nextSearchCursor, setNextSearchCursor] = useState<string | null>(null);

  const loadOptions = (
    inputValue: string,
    loadedOptions: Array<ILoadedOptions>,
  ) =>
    new Promise((resolve, reject) => {
      refetch({
        first: 25,
        after:
          // eslint-disable-next-line no-nested-ternary
          inputValue &&
          // This query is loading the next 25 classes from the same search
          inputValue === oldInputValue
            ? nextSearchCursor
            : // This query is a fresh search if it has an input value, or due to scrolling if not
            inputValue
            ? null
            : nextCursor,
        ledgerEntityName: inputValue,
        ledgerSyncType: Accounting__LedgerSyncEnum.LedgerClass,
        ledgerEntityId: ledgerEntityId || "",
        initialFetch,
      })
        .then(({ data }) => {
          // Make new class options from the returned data
          const uncleanNewClassOptions =
            data.accountingLedgerEntities.edges.map(({ node }) => ({
              label: node.name,
              value: node.id,
            }));

          // If the form has a class value, set it to be the default and
          // add it to the initial options if not already present
          if (initialFetch && data?.accountingLedgerEntity?.id) {
            const existingOption = {
              label: data.accountingLedgerEntity.name,
              value: data.accountingLedgerEntity.id,
            };

            if (
              !uncleanNewClassOptions.find(
                (o) => o.value === data.accountingLedgerEntity?.id,
              )
            ) {
              uncleanNewClassOptions.push(existingOption);
            }

            setSelectValue(existingOption);
          }

          // Filter out classes that are already present
          const cleanNewClassOptions = uncleanNewClassOptions
            .filter(
              ({ value }) =>
                !loadedOptions.find(
                  ({ value: existingValue }) => existingValue === value,
                ),
            )
            .sort((a, b) => {
              if (!a.label || !b.label) {
                return 0;
              }

              return a.label.localeCompare(b.label);
            });

          // If the results are from a search then save next cursor for the following graphql query
          if (inputValue) {
            if (inputValue !== oldInputValue) setOldInputValue(inputValue);
            setNextSearchCursor(
              data.accountingLedgerEntities.pageInfo.endCursor ?? null,
            );
          } else {
            // Clear search cursor
            setNextSearchCursor(null);
            // The results are from scrolling so, save the cursor for the following graphql query
            setNextCursor(
              data.accountingLedgerEntities.pageInfo.endCursor ?? null,
            );
          }

          // Initial fetch completed
          if (initialFetch) setInitialFetch(false);

          // Return the options
          resolve({
            hasMore: data.accountingLedgerEntities.pageInfo.hasNextPage,
            options: cleanNewClassOptions,
          });
        })
        .catch((error) => reject(error));
    });

  const handleChange = (c: Record<string, string> | null) => {
    setSelectValue(c);
    void setFieldValue(name, c ? c.value : "");
  };

  return (
    <div className="flex flex-col">
      <Field
        id={id}
        name={name}
        isGrouped
        isClearable={isClearable}
        noFormGroup
        defaultOptions
        loadOptions={loadOptions}
        handleChange={handleChange}
        component={AsyncSelectField}
        selectValue={selectValue}
        placeholder={placeholder}
        classNamePrefix={classNamePrefix}
        className={className}
        iconColor={iconColor}
        iconName={iconName}
        iconSize={iconSize}
        validate={validate}
        invalid={invalid}
      />
      <ErrorMessage
        name={name}
        component="span"
        className="mt-1 text-xs text-text-critical"
      />
    </div>
  );
}

export default connect(AccountingClassSelect);
