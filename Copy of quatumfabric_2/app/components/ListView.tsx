import React, { useState, useEffect } from "react";
import ReactTooltip from "react-tooltip";
import {
  useApolloClient,
  DocumentNode,
  ApolloQueryResult,
  ApolloError,
  ApolloClient,
  TypedDocumentNode,
  FetchPolicy,
} from "@apollo/client";
import { debounce, get, isNil, omitBy, isEmpty, merge } from "lodash";
import invariant from "ts-invariant";
import TruncateString from "react-truncate-string";
import { Icons } from "~/common/ui-components/Icon/Icon";
import useView from "~/common/utilities/persisted_views/useView";
import Gon from "~/common/utilities/gon";
import { TABLE_SORT_ACTIONS } from "~/generated/analytics/tableSortEvents";
import { StatusIndicatorStatuses } from "~/common/ui-components/StatusIndicator/StatusIndicator";
import { getScopedParamName, parseQuery } from "~/common/utilities/queryString";
import {
  DisplayColumnOptions__AssociatedEntityLabelFieldTypeEnum,
  DisplayColumn,
  PageInfo,
  PaymentSubtypeEnum,
  useListViewFiltersQuery,
  ResourceEnum,
} from "~/generated/dashboard/graphqlSchema";
import { getDrawerContent } from "~/common/utilities/getDrawerContent";
import trackEvent from "../../common/utilities/trackEvent";
import { DisplayColumnTypeEnum } from "../../generated/dashboard/types/displayColumnTypeEnum";
import EntityTableView, {
  cursorPaginationParams as cursorPaginationParamsFn,
  INITIAL_PAGINATION,
  isEmptyQuery,
  RenderSource,
  SharedEntityTableViewProps,
} from "./EntityTableView";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import {
  Amount,
  Countdown,
  DateTime,
  OverflowTip,
  Shortcode,
  StatusIndicator,
  Tag,
  TagColors,
  Pill,
  Drawer,
} from "../../common/ui-components";
import {
  RESOURCES,
  ResourcesEnum,
} from "../../generated/dashboard/types/resources";
import { NestingDataActions } from "../../common/ui-components/IndexTable/IndexTable";
import { formatPaymentSubtype } from "../../common/utilities/formatPaymentSubtype";
import useQueryParams from "./filter/useQueryParams";
import {
  FilterType,
  OverrideValue,
  mapLogicalFieldsToFilters,
} from "./filter/util";
import { createPolymorphicAssociation } from "../utilities/createPolymorphicAssociation";
import { cn } from "~/common/utilities/cn";

export type OverrideCustomColumnValue = {
  [key: string]: {
    default?: boolean;
    hidden?: boolean;
  };
};

/**
 * Computes the displayColumns to show based off the displayColumnIdsToFilter
 * and overrideCustomColumnValue
 */
function computeDisplayColumns(
  data: ResponseType,
  displayColumnIdsToFilter: string[] | undefined,
  graphqlField: string,
  overrideCustomColumnValue: OverrideCustomColumnValue,
) {
  if (!isEmpty(overrideCustomColumnValue)) {
    return data[graphqlField].displayColumns.map((displayColumn) =>
      merge({}, displayColumn, {
        viewOptions: {
          listView: {
            default: !!get(overrideCustomColumnValue, [
              displayColumn.id,
              "default",
            ]),
          },
        },
      }),
    );
  }
  const idsToFilter = new Set(displayColumnIdsToFilter);
  return data[graphqlField].displayColumns.filter(
    (displayColumn) => !idsToFilter.has(displayColumn.id),
  );
}

/**
 * Computes the value from the graphql response based on the column display type.
 * Different values are rendered depending on the type defined on the display column
 */
function computeValue(
  displayColumn: DisplayColumn,
  node: Node,
): React.ReactNode {
  if (node?.[displayColumn.id] == null) {
    return null;
  }
  let content: React.ReactNode = null;
  let entityLabel: string;
  let tagIconsField: string | null;
  let tagColorsField: string | null;

  switch (displayColumn.type) {
    case DisplayColumnTypeEnum.DisplayColumnTypesAssociation:
      invariant(
        displayColumn.displayTypeOptions?.__typename === "AssociationOption",
      );

      if (
        displayColumn.displayTypeOptions?.associatedEntityLabelFieldType ===
        DisplayColumnOptions__AssociatedEntityLabelFieldTypeEnum.Object
      ) {
        content = (
          <Drawer
            trigger={
              <Pill className="associated-entity z-10" showTooltip={false}>
                {
                  get(node, [
                    displayColumn.displayTypeOptions.associatedEntityLabelField,
                  ]) as string
                }
              </Pill>
            }
            path={get(node, [displayColumn.id, "path"]) as string}
          >
            {getDrawerContent(
              get(node, [displayColumn.id, "typename"]) as string,
              get(node, [displayColumn.id, "id"]) as string,
            )}
          </Drawer>
        );
      } else {
        content = (
          <Drawer
            trigger={
              <Pill className="associated-entity z-10" showTooltip>
                {
                  get(node, [
                    displayColumn.id,
                    displayColumn.displayTypeOptions.associatedEntityLabelField,
                  ]) as string
                }
              </Pill>
            }
            path={get(node, [displayColumn.id, "path"]) as string}
          >
            {getDrawerContent(
              get(node, [displayColumn.id, "typename"]) as string,
              get(node, [displayColumn.id, "id"]) as string,
            )}
          </Drawer>
        );
      }
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesAssociationList:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "AssociationListOption",
      );
      entityLabel = displayColumn.displayTypeOptions.associatedEntityLabelField;

      content = (get(node, [displayColumn.id]) as object[]).map((entity) => (
        <Drawer
          trigger={
            <div className="mr-1">
              <Pill className="associated-entity z-10" showTooltip>
                {get(entity, entityLabel) as string}
              </Pill>
            </div>
          }
          path={get(entity, ["path"]) as string}
        >
          {getDrawerContent(
            get(entity, ["typename"]) as string,
            get(entity, ["id"]) as string,
          )}
        </Drawer>
      ));
      break;
    case DisplayColumnTypeEnum.SharedTypesScalarsDateTimeType:
      content = <DateTime timestamp={node[displayColumn.id] as string} />;
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesToggled:
      content = node[displayColumn.id] ? "Enabled" : "Disabled";
      break;
    case DisplayColumnTypeEnum.GraphQlTypesBoolean:
      content = node[displayColumn.id] ? "True" : "False";
      break;
    case DisplayColumnTypeEnum.GraphQlTypesInt:
      content = (node[displayColumn.id] as number).toString();
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesAmount ||
      DisplayColumnTypeEnum.DisplayColumnTypesLongAmount:
      content = <Amount>{node[displayColumn.id] as string}</Amount>;
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesAmountDifference:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "AmountDifferenceOption",
      );
      content = (
        <Amount
          difference={
            get(node, [
              displayColumn.displayTypeOptions
                .highlightAmountDifferenceField as string,
            ]) === true
          }
        >
          {node[displayColumn.id] as string}
        </Amount>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesLongAmountDifference:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "AmountDifferenceOption",
      );
      content = (
        <Amount
          difference={
            get(node, [
              displayColumn.displayTypeOptions
                .highlightAmountDifferenceField as string,
            ]) === true
          }
        >
          {node[displayColumn.id] as string}
        </Amount>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesOrderedList:
      content = (
        <ol>
          {(node[displayColumn.id] as Array<string>).map((element) => (
            <li className="mb-1 mt-1 whitespace-nowrap first:mt-0 last:mb-0">
              <OverflowTip
                message={element}
                className="overflow-hidden overflow-ellipsis"
              >
                {element}
              </OverflowTip>
            </li>
          ))}
        </ol>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesLongText:
      content = (
        <div className="text-xs">{node[displayColumn.id] as string}</div>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesPolymorphicAssociation:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "PolymorphicAssociationOption",
      );
      content = createPolymorphicAssociation(
        node,
        displayColumn.displayTypeOptions.associationPrefix,
        displayColumn.id,
        displayColumn.displayTypeOptions.drawerEnabled ?? false,
        displayColumn.displayTypeOptions.stackedDrawerEnabled ?? false,
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesCountdown:
      invariant(
        displayColumn.displayTypeOptions?.__typename === "CountdownOption",
      );
      content = (
        <Countdown
          type={
            (displayColumn.displayTypeOptions.countdownType as
              | "relative"
              | "timestamp") ?? "timestamp"
          }
          timestamp={node[displayColumn.id] as string}
        />
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesLabelWithCount:
      invariant(
        displayColumn.displayTypeOptions?.__typename === "LabelWithCountOption",
      );
      if ((node[displayColumn.displayTypeOptions.countField] as number) === 0) {
        if (displayColumn.displayTypeOptions.truncateMiddle) {
          content = (
            <div className="w-full pr-4">
              <div data-tip={node[displayColumn.id]}>
                <TruncateString text={node[displayColumn.id]} />
              </div>
              <ReactTooltip
                className="max-w-md text-wrap"
                data-place="top"
                data-effect="float"
                delayShow={200}
                multiline
              />
            </div>
          );
        } else {
          content = node[displayColumn.id] as string;
        }
      } else {
        content = (
          <span>
            {node[displayColumn.id]}
            {(node[displayColumn.displayTypeOptions.countField] as number) >
              0 && (
              <span>
                {" "}
                <span className="text-gray-400">
                  {
                    node[
                      displayColumn.displayTypeOptions.prettyCountField
                    ] as string
                  }
                </span>
              </span>
            )}
          </span>
        );
      }
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesTag:
      invariant(displayColumn.displayTypeOptions?.__typename === "TagOption");
      content = (
        <Tag
          size="small"
          color={
            displayColumn.displayTypeOptions.tagColorField
              ? (node[
                  displayColumn.displayTypeOptions.tagColorField
                ] as TagColors)
              : undefined
          }
          icon={
            displayColumn.displayTypeOptions.tagIconField &&
            node[displayColumn.displayTypeOptions.tagIconField]
              ? {
                  iconName: node[
                    displayColumn.displayTypeOptions.tagIconField
                  ] as Icons,
                  size: "s",
                }
              : undefined
          }
        >
          {node[displayColumn.id] as string}
        </Tag>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesShortcode:
      content = <Shortcode>{node[displayColumn.id] as string}</Shortcode>;
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesTagList:
      invariant(
        displayColumn.displayTypeOptions?.__typename === "TagListOption",
      );
      tagColorsField = displayColumn.displayTypeOptions?.tagColorsField || null;
      tagIconsField = displayColumn.displayTypeOptions?.tagIconsField || null;
      content = (
        <div className="flex flex-wrap gap-y-2">
          {(node[displayColumn.id] as Array<string>).map((element, idx) => (
            <Tag
              className="mr-2"
              size="small"
              color={
                tagColorsField
                  ? (get(node, [tagColorsField, idx]) as TagColors)
                  : undefined
              }
              icon={
                tagIconsField && node[tagIconsField]
                  ? {
                      iconName: get(node, [tagIconsField, idx]) as Icons,
                      size: "s",
                    }
                  : undefined
              }
            >
              {element}
            </Tag>
          ))}
        </div>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesStatusIndicator:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "StatusIndicatorOption",
      );
      content = (
        <StatusIndicator
          currentStatus={
            displayColumn.displayTypeOptions.statusIndicatorCurrentStatusField
              ? (node[
                  displayColumn.displayTypeOptions
                    .statusIndicatorCurrentStatusField
                ] as StatusIndicatorStatuses)
              : "incomplete"
          }
          statusDescriptor={
            displayColumn.displayTypeOptions.statusIndicatorDescriptorField
              ? (node[
                  displayColumn.displayTypeOptions
                    .statusIndicatorDescriptorField
                ] as string)
              : ""
          }
          verbose={
            displayColumn.displayTypeOptions.statusIndicatorVerboseField
              ? (displayColumn.displayTypeOptions
                  .statusIndicatorVerboseField as boolean)
              : false
          }
        />
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesStatusIndicatorWithLabel:
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "StatusIndicatorOption",
      );
      content = (
        <div className="flex gap-1">
          <StatusIndicator
            currentStatus={
              displayColumn.displayTypeOptions.statusIndicatorCurrentStatusField
                ? (node[
                    displayColumn.displayTypeOptions
                      .statusIndicatorCurrentStatusField
                  ] as StatusIndicatorStatuses)
                : "incomplete"
            }
            statusDescriptor={
              displayColumn.displayTypeOptions.statusIndicatorDescriptorField
                ? (node[
                    displayColumn.displayTypeOptions
                      .statusIndicatorDescriptorField
                  ] as string)
                : ""
            }
            verbose={
              displayColumn.displayTypeOptions.statusIndicatorVerboseField
                ? (displayColumn.displayTypeOptions
                    .statusIndicatorVerboseField as boolean)
                : false
            }
          />
          {node[displayColumn.id] as string}
        </div>
      );
      break;
    case DisplayColumnTypeEnum.DisplayColumnTypesLink:
      invariant(displayColumn.displayTypeOptions?.__typename === "LinkOption");
      content = get(node, [
        displayColumn.displayTypeOptions.displayNameField,
      ]) as string;
      break;
    case DisplayColumnTypeEnum.TypesPaymentOrderPaymentSubtypeEnumType:
      content = (
        <Shortcode>
          {formatPaymentSubtype(node[displayColumn.id] as PaymentSubtypeEnum)}
        </Shortcode>
      );

      break;
    default:
      content = node[displayColumn.id] as string;
      break;
  }
  return content;
}

// This is necessary because IndexTable wraps cell contents with the OverflowTip component, and we want to style that
// component differently depending on the type of the display column.
const computeOverflowStyleMapping = (displayColumns: Array<DisplayColumn>) =>
  displayColumns.reduce<Record<string, string>>((acc, displayColumn) => {
    if (
      displayColumn.type === DisplayColumnTypeEnum.DisplayColumnTypesLongText
    ) {
      acc[displayColumn.id] = cn("line-clamp-3", "h-fit");

      if (displayColumn.displayTypeOptions) {
        invariant(
          displayColumn.displayTypeOptions.__typename === "LongTextOption",
        );
        acc[displayColumn.id] = cn(acc[displayColumn.id], {
          "whitespace-pre-wrap":
            displayColumn.displayTypeOptions.preserveWhitespace,
        });
      }
    } else {
      acc[displayColumn.id] = "truncate";
    }

    return acc;
  }, {});

const computeStyleMapping = (
  styleMapping: Record<string, string>,
  displayColumns: Array<DisplayColumn>,
) => {
  const computedStyleMapping = { ...styleMapping };

  displayColumns.forEach((displayColumn) => {
    if (!computedStyleMapping[displayColumn.id]) {
      computedStyleMapping[displayColumn.id] = "";
    }
    const customLabel = displayColumn.viewOptions.listView?.label;
    // Tag is slightly taller than regular text, adjust padding
    // to account for that
    if (
      displayColumn.type === DisplayColumnTypeEnum.DisplayColumnTypesLongText
    ) {
      computedStyleMapping[displayColumn.id] += " basis-56";
    }
    if (
      displayColumn.type === DisplayColumnTypeEnum.DisplayColumnTypesShortText
    ) {
      computedStyleMapping[displayColumn.id] +=
        " scrollable-shorttext basis-10";
    }
    if (displayColumn.type === DisplayColumnTypeEnum.DisplayColumnTypesTag) {
      computedStyleMapping[displayColumn.id] += " !py-2 flex";
    }
    if (
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesAssociation ||
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesPolymorphicAssociation ||
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesAssociationList
    ) {
      computedStyleMapping[displayColumn.id] +=
        " scrollable-association basis-20 !py-1 !pt-2 items-start";
    }
    if (
      displayColumn.type ===
      DisplayColumnTypeEnum.DisplayColumnTypesAssociationList
    ) {
      computedStyleMapping[displayColumn.id] += " flex-wrap gap-y-2";
    }
    if (
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesShortcode ||
      displayColumn.type ===
        DisplayColumnTypeEnum.TypesPaymentOrderPaymentSubtypeEnumType
    ) {
      computedStyleMapping[displayColumn.id] += " basis-4 scrollable-shortcode";
    }
    if (
      displayColumn.type === DisplayColumnTypeEnum.DisplayColumnTypesAmount ||
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesAmountDifference
    ) {
      computedStyleMapping[displayColumn.id] +=
        " basis-8 justify-end scrollable-amount max-w-30";
    }
    if (
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesLongAmount ||
      displayColumn.type ===
        DisplayColumnTypeEnum.DisplayColumnTypesLongAmountDifference
    ) {
      computedStyleMapping[displayColumn.id] +=
        " basis-8 justify-end scrollable-amount max-w-36";
    }
    if (
      displayColumn.type ===
      DisplayColumnTypeEnum.DisplayColumnTypesStatusIndicatorWithLabel
    ) {
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "StatusIndicatorOption",
      );
      computedStyleMapping[displayColumn.id] +=
        " basis-8 scrollable-amount max-w-20";
    }
    if (
      displayColumn.type ===
      DisplayColumnTypeEnum.DisplayColumnTypesStatusIndicator
    ) {
      invariant(
        displayColumn.displayTypeOptions?.__typename ===
          "StatusIndicatorOption",
      );
      if (
        displayColumn?.displayTypeOptions?.statusIndicatorVerboseField ===
          true &&
        !customLabel
      ) {
        /** Magic number: widest-known Tag to-date in a ListView ("Needs Approval") */
        computedStyleMapping[displayColumn.id] +=
          " !min-w-[130px] !shrink-0 !pt-2.5 pb-1";
      } else if (
        !displayColumn?.displayTypeOptions?.statusIndicatorVerboseField &&
        customLabel
      ) {
        computedStyleMapping[displayColumn.id] +=
          " flex-none basis-16 scrollable-status";
      } else {
        computedStyleMapping[displayColumn.id] +=
          " flex-none basis-4 scrollable-status";
      }
    }
    if (
      displayColumn.type === DisplayColumnTypeEnum.SharedTypesScalarsDateType
    ) {
      computedStyleMapping[displayColumn.id] +=
        " basis-8 scrollable-amount max-w-28";
    }
  });
  return computedStyleMapping;
};
type FormatDataType<D> = {
  path?: string;
  metadataJson?: Record<string, string>;
} & D;

function formatData<D extends Record<string, unknown>>(
  data: ResponseType,
  graphqlField: string,
  displayColumns: Array<DisplayColumn>,
  hasNesting?: (node: Node) => boolean,
  computeValueOverride?: {
    [key: string]: (
      displayColumn: DisplayColumn,
      node: Node,
    ) => string | JSX.Element;
  },
  pathOverride?: (node: Node) => string,
): Array<FormatDataType<D>> {
  return data[graphqlField].edges.map<FormatDataType<D>>(({ node }) => ({
    id: node.id,
    typename: node.typename,
    path: pathOverride ? pathOverride(node) : node.path,
    metadataJson: node.metadataJson,
    hasNesting: hasNesting && hasNesting(node),
    ...displayColumns.reduce<D>(
      (acc, displayColumn) => ({
        ...acc,
        [displayColumn.id]: computeValueOverride?.[displayColumn.id]
          ? computeValueOverride?.[displayColumn.id](displayColumn, node)
          : computeValue(displayColumn, node),
      }),
      {} as D,
    ),
  }));
}

async function getNestedData<D extends Record<string, unknown>>(
  client: ApolloClient<object>,
  nestingDocument: DocumentNode,
  nestedRecords: Array<D> = [],
  nestedPaginationInfo: PageInfo | null,
  query: Record<string, unknown>,
  id: string,
  action: NestingDataActions,
  nestingGraphqlField: string,
  displayColumns: Array<DisplayColumn>,
  mapQueryToNestingVariables: (
    query: Record<string, unknown>,
  ) => Record<string, unknown>,
  constantQueryVariables = {},
  hasNesting?: (node: Node) => boolean,
  pathOverride?: (node: Node) => string,
  computeValueOverride?: {
    [key: string]: (
      displayColumn: DisplayColumn,
      node: Node,
    ) => string | JSX.Element;
  },
): Promise<{
  updatedNestedRecords: Array<D>;
  updatedNestedPaginationInfo: PageInfo | null;
}> {
  let updatedNestedRecords: Array<D> = [];
  let updatedNestedPaginationInfo: PageInfo | null = null;
  if (action === NestingDataActions.ResetData) {
    return {
      updatedNestedRecords,
      updatedNestedPaginationInfo,
    };
  }

  const response: ApolloQueryResult<unknown> = await client.query({
    query: nestingDocument,
    variables: {
      id,
      ...mapQueryToNestingVariables(query),
      ...{ first: 10, after: nestedPaginationInfo?.endCursor },
      ...constantQueryVariables,
    },
  });
  const responseData = response.data as ResponseType;

  const { pageInfo } = responseData[nestingGraphqlField];
  updatedNestedPaginationInfo = pageInfo;

  updatedNestedRecords = nestedRecords.concat(
    formatData(
      responseData,
      nestingGraphqlField,
      displayColumns,
      hasNesting,
      computeValueOverride,
      pathOverride,
    ),
  );

  return {
    updatedNestedRecords,
    updatedNestedPaginationInfo,
  };
}

export type Node = {
  id: string;
  path?: string;
  metadataJson: Record<string, string>;
  hasNesting: boolean;
  [key: string]: unknown;
};

type ResponseType = {
  [key: string]: {
    displayColumns: Array<DisplayColumn>;
    edges: Array<{ node: Node }>;
    pageInfo: PageInfo;
  };
};

interface ListViewProps<Q extends Record<string, unknown>>
  extends UIContainerProps {
  computeValueOverride?: {
    [key: string]: (
      displayColumn: DisplayColumn,
      node: Node,
    ) => string | JSX.Element;
  };
  constantQueryVariables?: Record<string, unknown>;
  customizableColumns?: boolean;
  displayColumnIdsToFilter?: string[];
  filterActionExcludedRow?: (node: Record<string, unknown>) => boolean;
  graphqlDocument: DocumentNode;
  hasNesting?: (node: Node) => boolean;
  ListViewEmptyState?: JSX.Element;
  mapQueryToNestingVariables?: (
    query: Record<string, unknown>,
  ) => Record<string, unknown>;
  mapQueryToVariables?: (query: Q) => Record<string, unknown>;
  nestingDocument?: DocumentNode;
  nestingResource?: ResourcesEnum;
  onDataChange?: (
    query: Record<string, unknown>,
    data?: Record<string, unknown>,
  ) => void;
  onQueryArgChangeCallback?: (query: Record<string, unknown>) => void;
  pathOverride?: (node: Node) => string;
  resource: ResourcesEnum;
  styleMapping?: Record<string, string>;
  enableNewFilters?: boolean;
  legacyFilterMappers?: {
    queryToFilters: (query: Record<string, unknown>) => Record<string, unknown>;
    queryToGraphqlArguments: (
      query: Record<string, unknown>,
    ) => Record<string, unknown>;
    filtersToLegacyFormat?: (
      query: Record<string, unknown>,
    ) => Record<string, unknown>;
  };
  overrideFilterValue?: OverrideValue;
  refetch?: number | null;
  customViewName?: string;
  overrideCustomColumnValue?: OverrideCustomColumnValue;
  setSelectEverythingCallback?: (selectEverything: boolean) => void;
  totalCount?: number;
}

const onQuerySuccess = (
  setLoading: (loading: boolean) => void,
  onDataChange:
    | ((
        query: Record<string, unknown>,
        data?: Record<string, unknown> | undefined,
      ) => void)
    | undefined,
  graphqlField: string,
  setData: (data: Record<string, unknown> | undefined) => void,
  setFavorites: (favorites: Set<string>) => void,
  resultData: ResponseType,
  variables: Record<string, unknown>,
) => {
  if (onDataChange) {
    onDataChange(variables, resultData);
  }
  const updatedFavoriteIds = resultData[graphqlField]?.edges
    .filter(({ node }) => node.favorited)
    .map(({ node }) => node.id);

  setData(resultData as Record<string, unknown> | undefined);
  setFavorites(new Set([...updatedFavoriteIds]));
  setLoading(false);
};

/**
 * This is used for initial list view query loads to generate a observable
 * object that ApolloCache will subscribe to. We don't want to use this for
 * refetch because we don't need additional subscribers to the query. We want
 * to make this observable to ensure that refetchQueries and other updates to
 * the cache are reflected on the screen without requiring a hard reload.
 */

const executeObservableQuery = (
  setLoading: (loading: boolean) => void,
  setError: (error: ApolloError | undefined) => void,
  onDataChange:
    | ((
        query: Record<string, unknown>,
        data?: Record<string, unknown> | undefined,
      ) => void)
    | undefined,
  client: ApolloClient<unknown>,
  graphqlDocument:
    | DocumentNode
    | TypedDocumentNode<unknown, Record<string, unknown>>,
  graphqlField: string,
  setData: (data: Record<string, unknown> | undefined) => void,
  setFavorites: (favorites: Set<string>) => void,
  fetchPolicy: FetchPolicy,
  variables: Record<string, unknown>,
) => {
  setLoading(true);
  setError(undefined);
  const querySubscription = client
    .watchQuery({
      query: graphqlDocument,
      variables,
      fetchPolicy,
    })
    .subscribe({
      next: (result) => {
        onQuerySuccess(
          setLoading,
          onDataChange,
          graphqlField,
          setData,
          setFavorites,
          result.data as ResponseType,
          variables,
        );
      },
      error: (err: ApolloError) => {
        setError(err);
      },
    });

  return querySubscription;
};

/**
 * Normally we want to use Apollo's provided hooks, however this leads
 * to unforeseen bugs specifically dealing with loading states. When using hooks,
 * the `notifyOnNetworkStatusChange` updates the `loading` value whenever a graphql
 * query is executing. For some reason this would cause an infinite loop causing
 * this query to continuously re-execute. Calling the query manually allows us to
 * have more control over the loading variable and avoid this bug.
 */
const executeQuery = async (
  setLoading: (loading: boolean) => void,
  setError: (error: ApolloError | undefined) => void,
  onDataChange:
    | ((
        query: Record<string, unknown>,
        data?: Record<string, unknown> | undefined,
      ) => void)
    | undefined,
  client: ApolloClient<unknown>,
  graphqlDocument:
    | DocumentNode
    | TypedDocumentNode<unknown, Record<string, unknown>>,
  graphqlField: string,
  setData: (data: Record<string, unknown> | undefined) => void,
  setFavorites: (favorites: Set<string>) => void,
  fetchPolicy: FetchPolicy,
  variables: Record<string, unknown>,
) => {
  setLoading(true);
  setError(undefined);
  const {
    data: responseData,
    error: responseError,
  }: ApolloQueryResult<unknown> = await client.query({
    query: graphqlDocument,
    variables,
    fetchPolicy,
  });
  onQuerySuccess(
    setLoading,
    onDataChange,
    graphqlField,
    setData,
    setFavorites,
    responseData as ResponseType,
    variables,
  );

  setError(responseError);
};

/**
 * Declare the debounced query outside the component scope to prevent
 * re-creating the debounced function on every render.
 */
const debouncedExecuteQuery = debounce(executeQuery, 300, {
  leading: false,
  trailing: true,
});

/**
 * Renders a list of records.
 * Expects a graphql query function which implements a generated "List" fragment.
 * The fragment contains all information required to render the list of records.
 */
function ListView<
  Q extends Record<string, unknown>,
  D extends Record<string, unknown>,
>({
  className,
  computeValueOverride,
  constantQueryParams,
  constantQueryVariables = {},
  customizableColumns = true,
  displayColumnIdsToFilter,
  draggableMutation = false,
  filterActionExcludedRow,
  graphqlDocument,
  hasNesting,
  ListViewEmptyState,
  mapQueryToNestingVariables = (query) => query,
  mapQueryToVariables = (query) => query,
  nestingDocument,
  nestingResource,
  onDataChange,
  onQueryArgChangeCallback,
  pathOverride,
  resource,
  styleMapping = {},
  initialQuery = {},
  enableNewFilters = false,
  legacyFilterMappers,
  overrideFilterValue = {},
  refetch,
  customViewName,
  filterIdsToRemove,
  overrideCustomColumnValue = {},
  setSelectEverythingCallback,
  totalCount,
  ...props
}: ListViewProps<Q> & SharedEntityTableViewProps<D>) {
  const {
    ui: { isGhosting },
  } = Gon.gon;

  const [data, setData] = useState<Record<string, unknown> | undefined>(
    undefined,
  );
  const [error, setError] = useState<ApolloError | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [nestedRecords, setNestedRecords] = useState<Record<string, Array<D>>>(
    {},
  );
  const [isNestedRecordsLoading, setIsNestedRecordsLoading] = useState<
    Record<string, boolean>
  >({});
  const [nestedPaginationInfo, setNestedPaginationInfo] = useState<
    Record<string, PageInfo | null>
  >({});
  const client = useApolloClient();
  const [getFilters] = useQueryParams();

  const { view, loading: viewLoading } = useView(
    customViewName || `${resource}_list_view`,
  );
  const [favorites, setFavorites] = useState<Set<string>>();

  const graphqlField = RESOURCES[resource].graphql_fields?.list_view;

  const {
    data: filtersData,
    loading: filtersLoading,
    error: filtersError,
  } = useListViewFiltersQuery({
    skip: !enableNewFilters,
    variables: {
      // TODO(stephane-mt): Change the typscript type of `resource`
      // to the generated graphql type `ResourceEnum`.
      resource: resource as ResourceEnum,
    },
  });

  const filters =
    !filtersLoading &&
    !filtersError &&
    filtersData &&
    mapLogicalFieldsToFilters(
      filtersData.logicalFormFields,
      overrideFilterValue,
    );

  // If specifying to refetch manually, bypass cache
  const fetchPolicy = refetch !== undefined ? "network-only" : "cache-first";
  const scopedParamName = getScopedParamName(resource);

  // We need to call the useEffect hook below when either of these values change.
  // Since react compares values by reference and not value, an infinite loop will occur,
  // when comparing objects. A simple (but slightly hacky) solution is to stringify these
  // complex data structures so that they can be compared by value.
  const stringifiedVariables = JSON.stringify(constantQueryVariables);
  const stringifiedParams = JSON.stringify(constantQueryParams);
  useEffect(() => {
    if (!isGhosting && enableNewFilters && !view) {
      return undefined;
    }
    const parsedQuery = parseQuery<Record<string, unknown>>(scopedParamName);
    const query = {
      ...parsedQuery,
      ...(isEmptyQuery(parsedQuery, constantQueryParams ?? [])
        ? initialQuery
        : {}),
    };

    const paginationParams = cursorPaginationParamsFn(
      null,
      query,
      {
        page: query.page || INITIAL_PAGINATION.page,
        perPage: query.perPage || INITIAL_PAGINATION.perPage,
      },
      query.paginationDirection,
    );

    // Default filters set in `overrideFilterValue` prop
    const defaultFilters = Object.keys(overrideFilterValue).reduce(
      (acc, filterId) => {
        if (overrideFilterValue[filterId].default) {
          return {
            ...acc,
            [filterId]: overrideFilterValue[filterId].value,
          };
        }
        return acc;
      },
      {},
    );

    // Filters from url in new format
    let parsedFiltersFromUrl = enableNewFilters
      ? mapQueryToVariables(getFilters(resource) as Q)
      : {};
    if (legacyFilterMappers) {
      // Apply legacy filter if they exist. New format filter take priority
      parsedFiltersFromUrl = omitBy(
        {
          ...legacyFilterMappers.queryToGraphqlArguments(query as Q),
          ...parsedFiltersFromUrl,
        },
        isNil,
      );
    }

    let filtersToApply = {};
    if (!isEmpty(parsedFiltersFromUrl)) {
      filtersToApply = parsedFiltersFromUrl;
    } else {
      filtersToApply = mapQueryToVariables(defaultFilters as Q);
    }

    const args = {
      ...omitBy(mapQueryToVariables(query as Q), isNil),
      ...omitBy(filtersToApply, isNil),
      orderBy: JSON.stringify(query.orderBy),
      favoritesOnly: JSON.parse(
        (query.favoritesOnly || "false") as string,
      ) as boolean,
      ...constantQueryVariables,
      ...paginationParams,
    };

    const subscription = executeObservableQuery(
      setLoading,
      setError,
      onDataChange,
      client,
      graphqlDocument,
      graphqlField,
      setData,
      setFavorites,
      fetchPolicy,
      args,
    );

    return () => {
      subscription.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resource, stringifiedVariables, stringifiedParams, view, refetch]);

  const handleRefetch = async (
    options: {
      cursorPaginationParams: CursorPaginationInput;
      query: Q;
    },
    debounceQuery,
  ) => {
    setNestedPaginationInfo({});
    setNestedRecords({});
    const { cursorPaginationParams, query } = options;

    let parsedFiltersFromUrl = enableNewFilters
      ? mapQueryToVariables(getFilters(resource) as Q)
      : {};
    if (legacyFilterMappers) {
      parsedFiltersFromUrl = {
        ...legacyFilterMappers.queryToGraphqlArguments(query),
        ...parsedFiltersFromUrl,
      };
    }
    const queryFn = debounceQuery ? debouncedExecuteQuery : executeQuery;

    const queryArgs = {
      ...mapQueryToVariables(query),
      ...parsedFiltersFromUrl,
      orderBy: JSON.stringify(query.orderBy),
      favoritesOnly: JSON.parse(
        (query.favoritesOnly || "false") as string,
      ) as boolean,
      ...cursorPaginationParams,
      ...constantQueryVariables,
    };

    await queryFn(
      setLoading,
      setError,
      onDataChange,
      client,
      graphqlDocument,
      graphqlField,
      setData,
      setFavorites,
      fetchPolicy,
      {
        ...queryArgs,
      },
    );

    if (onQueryArgChangeCallback) {
      onQueryArgChangeCallback(queryArgs);
    }
  };

  invariant(
    graphqlField,
    `The resource you passed to <ListView /> (${resource}) has no corresponding graphql field for this component. Did you forget to update resources.rb?`,
  );
  const waitingForData = loading || !data?.[graphqlField] || error;

  const displayColumns = waitingForData
    ? []
    : computeDisplayColumns(
        data as ResponseType,
        displayColumnIdsToFilter,
        graphqlField,
        overrideCustomColumnValue,
      );

  const records: Array<D> = waitingForData
    ? []
    : formatData(
        data as ResponseType,
        graphqlField,
        displayColumns,
        hasNesting,
        computeValueOverride,
        pathOverride,
      );

  const handleNestedRefetch = async (
    query: Record<string, unknown>,
    id: string,
    action: NestingDataActions,
  ) => {
    if (!nestingDocument) return;

    setIsNestedRecordsLoading({
      ...isNestedRecordsLoading,
      [id]: true,
    });

    const { updatedNestedRecords, updatedNestedPaginationInfo } =
      await getNestedData(
        client,
        nestingDocument,
        nestedRecords[id],
        nestedPaginationInfo[id],
        query,
        id,
        action,
        nestingResource !== undefined
          ? RESOURCES[nestingResource]?.graphql_fields?.list_view
          : "",
        displayColumns,
        mapQueryToNestingVariables,
        constantQueryVariables,
        hasNesting,
        pathOverride,
        computeValueOverride,
      );

    setIsNestedRecordsLoading({
      ...isNestedRecordsLoading,
      [id]: false,
    });

    setNestedRecords({
      ...nestedRecords,
      [id]: updatedNestedRecords,
    });

    setNestedPaginationInfo({
      ...nestedPaginationInfo,
      [id]: updatedNestedPaginationInfo,
    });
  };

  const hasMoreNestedData = (id: string) =>
    nestedPaginationInfo[id]?.hasNextPage || false;

  if (
    ListViewEmptyState &&
    !loading &&
    records.length === 0 &&
    isEmptyQuery(
      parseQuery<Record<string, unknown>>(scopedParamName),
      constantQueryParams ?? [],
    )
  ) {
    return <div>{ListViewEmptyState}</div>;
  }

  const actionExcludedRows: string[] =
    waitingForData || typeof filterActionExcludedRow !== "function"
      ? []
      : (data as ResponseType)[graphqlField]?.edges.reduce<Array<string>>(
          (acc, { node }) => {
            if (filterActionExcludedRow(node)) {
              return [...acc, node.id];
            }
            return acc;
          },
          [],
        );

  const draggableRefetchQuery = () =>
    client.query({
      query: graphqlDocument,
      variables: constantQueryVariables,
      fetchPolicy: "network-only",
    });

  return (
    <EntityTableView
      {...props}
      actionExcludedRows={actionExcludedRows}
      className={className}
      cursorPagination={{
        ...(data as ResponseType)?.[graphqlField]?.pageInfo,
      }}
      customizableColumns={customizableColumns}
      data={records}
      displayColumns={displayColumns}
      draggableMutation={draggableMutation}
      draggableRefetch={draggableRefetchQuery}
      enableNewFilters={enableNewFilters}
      favorites={favorites}
      filters={(filters as FilterType[]) || undefined}
      filtersLoading={filtersLoading}
      filtersToLegacyFormat={legacyFilterMappers?.filtersToLegacyFormat}
      hasMoreNestedData={hasMoreNestedData}
      initialQuery={initialQuery}
      isNestedDataLoading={isNestedRecordsLoading}
      legacyQueryToFilters={legacyFilterMappers?.queryToFilters}
      loading={loading || viewLoading}
      nestedData={nestedRecords}
      onNestedQueryArgChange={handleNestedRefetch}
      onQueryArgChange={handleRefetch}
      onSortChange={(columnName) => {
        const eventName = `${resource}_sorted_on_${columnName}`.toUpperCase();
        trackEvent(null, TABLE_SORT_ACTIONS[eventName]);
      }}
      renderDrawerContent={getDrawerContent}
      renderSource={RenderSource.ListView}
      filterIdsToRemove={filterIdsToRemove}
      resource={resource}
      scopedParamName={scopedParamName}
      styleMapping={computeStyleMapping(styleMapping, displayColumns)}
      usingPersistedViews={!isGhosting}
      view={view || undefined}
      nestingResource={nestingResource}
      setSelectEverythingCallback={setSelectEverythingCallback}
      totalCount={totalCount}
      overflowStyleMapping={computeOverflowStyleMapping(displayColumns)}
    />
  );
}
export default ListView;
