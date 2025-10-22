import React, { useState } from "react";
import { useMultiUserSelectLazyQuery } from "../../generated/dashboard/graphqlSchema";
import { AsyncSelectField } from "../../common/ui-components";
import type { SelectValue, SelectAction } from "../../common/ui-components";

interface MultiUserSelectProps {
  onChange: (value: SelectValue | SelectValue[], action: SelectAction) => void;
  selectedUserIds?: string[];
  label?: string;
  disabled?: boolean;
}

function MultiUserSelect({
  onChange,
  selectedUserIds,
  label,
  disabled,
}: MultiUserSelectProps) {
  const [oldInputValue, setOldInputValue] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [nextSearchCursor, setNextSearchCursor] = useState<string | null>(null);
  const [userOptions, setUserOptions] = useState<Array<SelectValue>>([]);

  const [getMultiUserSelectQuery] = useMultiUserSelectLazyQuery();

  const loadOptions = (inputValue: string) =>
    new Promise((resolve, reject) => {
      const cleanedValue = inputValue.replace(/,/g, "");
      const scrollingCursor = cleanedValue ? null : nextCursor;
      getMultiUserSelectQuery({
        variables: {
          first: 10,
          after:
            inputValue &&
            // This query is loading the next 25 users from the same search
            inputValue === oldInputValue
              ? nextSearchCursor
              : // This query is a fresh search if it has an input value, or due to scrolling if not
                scrollingCursor,
          searchTerm: cleanedValue,
          userIds: selectedUserIds || [],
        },
      })
        .then(({ data }) => {
          if (data) {
            const currentValues = userOptions.map((o) => o.value);
            // Create user options
            const newUserOptions = [
              ...data.organizationUsers.edges.map((edge) => ({
                value: edge.node.user.id,
                label: `${edge.node.user.name ?? ""} (${edge.node.user.email})`,
              })),
            ];

            // If we have an initial selection, add the user to the list if it doesn't already exist
            if (data.usersUnpaginated && selectedUserIds) {
              const combinedValues = [...userOptions, ...newUserOptions].map(
                (o) => o.value,
              );
              data.usersUnpaginated
                .filter(
                  (user) =>
                    selectedUserIds?.includes(user.id) &&
                    !combinedValues.includes(user.id),
                )
                .forEach((user) => {
                  newUserOptions.push({
                    value: user.id,
                    label: `${user.name ?? ""} (${user.email})`,
                  });
                });
            }

            // Cache the options
            setUserOptions([
              ...newUserOptions.filter((o) => !currentValues.includes(o.value)),
              ...userOptions,
            ]);
            // If the results are from a search then save next cursor for the following graphql query
            if (inputValue) {
              if (inputValue !== oldInputValue) setOldInputValue(inputValue);
              setNextSearchCursor(
                data.organizationUsers.pageInfo.endCursor ?? null,
              );
            } else {
              // Clear search cursor
              setNextSearchCursor(null);
              // The results are from scrolling so, save next cursor for the following graphql query
              setNextCursor(data.organizationUsers.pageInfo.endCursor ?? null);
            }

            // Return the options to react-select
            resolve({
              hasMore: data.organizationUsers.pageInfo.hasNextPage,
              options: newUserOptions,
            });
          }
        })
        .catch((e) => reject(e));
    });

  const options: Array<SelectValue> = [...userOptions];
  let selectedOptions: SelectValue[] = [];
  if (selectedUserIds && selectedUserIds.length > 0) {
    selectedOptions = options.filter(
      (o) => selectedUserIds?.includes(o.value as string),
    );
  }

  return (
    <AsyncSelectField
      placeholder="Select User"
      name="multi-user-select"
      loadOptions={loadOptions}
      handleChange={onChange}
      selectValue={selectedOptions}
      label={label}
      disabled={disabled}
      isMulti
      isClearable
      defaultOptions
    />
  );
}

export default MultiUserSelect;
