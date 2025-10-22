import React from "react";
import { omit } from "lodash";
import { getDrawerContent } from "~/common/utilities/getDrawerContent";
import CreateVirtualAccountModal from "../containers/virtual_account_form/CreateVirtualAccountModal";
import EntityTableView from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import { SearchComponent } from "../../common/search_components/searchComponentsHelper";
import {
  VirtualAccountsTableFragment,
  PageInfo,
} from "../../generated/dashboard/graphqlSchema";
import { VIRTUAL_ACCOUNT } from "../../generated/dashboard/types/resources";

export const MAPPING = {
  account: "Internal Account",
  fullAccountName: "Virtual Account",
  counterparty: "Counterparty",
};

interface VirtualAccountsTableProps {
  virtualAccounts: Array<VirtualAccountsTableFragment>;
  loading: boolean;
  pagination?: PageInfo;
  handleRefetch: (options: {
    cursorPaginationParams: CursorPaginationInput;
    query: Record<string, unknown>;
  }) => Promise<void>;
  additionalSearchComponents?: Array<SearchComponent>;
  defaultSearchComponents?: Array<SearchComponent>;
  omitColumns?: Array<string>;
  isVACreationModalOpen: boolean;
  setIsVACreationModalOpen: (isVACreationModalOpen: boolean) => void;
}

function VirtualAccountsTable({
  virtualAccounts,
  loading,
  handleRefetch,
  pagination = { hasNextPage: false, hasPreviousPage: false },
  additionalSearchComponents,
  defaultSearchComponents,
  omitColumns = [],
  isVACreationModalOpen,
  setIsVACreationModalOpen,
}: VirtualAccountsTableProps) {
  return (
    <div>
      {isVACreationModalOpen && (
        <CreateVirtualAccountModal setIsOpen={setIsVACreationModalOpen} />
      )}
      <EntityTableView
        data={virtualAccounts.map((virtualAccount) => ({
          ...virtualAccount,
          account: virtualAccount.internalAccount.longName,
          counterparty: virtualAccount.counterparty?.name,
        }))}
        loading={loading}
        dataMapping={
          omitColumns.length > 0 ? omit(MAPPING, omitColumns) : MAPPING
        }
        onQueryArgChange={handleRefetch}
        cursorPagination={pagination}
        additionalSearchComponents={additionalSearchComponents}
        defaultSearchComponents={defaultSearchComponents}
        customizableColumns
        resource={VIRTUAL_ACCOUNT}
        renderDrawerContent={getDrawerContent}
      />
    </div>
  );
}

export default VirtualAccountsTable;
