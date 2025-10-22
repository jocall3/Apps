/* 
  eslint-disable react/no-unstable-nested-components
*/

import React, { useEffect } from "react";
import { Action, ActionImpl, KBarResults, createAction, useKBar } from "kbar";
import { debounce } from "lodash";
import { ClipLoader } from "react-spinners";
import { Icon, icons } from "../../../common/ui-components";
import { useMatches } from "./useMatches";
import {
  GenericObjectSearchQuery,
  ReconciliationTableQuery,
  useGenericObjectSearchLazyQuery,
  useReconciliationTableLazyQuery,
} from "../../../generated/dashboard/graphqlSchema";
import trackEvent from "../../../common/utilities/trackEvent";
import { cn } from "~/common/utilities/cn";
import { QUICK_SWITCH } from "../../../common/constants/analytics";
import { containsUUID } from "./utils";

export enum SearchType {
  Predefined = "pre_defined",
  UserDefined = "user_defined",
  ByUUID = "by_uuid",
}

interface IconDict {
  [key: string]: keyof typeof icons;
}

const iconDict: IconDict = {
  Navigation: "navigate",
  Accounts: "arrow_forward",
  Create: "add",
  Filter: "filter_list",
};

const ResultTitle = React.forwardRef<HTMLDivElement, { title: string }>(
  ({ title }, ref) => (
    <div
      ref={ref}
      className="flex flex-row items-center gap-2 px-4 pb-3 pt-5 text-sm font-medium text-gray-25"
    >
      {iconDict[title] && (
        <Icon
          iconName={iconDict[title]}
          className="fill-gray-25"
          color="currentColor"
          size="s"
        />
      )}
      {title}
    </div>
  ),
);

interface ResultItemProps {
  action: ActionImpl;
}

const ResultItem = React.forwardRef(
  ({ action }: ResultItemProps, ref: React.Ref<HTMLDivElement>) => (
    // todo: move each type of result item into seperate function
    <div
      ref={ref}
      className="font-regular ml-6 items-center px-4 py-3 text-sm text-gray-25"
    >
      {action.name}
    </div>
  ),
);

export function formatAccountSearchActions(
  data: ReconciliationTableQuery | undefined,
): (string | Action)[] {
  const actions: (string | Action)[] = ["Accounts"];

  if (data) {
    const edges = data?.balancesFeedInternalAccountsRoma?.edges;

    edges.forEach(({ node }) => {
      const { bestName, path } = node;
      const action = createAction({
        name: bestName,
        section: "Accounts",
        perform: () => {
          window.location.pathname = path;
          trackEvent(null, QUICK_SWITCH.QUICK_SWITCH_SEARCHED, {
            type: SearchType.Predefined,
            action: `open_account_view`,
          });
        },
      });
      actions.push(action);
    });
  }

  return actions;
}

export function formatGenericObjectSearchActions(
  data: GenericObjectSearchQuery | undefined,
): (string | Action)[] {
  const actions: (string | Action)[] = ["Navigation"];

  if (data && data?.genericObjectSearch && data?.genericObjectSearch?.path) {
    const genericObjectSearch = data?.genericObjectSearch;
    const { title, path, objectClass } = genericObjectSearch;
    const objectId = path?.split("/").pop();
    const actionName = `${objectClass ?? ""}: ${title ?? ""}`;

    const eventAction = `open_${
      objectClass?.toLowerCase() ?? ""
    }_from_id_search`;

    const action = createAction({
      name: actionName,
      subtitle: objectId,
      section: "Navigation",
      perform: () => {
        window.location.pathname = path ?? "";
        trackEvent(null, QUICK_SWITCH.QUICK_SWITCH_SEARCHED, {
          type: SearchType.ByUUID,
          action: eventAction,
        });
      },
    });
    actions.push(action);
  }

  return actions;
}

function QuickSwitchEmptyState() {
  return (
    <div className="flex h-48 w-full flex-col items-center justify-center gap-2">
      <span className="text-gray-25">No results found</span>
      <span className="button-background-primary hover:button-background-primary-hover font-bold">
        <a href="mailto:support@moderntreasury.com?subject=QuickSwitch Action Suggestion!">
          Give suggestions
        </a>
      </span>
    </div>
  );
}

function GenericObjectSearchResults({ uuid }: { uuid: string }) {
  const { results } = useMatches();
  const { query } = useKBar();
  const { queryValue } = useKBar((state) => ({
    queryValue: state.searchQuery,
  }));

  const [findObject, { data, loading }] = useGenericObjectSearchLazyQuery();

  const search = debounce(async (searchTerm: string) => {
    await findObject({
      variables: {
        query: searchTerm,
      },
    });
  }, 500);

  useEffect(() => {
    void search(uuid);

    return () => {
      search.cancel();
    };
  }, [uuid, search, queryValue]);

  useEffect(() => {
    const formattedObjectAction = formatGenericObjectSearchActions(data);
    query.registerActions(formattedObjectAction as Action[]);
  }, [query, data]);

  if (loading || !data) {
    return (
      <div className="flex h-48 w-full items-center justify-center">
        <ClipLoader />
      </div>
    );
  }

  if (!loading && !data?.genericObjectSearch) {
    return <QuickSwitchEmptyState />;
  }

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) =>
        typeof item === "string" ? (
          <ResultTitle title={item} />
        ) : (
          <div
            className={cn(
              `flex w-full cursor-pointer hover:bg-gray-700`,
              active && "bg-gray-700",
            )}
          >
            <ResultItem action={item} />
          </div>
        )
      }
    />
  );
}

function AccountSearchResults() {
  const { results } = useMatches();
  const { query } = useKBar();
  const { queryValue } = useKBar((state) => ({
    queryValue: state.searchQuery,
  }));

  const [fetchAccounts, { data, loading }] = useReconciliationTableLazyQuery();

  const search = debounce(async (searchTerm: string) => {
    await fetchAccounts({
      variables: {
        accountSearchName: searchTerm,
      },
    });
  }, 500);

  useEffect(() => {
    void search(queryValue);

    if (Number.isNaN(Number(queryValue))) {
      trackEvent(null, QUICK_SWITCH.QUICK_SWITCH_SEARCHED, {
        type: SearchType.UserDefined,
        action: queryValue,
      });
    }

    return () => {
      search.cancel();
    };
  }, [search, queryValue]);

  useEffect(() => {
    const formattedActions = formatAccountSearchActions(data);
    query.registerActions(formattedActions as Action[]);
  }, [query, data]);

  if (loading || !data) {
    return (
      <div className="flex h-48 w-full items-center justify-center text-gray-25">
        <ClipLoader color="currentColor" />
      </div>
    );
  }

  if (!loading) {
    return <QuickSwitchEmptyState />;
  }

  return (
    <KBarResults
      items={results}
      onRender={({ item, active }) =>
        typeof item === "string" ? (
          <ResultTitle title={item} />
        ) : (
          <div
            className={cn(
              `flex w-full cursor-pointer hover:bg-gray-700`,
              active && "bg-gray-700",
            )}
          >
            <ResultItem action={item} />
          </div>
        )
      }
    />
  );
}

export default function Results() {
  const { results } = useMatches();
  const { queryValue } = useKBar((state) => ({
    queryValue: state.searchQuery,
  }));
  if (!results.length) {
    const uuid = containsUUID(queryValue);
    if (uuid) {
      return <GenericObjectSearchResults uuid={uuid} />;
    }

    return <AccountSearchResults />;
  }

  return (
    <KBarResults
      items={results}
      maxHeight={360}
      onRender={({ item, active }) =>
        typeof item === "string" ? (
          <ResultTitle title={item} />
        ) : (
          <div
            className={cn(
              `flex w-full cursor-pointer`,
              active && "bg-gray-700",
            )}
          >
            <ResultItem action={item} />
          </div>
        )
      }
    />
  );
}
