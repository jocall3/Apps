import React, { useEffect } from "react";
import { intersection, uniqBy } from "lodash";
import { cn } from "~/common/utilities/cn";
import {
  useUpdateAccountGroupMutation,
  useAccountGroupViewQuery,
  AccountGroupViewQuery,
  useInternalAccountsSearchLazyQuery,
} from "../../../generated/dashboard/graphqlSchema";
import useErrorBanner from "../../../common/utilities/useErrorBanner";
import {
  Button,
  Icon,
  Input,
  Heading,
  PageHeader,
} from "../../../common/ui-components";
import {
  ButtonClickEventTypes,
  ButtonType,
} from "../../../common/ui-components/Button/Button";
import { CursorPaginationInput } from "../../types/CursorPaginationInput";
import trackEvent from "../../../common/utilities/trackEvent";
import { ACCOUNT_GROUP_ACTIONS } from "../../../common/constants/analytics";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

interface EditAccountGroupViewProps {
  match: {
    params: {
      account_group_id: string;
    };
  };
}

interface AccountListItemProps {
  account: InternalAccountNode;
  buttonAction: (ids: string[]) => void;
  buttonClass?: string;
  buttonText: string;
  buttonType: ButtonType;
  icon?: React.ReactNode;
}

interface AccountSearchQuery extends CursorPaginationInput {
  name: string | undefined;
}

type InternalAccountEdge = NonNullable<
  AccountGroupViewQuery["accountGroup"]
>["internalAccounts"]["edges"][number];

type InternalAccountNode = InternalAccountEdge["node"];

export function AccountListItem({
  account,
  buttonAction,
  buttonClass,
  buttonText,
  buttonType,
  icon,
}: AccountListItemProps): JSX.Element {
  return (
    <li className="flex justify-between border-b border-gray-100 px-3 py-4">
      <div className="mr-4">
        <p className="text-base">{account?.longName}</p>
        <p className="text-gray-500">{account?.prettyAvailableAmount}</p>
      </div>
      <Button
        className={cn(buttonClass, "focus:outline-none")}
        buttonType={buttonType}
        onClick={() => buttonAction([account?.id ?? ""])}
      >
        {icon}
        {buttonText}
      </Button>
    </li>
  );
}

function HorizontalTables(props: { children: JSX.Element[] }): JSX.Element {
  const { children } = props;
  return (
    <div className="grid gap-4 mint-lg:grid-cols-2">
      {children &&
        children.map((child) => (
          <div className="rounded-md border border-alpha-black-100 bg-background-default">
            {child}
          </div>
        ))}
    </div>
  );
}

type FormProps = {
  name: string;
  setName: (name: string) => void;
  currency?: string | null;
  description: string;
  setDescription: (description: string) => void;
};

function AccountGroupDetailsForm({
  name,
  setName,
  currency,
  description,
  setDescription,
}: FormProps) {
  return (
    <div className="grid w-full max-w-2xl grid-flow-row gap-4">
      <div className="border-b pb-2">
        <Heading level="h2" size="l">
          Group Details
        </Heading>
      </div>
      <Input
        className="mt-2"
        label="Group Name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <Input
        className="mt-2"
        label="Description"
        type="textarea"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {currency && (
        <Input
          className="mt-2"
          label="Currency"
          type="text"
          value={currency}
          onChange={() => {}}
          disabled
        />
      )}
    </div>
  );
}

function AccountList(props: {
  title: string;
  accounts: InternalAccountNode[];
  totalCount: number;
  onNextPage?: () => Promise<void>;
  loading: boolean;
  buttonAction: (ids: string[]) => void;
  searchBar?: boolean;
  onSearch?: (value: string) => void;
  searchTerm?: string | undefined;
  buttonType?: "primary" | "destructive" | "secondary";
  buttonText: string;
  buttonClass: string;
  icon?: React.ReactNode;
}) {
  const {
    title,
    accounts,
    totalCount,
    onNextPage,
    loading,
    buttonAction,
    searchBar,
    searchTerm,
    onSearch,
    buttonType,
    buttonText,
    icon,
    buttonClass,
  } = props;

  return (
    <div className="flex flex-col">
      <div className="flex min-h-16 items-center justify-between gap-6 border-b border-gray-100 px-6 py-4">
        <Heading level="h3" size="l">
          {title}
        </Heading>
        {searchBar && (
          <Input
            name="accountSearch"
            placeholder="Search for an account"
            prefixIconName="search"
            prefixIconSize="s"
            type="text"
            value={searchTerm ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              onSearch && onSearch(e.target.value)
            }
          />
        )}
      </div>
      <div className="flex-none">
        <div className="h-80 max-h-80 min-h-80 overflow-y-scroll">
          <ul>
            {accounts.map((account) => (
              <AccountListItem
                key={account?.id}
                account={account}
                buttonAction={buttonAction}
                buttonClass={buttonClass}
                buttonText={buttonText}
                buttonType={buttonType as ButtonType}
                icon={icon}
              />
            ))}
            {accounts.length < totalCount && (
              <li className="flex justify-between border-b border-gray-100 px-3 py-4">
                <Button
                  buttonType="link"
                  onClick={() => {
                    trackEvent(
                      null,
                      ACCOUNT_GROUP_ACTIONS.LOAD_MORE_ACCOUNTS_CLICKED,
                    );
                    void (onNextPage && onNextPage());
                  }}
                >
                  Load More
                </Button>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="flex h-16 max-h-16 min-h-16 flex-col justify-center border-t border-gray-100">
        <div className="flex items-center justify-between px-3 py-2">
          <div>
            <p className="text-base font-bold text-gray-500">
              {loading
                ? `Loading...`
                : `${accounts.length} ${
                    accounts.length === 1 ? "account" : "accounts"
                  } out of ${totalCount}`}
            </p>
          </div>
          <div>
            <Button
              buttonType="secondary"
              className="mr-2"
              disabled={accounts.length === 0}
              onClick={() => {
                if (buttonText === "Add") {
                  trackEvent(
                    null,
                    ACCOUNT_GROUP_ACTIONS.ADD_ALL_ACCOUNTS_CLICKED,
                  );
                } else {
                  trackEvent(
                    null,
                    ACCOUNT_GROUP_ACTIONS.REMOVE_ALL_ACCOUNTS_CLICKED,
                  );
                }
                buttonAction(accounts.map((account) => account?.id ?? ""));
              }}
            >
              {buttonText} All Accounts
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

const PAGE_SIZE = 25;

export default function EditAccountGroupView({
  match: {
    params: { account_group_id: accountGroupId },
  },
}: EditAccountGroupViewProps) {
  const { data, loading, error } = useAccountGroupViewQuery({
    variables: {
      id: accountGroupId,
    },
  });

  const accountGroup =
    loading || !data || error ? undefined : data.accountGroup;

  const flashError = useErrorBanner();
  const [updateAccountGroup] = useUpdateAccountGroupMutation();
  const [includedAccounts, setIncludedAccounts] = React.useState<
    InternalAccountEdge[]
  >([]);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [searchPageSize, setSearchPageSize] = React.useState(PAGE_SIZE);

  const [query, setQuery] = React.useState<AccountSearchQuery>({
    name: undefined,
    first: searchPageSize,
  });

  const [
    getSearchedAccounts,
    {
      loading: accountsLoading,
      data: searchedAccounts,
      error: accountsError,
      refetch: accountsRefetch,
    },
  ] = useInternalAccountsSearchLazyQuery();

  useEffect(() => {
    if (accountGroup) {
      void getSearchedAccounts({
        variables: {
          ...query,
          currency: accountGroup?.currency,
        },
      });
    }
  }, [accountGroup, getSearchedAccounts, query]);

  const handleRefetch = async () => {
    trackEvent(null, ACCOUNT_GROUP_ACTIONS.LOAD_MORE_ACCOUNTS_CLICKED);
    await accountsRefetch({
      ...query,
      first: searchPageSize + PAGE_SIZE,
    });

    setSearchPageSize((prev) => prev + PAGE_SIZE);
  };

  const onSearchTermChange = (value: string) => {
    setQuery({
      ...query,
      name: value,
    });
  };

  // All the currently paginated accounts in the search list
  const accountOptions =
    accountsLoading || accountsError
      ? []
      : searchedAccounts?.internalAccounts.edges ?? [];

  // All the available accounts that the user can add
  const filteredData = accountOptions.filter(
    (item) =>
      !includedAccounts.some((account) => account.node.id === item.node.id),
  );

  React.useEffect(() => {
    const internalAccounts: InternalAccountEdge[] =
      accountGroup?.internalAccounts?.edges || [];

    if (internalAccounts.length > 0) {
      setIncludedAccounts(internalAccounts);
    }

    setName(accountGroup?.name ?? "");
    setDescription(accountGroup?.description ?? "");
  }, [accountGroup]);

  const onRemove = (ids: string[]) => {
    setIncludedAccounts((prev) => {
      const newArray = uniqBy(
        Array.from(prev).filter((edge) => !ids.includes(edge.node.id)),
        "node.id",
      );

      return newArray;
    });
  };

  const onAdd = (ids: string[]) => {
    setIncludedAccounts((prev) => {
      const newArray: InternalAccountEdge[] = Array.from(prev);

      const additionalAccounts = filteredData.filter((edge) =>
        ids.includes(edge.node.id),
      );

      return uniqBy(newArray.concat(additionalAccounts), "node.id");
    });
  };

  const onSubmit = (event: ButtonClickEventTypes) => {
    updateAccountGroup({
      variables: {
        input: {
          id: accountGroupId,
          name,
          description,
          internalAccountIds: includedAccounts.map((edge) => edge.node.id),
        },
      },
    })
      .then(({ data: response }) => {
        if (response?.updateAccountGroup?.errors?.length) {
          flashError(response?.updateAccountGroup?.errors.join(", "));
        } else {
          const accountId = response?.updateAccountGroup?.accountGroup?.id;
          if (accountId) {
            handleLinkClick(`/settings/account_groups/${accountId}`, event);
          }
        }
      })
      .catch(() => flashError("An error occurred"));
  };

  const totalAvailableCount = () => {
    const rawTotal = Number(searchedAccounts?.internalAccounts.totalCount);
    const rawIds = searchedAccounts?.internalAccounts.edges.map(
      (edge) => edge.node.id,
    );
    const includedIds = includedAccounts.map((edge) => edge.node.id);

    // Exclude
    const intersectionCount = intersection(rawIds, includedIds).length;
    if (intersectionCount > 0) {
      return Math.max(rawTotal - intersectionCount, 0);
    }

    return Math.max(rawTotal, 0);
  };

  const totalGroupCount = includedAccounts.length;

  const rightActions = (
    <div className="flex space-x-4">
      <Button
        buttonType="secondary"
        onClick={(event: ButtonClickEventTypes) =>
          handleLinkClick(`/settings/account_groups/${accountGroupId}`, event)
        }
      >
        Cancel
      </Button>
      <Button
        buttonType="primary"
        className="mx-3"
        onClick={(event: ButtonClickEventTypes) => {
          trackEvent(null, ACCOUNT_GROUP_ACTIONS.SAVE_ACCOUNT_GROUP_CLICKED);
          onSubmit(event);
        }}
      >
        Save
      </Button>
    </div>
  );

  const crumbs = [
    {
      name: "Account Groups",
      path: "/settings/account_groups",
    },
    {
      name,
      path: `/settings/account_groups/${accountGroupId}`,
    },
    {
      name: "Edit",
    },
  ];

  return (
    <PageHeader
      title="Account Groups"
      loading={loading}
      right={rightActions}
      crumbs={crumbs}
    >
      <AccountGroupDetailsForm
        name={name}
        setName={setName}
        description={description}
        currency={accountGroup?.currency}
        setDescription={setDescription}
      />
      <Heading className="mt-4" level="h2" size="l">
        Add Accounts to Group
      </Heading>
      <HorizontalTables>
        <AccountList
          accounts={filteredData.map((edge) => edge.node)}
          totalCount={totalAvailableCount()}
          onNextPage={handleRefetch}
          loading={accountsLoading}
          title="All Accounts"
          buttonAction={onAdd}
          onSearch={onSearchTermChange}
          searchTerm={query.name}
          searchBar
          buttonType="secondary"
          buttonText="Add"
          buttonClass="text-green-500 bg-green-50 hover:bg-green-100 hover:border-green-300 transition-colors duration-200 ease-in-out border-green-100"
          icon={
            <Icon
              iconName="add"
              size="s"
              color="currentColor"
              className="text-green-300"
            />
          }
        />
        <AccountList
          accounts={includedAccounts.map((edge) => edge.node)}
          totalCount={totalGroupCount}
          loading={loading}
          title="Added to Group"
          buttonAction={onRemove}
          buttonText="Remove"
          buttonType="secondary"
          buttonClass="text-red-500 bg-red-50 hover:bg-red-100 hover:border-red-300 transition-colors duration-200 ease-in-out border-red-100"
          icon={
            <Icon
              iconName="block_ads"
              size="s"
              color="currentColor"
              className="text-red-300"
            />
          }
        />
      </HorizontalTables>
    </PageHeader>
  );
}
