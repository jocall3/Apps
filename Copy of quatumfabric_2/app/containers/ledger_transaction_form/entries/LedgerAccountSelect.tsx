import React, { useState } from "react";
import { FormikErrors } from "formik";
import { AsyncPaginate } from "react-select-async-paginate";
import { components } from "react-select";
import colors from "~/common/styles/colors";
import Icon, { type IconProps } from "~/common/ui-components/Icon/Icon";
import { DEFAULT_STYLES } from "~/common/ui-components/AsyncSelectField/AsyncSelectField";
import { conditionalRemove } from "../utilities";
import {
  FormValues,
  LedgerEntry,
  EntryPair,
} from "../../../constants/ledger_transaction_form";
import { useLedgerAccountSelectQuery } from "../../../../generated/dashboard/graphqlSchema";

interface LedgerAccountDetails {
  id: string;
  name: string;
  currency: string;
  currencyExponent: number;
}

type SelectOption = {
  label: string;
  value: LedgerAccountDetails;
};

type AccountSelectOption = {
  label: string;
  value: LedgerAccountDetails;
};

interface AccountSelectProps {
  ledgerId: string;
  ledgerEntryKey: string;
  ledgerEntries: Array<LedgerEntry>;
  index: number;
  setFieldValue: (
    field: string,
    value: string | number,
    shouldValidate?: boolean,
  ) => Promise<void | FormikErrors<FormValues>>;
  setEntryCurrencySum: React.Dispatch<
    React.SetStateAction<Record<string, EntryPair>>
  >;
  entryCurrencySum: Record<string, EntryPair>;
  disabled?: boolean;
}

const formatAccountOption = (ledgerAccount: {
  id: string;
  name: string;
  currency: string;
  currencyExponent?: number | null;
}): AccountSelectOption => ({
  label: ledgerAccount.name,
  value: {
    id: ledgerAccount.id,
    name: ledgerAccount.name,
    currency: ledgerAccount.currency,
    currencyExponent: ledgerAccount.currencyExponent ?? 2,
  },
});

interface DropdownIndicatorProps {
  selectProps: {
    iconName: IconProps["iconName"];
    iconSize: IconProps["size"];
    iconColor: IconProps["color"];
  };
}

// up down chevron for select field
function DropdownIndicator(props: DropdownIndicatorProps) {
  const {
    selectProps: { iconName, iconSize, iconColor },
  } = props;
  return (
    <components.DropdownIndicator {...props}>
      <Icon iconName={iconName} size={iconSize} color={iconColor} />
    </components.DropdownIndicator>
  );
}

// hide the indicator separator that comes default with react-select
function IndicatorSeparator({
  innerProps,
}: {
  innerProps: Record<string, unknown>;
}) {
  return <span className="hidden" {...innerProps} />;
}

export const STYLES = {
  control: (provided, state: { isDisabled: boolean }): unknown => ({
    ...provided,
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    minHeight: "32px",
    borderRadius: "2px",
    transition: "none",
    maxWidth: "80%",
  }),
  ...DEFAULT_STYLES.option,
};

function AccountSelect({
  ledgerId,
  ledgerEntryKey,
  ledgerEntries,
  index,
  setFieldValue,
  setEntryCurrencySum,
  entryCurrencySum,
  disabled,
}: AccountSelectProps) {
  const haveLedgerEntry = index in ledgerEntries;
  const ledgerAccountId = haveLedgerEntry
    ? ledgerEntries[index].ledgerAccountId
    : "";
  const ledgerAccountName = haveLedgerEntry ? ledgerEntries[index].name : "";
  const currency = haveLedgerEntry ? ledgerEntries[index].currency : "";
  const currencyExponent = haveLedgerEntry
    ? ledgerEntries[index].currencyExponent
    : 2;

  const { refetch } = useLedgerAccountSelectQuery({
    skip: true,
  });
  const [oldInputValue, setOldInputValue] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [nextSearchCursor, setNextSearchCursor] = useState<string | null>(null);
  const [accountOptions, setAccountOptions] = useState<
    Array<AccountSelectOption>
  >([]);

  const loadOptions = (inputValue: string) =>
    new Promise((resolve, reject) => {
      const scrollingCursor = inputValue ? null : nextCursor;
      refetch({
        id: ledgerId,
        first: 25,
        after:
          inputValue &&
          // This query is loading the next 25 accounts from the same search
          inputValue === oldInputValue
            ? nextSearchCursor
            : // This query is a fresh search if it has an input value, or due to scrolling if not
              scrollingCursor,
        name: inputValue,
        accountId: ledgerAccountId || "",
      })
        .then(({ data }) => {
          // Create account options, cache the account name as well
          const newAccountOptions = [
            ...data.ledgerAccounts.edges.map((edge) =>
              formatAccountOption(edge.node),
            ),
          ];

          // If we have an initial selection, add the account to the list if it doesn't already exist
          if (
            data.ledgerAccount &&
            ![...accountOptions, ...newAccountOptions].find(
              (o) => o.value.id === ledgerAccountId,
            )
          ) {
            newAccountOptions.push(formatAccountOption(data.ledgerAccount));
          }

          // Cache the options
          setAccountOptions([...newAccountOptions, ...accountOptions]);
          // If the results are from a search then save next cursor for the following graphql query
          if (inputValue) {
            if (inputValue !== oldInputValue) setOldInputValue(inputValue);
            setNextSearchCursor(
              data?.ledgerAccounts.pageInfo.endCursor ?? null,
            );
          } else {
            // Clear search cursor
            setNextSearchCursor(null);
            // The results are from scrolling so, save next cursor for the following graphql query
            setNextCursor(data.ledgerAccounts.pageInfo.endCursor ?? null);
          }

          const reactSelectOptions: Array<{
            label: string;
            options: Array<SelectOption | AccountSelectOption>;
          }> = [{ label: "Accounts", options: newAccountOptions }];

          // Return the options to react-select
          resolve({
            hasMore: data.ledgerAccounts.pageInfo.hasNextPage,
            options: reactSelectOptions,
          });
        })
        .catch((e) => reject(e));
    });

  // Search through the cached options to get the corresponding label
  let selectValue: SelectOption = {
    value: {
      id: ledgerAccountId,
      name: ledgerAccountName,
      currency,
      currencyExponent,
    },
    label: ledgerAccountName,
  };
  const options: Array<SelectOption | AccountSelectOption> = [
    ...accountOptions,
  ];
  const option = options.find((o) => o.value.id === ledgerAccountId);
  if (option) {
    selectValue = {
      value: option.value,
      label: option.label,
    };
  }
  return (
    <AsyncPaginate
      defaultOptions
      loadOptions={loadOptions}
      onChange={(op: { label: string; value: LedgerEntry }, action: string) => {
        if (action) {
          const ledgerAccountDetails = op.value as LedgerAccountDetails;
          void setFieldValue(
            `${ledgerEntryKey}[${index}].ledgerAccountId`,
            ledgerAccountDetails.id,
          );
          void setFieldValue(
            `${ledgerEntryKey}[${index}].name`,
            ledgerAccountDetails.name,
          );
          void setFieldValue(
            `${ledgerEntryKey}[${index}].currency`,
            ledgerAccountDetails.currency,
          );
          void setFieldValue(
            `${ledgerEntryKey}[${index}].currencyExponent`,
            ledgerAccountDetails.currencyExponent,
          );
          void setFieldValue(`${ledgerEntryKey}[${index}].direction`, "");
          void setFieldValue(`${ledgerEntryKey}[${index}].amount`, NaN);

          conditionalRemove(
            setEntryCurrencySum,
            entryCurrencySum,
            ledgerEntries,
            index,
          );
        }
      }}
      value={selectValue ?? undefined}
      name={`${ledgerEntryKey}[${index}].account`}
      aria-label={`${ledgerEntryKey}[${index}].account`}
      components={{
        DropdownIndicator,
        IndicatorSeparator,
      }}
      classNamePrefix="react-select"
      className="react-select-container flex-1 break-words"
      iconColor={colors.gray["500"]}
      iconName="chevron_down"
      iconSize="s"
      isDisabled={disabled}
      additional={{ page: 1 }}
      debounceTimeout={300}
      isMulti={false}
      styles={STYLES}
    />
  );
}

export default AccountSelect;
