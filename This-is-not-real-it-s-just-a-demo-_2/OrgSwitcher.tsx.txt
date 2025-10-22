import React, { useState } from "react";
import { useDispatch } from "react-redux";
import partition from "lodash/partition";
import { cn } from "~/common/utilities/cn";
import { logOut } from "../actions/sessions";
import {
  ButtonClickEventTypes,
  Clickable,
  Icon,
  Input,
} from "../../common/ui-components";
import Gon from "../../common/utilities/gon";
import { useDispatchContext } from "../MessageProvider";
import { handleLinkClick } from "../../common/utilities/handleLinkClick";

interface OrganizationRowProps {
  selected?: boolean;
  name: string;
  id: string;
}

function OrganizationRow({ selected = false, name, id }: OrganizationRowProps) {
  const onRowClick = (event: ButtonClickEventTypes) => {
    handleLinkClick(`/auth/organizations/${id}`, event);
  };
  const rowId = `org-switcher-row-${id}`;
  return (
    <Clickable id={rowId} onClick={onRowClick}>
      <div
        className={cn(
          "flex items-center rounded-md p-2 hover:bg-mist-700",
          selected ? "bg-mist-700 text-white" : "text-gray-200",
        )}
      >
        <div className="flex w-full justify-between">
          <div
            className={cn(
              "w-40 overflow-hidden overflow-ellipsis whitespace-nowrap font-medium",
              selected ? "w-40" : "w-44",
            )}
          >
            {name}
          </div>
          {selected && (
            <div className={cn(selected ? "text-white" : "text-gray-200")}>
              <Icon
                iconName="done"
                size="s"
                color="currentColor"
                alignment="baseline"
              />
            </div>
          )}
        </div>
      </div>
    </Clickable>
  );
}

const organizationMatchesSearch = (
  organizationName: string,
  searchValue: string,
) => {
  if (!searchValue) {
    return true;
  }
  return organizationName
    .toLocaleLowerCase()
    .includes(searchValue.toLocaleLowerCase());
};

function OrgSwitcher({ onClose }: { onClose: () => void }) {
  const dispatch = useDispatch();
  const [searchValue, setSearchValue] = useState("");
  const { dispatchError } = useDispatchContext();

  const {
    organization: currentOrganization,
    ui: { organizations, isGhosting },
  } = Gon.gon;

  const onLogoutClick = () => {
    dispatch(logOut(dispatchError));
  };

  const onXClick = () => {
    if (searchValue) {
      setSearchValue("");
    } else {
      onClose();
    }
  };

  const [[selectedOrg], unselectedOrgs] = partition(
    organizations,
    (organization) => organization.id === currentOrganization?.id,
  );

  const noSearchResults = !organizations.some((organization) =>
    organizationMatchesSearch(organization.name, searchValue),
  );
  return (
    <div className="w-60 divide-y divide-gray-700 rounded-md border border-gray-700 bg-gray-900 text-sm shadow-md">
      <div className="relative overflow-hidden">
        <Input
          className="!border-box !h-auto bg-transparent !py-3.5 !text-gray-100 placeholder:!text-gray-600"
          placeholder="Search Workspaces"
          value={searchValue}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setSearchValue(e.target.value)
          }
          outline={false}
          prefixIconName="search"
          prefixIconSize="s"
          suffixIconName="clear"
          onSuffixIconClick={onXClick}
          suffixIconSize="s"
        />
      </div>
      <div className="thin-scrollbar flex max-h-64 flex-col gap-2 overflow-y-scroll px-2 py-2.5">
        {!isGhosting ? (
          <>
            {organizationMatchesSearch(selectedOrg.name, searchValue) && (
              <OrganizationRow
                selected
                id={selectedOrg.id}
                name={selectedOrg.name}
              />
            )}
            {unselectedOrgs
              .filter((organization) =>
                organizationMatchesSearch(organization.name, searchValue),
              )
              .map((organization) => (
                <OrganizationRow
                  name={organization.name}
                  id={organization.id}
                />
              ))}
            {noSearchResults && (
              <div className="p-2 text-center font-medium text-gray-600">
                No results
              </div>
            )}
          </>
        ) : (
          <div className="p-2 text-center font-medium text-gray-600">
            Org switching is disabled in Customer View
          </div>
        )}
      </div>
      <div className="p-2">
        <Clickable onClick={onLogoutClick}>
          <div className="flex items-center gap-2 rounded-md p-2 text-gray-200 hover:bg-mist-700">
            <Icon
              iconName="sign_out"
              size="s"
              color="currentColor"
              className="text-gray-200"
            />
            Sign out
          </div>
        </Clickable>
      </div>
    </div>
  );
}

export default OrgSwitcher;
