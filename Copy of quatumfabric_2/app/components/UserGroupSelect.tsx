import React, { useState } from "react";
import {
  useUserGroupSelectQuery,
  OrganizationUser,
} from "../../generated/dashboard/graphqlSchema";
import { AsyncSelectField } from "../../common/ui-components";

interface UserGroupSelectProps {
  onChange: (
    value?: OrganizationUser & { typename: "OrganizationUser" },
  ) => void;
  placeholder?: string;
  selectValue?: { value: { user: { id: string } }; label: string };
  label?: string;
  disabled?: boolean;
}

// TODO: support optional groups
function UserGroupSelect({
  onChange,
  placeholder,
  selectValue,
  label,
  disabled,
}: UserGroupSelectProps) {
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string | null>(null);

  const { refetch } = useUserGroupSelectQuery({
    skip: true,
  });

  const loadOptions = (newValue: string) =>
    new Promise((resolve, reject) => {
      const cleanedValue = newValue.replace(/,/g, "");
      refetch({
        first: 10,
        after: searchTerm !== cleanedValue ? null : nextCursor,
        searchTerm: cleanedValue,
      })
        .then(({ data: newData }) => {
          const newOrgUsers = newData.organizationUsers.edges.map(
            ({ node }) => node,
          );
          // Save next cursor for the following graphql query
          setNextCursor(newData.organizationUsers.pageInfo.endCursor ?? null);
          setSearchTerm(cleanedValue);

          // Return the options to react-select
          resolve({
            hasMore: newData.organizationUsers.pageInfo.hasNextPage,
            options: newOrgUsers.map((orgUser) => ({
              value: orgUser,
              label: `${orgUser.user.name ?? ""} (${orgUser.user.email})`,
            })),
          });
        })
        .catch((e) => reject(e));
    });

  return (
    <AsyncSelectField
      placeholder={placeholder || "Select User"}
      loadOptions={loadOptions}
      handleChange={(selectedOption: { value }) =>
        onChange(
          selectedOption?.value as OrganizationUser & {
            typename: "OrganizationUser";
          },
        )
      }
      cacheUniq={searchTerm}
      selectValue={selectValue}
      label={label}
      disabled={disabled}
      isClearable
      className="min-w-36"
    />
  );
}

export default UserGroupSelect;
