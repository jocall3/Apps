import React, { ReactNode, useState, useEffect } from "react";
import * as Sentry from "@sentry/browser";
import { isEmpty, omit, omitBy } from "lodash";
import { cn } from "~/common/utilities/cn";
import { ResourcesEnum } from "~/generated/dashboard/types/resources";
import {
  CombinedQuery,
  EntityTableViewQuery,
  PAGINATION_NEXT,
  PAGINATION_PREVIOUS,
  parseQuery,
  replaceSearchParams,
} from "~/common/utilities/queryString";
import {
  ExportObjectEnum,
  DisplayColumn,
  PageInfo,
  View,
} from "../../generated/dashboard/graphqlSchema";
import EntityTableViewCustomColumns from "./EntityTableViewCustomColumns";
import SearchContainer, {
  SearchContainerProps,
} from "../containers/SearchContainer";
import { CursorPaginationInput } from "../types/CursorPaginationInput";
import {
  Heading,
  IndexTable,
  IndexTableSkeletonLoader,
  PaginationRow2,
} from "../../common/ui-components";
import ExportDataButton from "./ExportDataButton";
import { Column } from "./ColumnSelectorDropdown";
import {
  NestingDataActions,
  IndexTableProps,
} from "../../common/ui-components/IndexTable/IndexTable";
import { useMountEffect } from "../../common/utilities/useMountEffect";
import { defaultColumnsAsDataMapping } from "../../common/utilities/defaultColumnsDataMapping";
import Stack from "../../common/ui-components/Stack/Stack";
import { DraggableMutation } from "./Draggables";

export const INITIAL_PAGINATION = {
  total: 0,
  page: 1,
  perPage: 25,
};

export enum RenderSource {
  ListView = "list_view",
}

export type PaginationParams = {
  page: number;
  perPage: number;
};

type PaginationDirection = "previous" | "next";

export interface SharedEntityTableViewProps<D extends Record<string, unknown>>
  extends Omit<IndexTableProps<D>, "rowHighlightFunction">,
    Omit<SearchContainerProps, "updateQuery" | "setAppliedFiltersCount"> {
  /** Sets the content immediately below the table. */
  belowTableContent?: React.ReactNode;
  /** Sets the content immediately above the table. */
  children?: ReactNode;
  /** Query string parameters which are not controlled by this component.
   *
   * These parameters are ignored when determining if the current query is empty (i.e., no filters are applied). */
  constantQueryParams?: Array<string>;
  /** Renders pagination if `hasNextPage` or `hasPreviousPage` is `true`. Defaults to `false`. */
  cursorPagination?: PageInfo;
  /** Sets the default number of records per page in paginated ListViews.
   *
   * Defaults to `25`.
   */
  defaultPerPage?: number;
  /** When `true`, prevents the URL query string from being updated when the filters or pagination is changed.  */
  disableQueryURLParams?: boolean;
  /** Callback that runs onDragEnd that takes in an `id` and `sortableId`.
   * When callback is passed in, draggables are enabled and icon appears to the left of the item.
   */
  draggableMutation?: DraggableMutation | false;
  /** When `true`, renders a button to enable data export ot the user. */
  enableExportData?: boolean;
  /** Renders a button to the upper-right of `<SearchContainer>`, right of `newBulkEntityButton`. */
  newEntityButton?: React.ReactNode;
  /**
   * Callback function that gets called when the user hits the sort button on a sortable column.
   */
  onSortChange?: (columnName: string) => void;
  /** When function returns `true`, applies an italic font to table row.
   *
   * Used to illustrate ephemeral states such as a row showing a pending transction, or a deleted API key, for example.
   */
  rowHighlightFunction?: (dataRow: { [K in keyof D]: D[K] }) => boolean;
  /** When `true`, shows pagination even if disabled. */
  showDisabledPagination?: boolean;
  /** When `true`, renders search container. */
  showSearchContainer?: boolean;
  /** Renders the table subtitle. */
  subtitle?: ReactNode;
  /** Renders the table title. */
  title?: ReactNode;
  /** Sets content below entity buttons. */
  rightHeaderContent?: React.ReactNode;
  /** Used to indicate what is the parent component which is rendering EntityTableView */
  renderSource?: RenderSource;
  /** Sets the initial query for the filters */
  initialQuery?: Record<string, unknown>;
  /** Flag to enable the new filter UI */
  enableNewFilters?: boolean;
  /** Used to indicate when the list of available filters is loading. */
  filtersLoading?: boolean;
  /** Mapping function to convert the legacy filter format to the new format */
  legacyQueryToFilters?: (
    query: Record<string, unknown>,
  ) => Record<string, unknown>;
  /** Mapping function to convert the new filter format to the old format (for CSV exports) */
  filtersToLegacyFormat?: (
    query: Record<string, unknown>,
  ) => Record<string, unknown>;
  /** View object for persisting view documents */
  view?: View;
  setSelectedRowCallback?: (ids: string[]) => void;
  setSelectEverythingCallback?: (selectEverything: boolean) => void;
  initialSelectedRows?: string[];
  filterIdsToRemove?: string[];
  /** Scoped name to further namespace URL params */
  scopedParamName?: string;
  overrideRowLinkClickHandler?: (url: string) => void;
}

type EntityTableViewProps<
  D extends Record<string, unknown>,
  Q extends Record<string, unknown>,
> = {
  /** When `true`, allows user to customize which columns are displayed in the table. */
  customizableColumns?: boolean;
  /** Sets the data for the table cells. Each item should have an id. */
  data: Array<D>;
  /** On load more or top level filter changes, this query executes. */
  onNestedQueryArgChange?: (
    query: Q,
    id: string,
    action: NestingDataActions,
  ) => Promise<void>;
  /** On pagination or filter change, this query executes. */
  onQueryArgChange: (
    options: {
      cursorPaginationParams: CursorPaginationInput;
      query: Q;
      emptyQuery?: boolean;
      paginationParams?: PaginationParams;
    },
    debounceQuery?: boolean,
  ) => Promise<void>;
  /** Overrides resource when passed in for "Export CSV" button. */
  nestingResource?: ResourcesEnum;
};

// If going next, return pagination for first 25 after endCursor
// If going previous, return pagination for last 25 before startCursor
export const cursorPaginationParams = (
  cursorPagination: PageInfo | null,
  query: EntityTableViewQuery,
  pagination: { page: number; perPage: number },
  paginationDirection?: PaginationDirection,
): CursorPaginationInput => {
  const after =
    paginationDirection === PAGINATION_NEXT
      ? cursorPagination?.endCursor || query.endCursor
      : undefined;
  const before =
    paginationDirection === PAGINATION_PREVIOUS
      ? cursorPagination?.startCursor || query.startCursor
      : undefined;
  const last =
    paginationDirection === PAGINATION_PREVIOUS
      ? pagination.perPage
      : undefined;
  const first =
    paginationDirection !== PAGINATION_PREVIOUS
      ? pagination.perPage
      : undefined;

  return {
    after,
    before,
    last,
    first,
  };
};

export const isEmptyQuery = (
  query: EntityTableViewQuery,
  baseQueryValues: Array<string>,
) => {
  const searchParams = omit(query, baseQueryValues);
  const nonemptySearchParams = omitBy(
    searchParams,
    (value) => typeof value === "string" && value === "",
  );
  return Object.values(nonemptySearchParams).filter(Boolean).length === 0;
};

function EntityTableView<
  D extends Record<string, unknown>,
  Q extends Record<string, unknown>,
>({
  actionExcludedRows,
  actions,
  additionalSearchComponents = [],
  belowTableContent,
  children,
  className = "",
  constantQueryParams: additionalQueryValues = [],
  cursorPagination = { hasNextPage: false, hasPreviousPage: false },
  customizableColumns = false,
  data,
  dataMapping,
  defaultPerPage = INITIAL_PAGINATION.perPage,
  defaultSearchComponents = [],
  disableActionButtons,
  disableActionsHoverMessage,
  disableBulkActions = false,
  disableMetadata,
  disableQueryURLParams,
  displayColumns,
  draggableMutation = false,
  draggableRefetch,
  emptyDataRowText,
  enableActions,
  enableExportData,
  expandedData,
  exportDataParams,
  favorites,
  favoritesEnabled = false,
  filters,
  fullWidth,
  inCard = false,
  hasMoreNestedData,
  horizontalDefaultSearchComponents = false,
  initialShowSearchArea,
  isNestedDataLoading,
  itemsSelectedString,
  loading,
  metadataMapping,
  nestedData,
  nestingClickBehavior,
  nestingResource,
  newEntityButton,
  onColumnSelectionChange,
  onSortChange,
  onNestedQueryArgChange,
  onQueryArgChange,
  renderCustomActions,
  renderCustomActionsHeader,
  renderDrawerContent,
  renderHeader = true,
  resource,
  rightHeaderContent,
  rowHighlightFunction,
  scrollX,
  stickyHeader,
  selectAllItemsString,
  selectedColumns,
  selectedMetadataColumns,
  showDisabledPagination = true,
  showSearchContainer = true,
  stacked = false,
  styleMapping,
  subtitle,
  summaryRows = false,
  title,
  totalCount,
  initialQuery = {},
  renderSource,
  enableNewFilters,
  filtersLoading,
  legacyQueryToFilters,
  filtersToLegacyFormat,
  setSelectedRowCallback,
  setSelectEverythingCallback,
  initialSelectedRows,
  filterIdsToRemove,
  scopedParamName,
  hideAllCheckboxes,
  overrideRowLinkClickHandler,
  overflowStyleMapping,
}: EntityTableViewProps<D, Q> &
  SharedEntityTableViewProps<D> & {
    dataMapping: Record<string, React.ReactNode>;
    displayColumns?: Array<DisplayColumn | Column>;
  }) {
  const initialParse = parseQuery(scopedParamName);
  const [pagination, setPagination] = useState({
    page: initialParse.page ? initialParse.page : INITIAL_PAGINATION.page,
    perPage: initialParse.perPage ? initialParse.perPage : defaultPerPage,
  });
  const [query, setQuery] = useState<CombinedQuery<Record<string, unknown>>>({
    ...initialParse,
    ...(isEmptyQuery(initialParse, additionalQueryValues) ? initialQuery : {}),
  });

  const sortableColumns = displayColumns
    ?.filter((column) => "sortColumn" in column && column.sortColumn !== "")
    .reduce((accumulator: string[], column) => [...accumulator, column.id], []);

  const columnIdToModel = displayColumns?.reduce(
    (acc: Record<string, string>, column) => {
      if ("sortColumn" in column && column.sortColumn) {
        acc[column.id] = column.sortColumn;
      }
      return acc;
    },
    {},
  );

  const [appliedFiltersCount, setAppliedFiltersCount] = useState<number>(0);

  // This component doesn't always unmount/remount
  //   (ListView has react optimizations that doesn't remount on tab switches but just changes props)
  // This forces on rerenders to reset all states managed by this component.
  // Stringify the objects to compare by value and prevent infinite rerenders
  const stringifiedParams = JSON.stringify(initialParse);
  const stringifiedInitialQuery = JSON.stringify(initialQuery);
  useEffect(() => {
    setPagination({
      page: initialParse.page ? initialParse.page : INITIAL_PAGINATION.page,
      perPage: initialParse.perPage ? initialParse.perPage : defaultPerPage,
    });
    setQuery({
      ...(isEmptyQuery(initialParse, additionalQueryValues)
        ? initialQuery
        : {}),
      ...parseQuery(scopedParamName),
    });
    // Dependencies are exhaustive, but eslint doesn't understand about stringified objects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    initialParse.page,
    initialParse.perPage,
    stringifiedParams,
    defaultPerPage,
    stringifiedInitialQuery,
    scopedParamName,
  ]);

  useMountEffect(() => {
    if (renderSource === RenderSource.ListView) {
      return;
    }
    // Run once on initial render if url contains query params
    if (!isEmptyQuery(query, additionalQueryValues)) {
      onQueryArgChange({
        cursorPaginationParams: cursorPaginationParams(
          cursorPagination,
          query,
          pagination,
          query.paginationDirection,
        ),
        query: omitBy(
          query,
          (value) => typeof value === "string" && value === "",
        ) as Q,
        emptyQuery: isEmptyQuery(query, additionalQueryValues),
        paginationParams: pagination,
      }).catch((err) => {
        Sentry.captureException(err);
      });
    }
  });

  const onPerPageClick = (perPage: number) => {
    const newPagination = {
      ...pagination,
      page: INITIAL_PAGINATION.page,
      perPage,
    };
    // pagination page and perPage are saved in URL for range calculations
    const newQuery = {
      ...query,
      page: INITIAL_PAGINATION.page,
      perPage,
    };

    if (!disableQueryURLParams) {
      replaceSearchParams(newQuery, scopedParamName);
    }

    setQuery(newQuery);
    setPagination(newPagination);
    onQueryArgChange({
      cursorPaginationParams: {
        after: undefined,
        before: undefined,
        last: undefined,
        first: perPage,
      },
      query: omitBy(
        query,
        (value) => typeof value === "string" && value === "",
      ) as Q,
      emptyQuery: isEmptyQuery(newQuery, additionalQueryValues),
      paginationParams: pagination,
    }).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const onPaginationClick = (page: number) => {
    const paginationDirection: PaginationDirection =
      pagination.page > page ? PAGINATION_PREVIOUS : PAGINATION_NEXT;
    const newPagination = { ...pagination, page };
    // pagination page and perPage are saved in URL for range calculations
    const newQuery = {
      ...query,
      paginationDirection,
      page,
      perPage: pagination.perPage,
      startCursor: cursorPagination.startCursor || undefined,
      endCursor: cursorPagination.endCursor || undefined,
    };

    if (!disableQueryURLParams) {
      replaceSearchParams(newQuery, scopedParamName);
    }

    setQuery(newQuery);
    setPagination(newPagination);
    onQueryArgChange({
      cursorPaginationParams: cursorPaginationParams(
        cursorPagination,
        query,
        pagination,
        paginationDirection,
      ),
      query: omitBy(
        query,
        (value) => typeof value === "string" && value === "",
      ) as Q,
      emptyQuery: isEmptyQuery(newQuery, additionalQueryValues),
      paginationParams: newPagination,
    }).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const updateQueryAndPagination = (
    input: Record<string, unknown>,
    debounceQuery?: boolean,
  ) => {
    const newQuery = {
      ...query,
      ...input,
      ...INITIAL_PAGINATION,
      paginationDirection: undefined,
      startCursor: undefined,
      endCursor: undefined,
    };

    if (!disableQueryURLParams) {
      replaceSearchParams(newQuery, scopedParamName);
    }

    setQuery(newQuery);
    setPagination(INITIAL_PAGINATION);
    onQueryArgChange(
      {
        cursorPaginationParams: {
          after: undefined,
          before: undefined,
          last: undefined,
          first: 25,
        },
        query: omitBy(
          newQuery,
          (value) => typeof value === "string" && value === "",
        ) as Q,
        emptyQuery: isEmptyQuery(newQuery, additionalQueryValues),
        paginationParams: pagination,
      },
      debounceQuery,
    ).catch((err) => {
      Sentry.captureException(err);
    });
  };

  const updateNestedData = (id: string, action: NestingDataActions) => {
    const newQuery = {
      ...query,
    };

    if (onNestedQueryArgChange)
      void onNestedQueryArgChange(newQuery as Q, id, action);
  };

  let container;

  if (loading) {
    const headers: Array<React.ReactNode> = [];
    const headerStyles: Array<string | null> = [];
    Object.keys(dataMapping).forEach((key) => {
      headers.push(dataMapping[key]);
      headerStyles.push(styleMapping ? styleMapping[key] : null);
    });

    container = (
      <IndexTableSkeletonLoader
        headers={headers}
        numRows={Math.floor(INITIAL_PAGINATION.perPage / 2)}
        headerStyles={headerStyles}
      />
    );
  } else {
    container = (
      <IndexTable
        actionExcludedRows={actionExcludedRows}
        actions={actions}
        className={className}
        columnIdToModel={columnIdToModel}
        data={data}
        dataMapping={dataMapping}
        disableActionButtons={disableActionButtons}
        disableActionsHoverMessage={disableActionsHoverMessage}
        disableBulkActions={disableBulkActions}
        disableDraggableRows={appliedFiltersCount > 0}
        draggableMutation={draggableMutation}
        draggableRefetch={draggableRefetch}
        emptyDataRowText={emptyDataRowText}
        enableActions={enableActions}
        expandedData={expandedData}
        favoritesEnabled={favoritesEnabled}
        favorites={favorites}
        fullWidth={fullWidth}
        inCard={inCard}
        hasFilters={filters && true}
        hasMoreNestedData={hasMoreNestedData}
        hideAllCheckboxes={hideAllCheckboxes}
        isNestedDataLoading={isNestedDataLoading}
        itemsSelectedString={itemsSelectedString}
        metadataMapping={metadataMapping}
        nestedData={nestedData}
        nestingClickBehavior={nestingClickBehavior}
        onSortChange={onSortChange}
        orderBy={query.orderBy}
        resource={resource}
        renderCustomActions={renderCustomActions}
        renderCustomActionsHeader={renderCustomActionsHeader}
        renderDrawerContent={renderDrawerContent}
        renderHeader={renderHeader}
        rowHighlightFunction={rowHighlightFunction}
        scrollX={scrollX}
        stickyHeader={stickyHeader}
        selectAllItemsString={selectAllItemsString}
        sortableColumns={sortableColumns}
        stacked={stacked}
        styleMapping={styleMapping}
        summaryRows={summaryRows}
        totalCount={totalCount}
        updateNestedData={updateNestedData}
        updateQuery={updateQueryAndPagination}
        setSelectedRowCallback={setSelectedRowCallback}
        setSelectEverythingCallback={setSelectEverythingCallback}
        initialSelectedRows={initialSelectedRows}
        overrideRowLinkClickHandler={overrideRowLinkClickHandler}
        overflowStyleMapping={overflowStyleMapping}
      />
    );
  }

  const shouldShowSearchContainer =
    (additionalSearchComponents.length ||
      defaultSearchComponents.length ||
      filters?.length ||
      customizableColumns) &&
    showSearchContainer;

  const hasFirstTitle =
    defaultSearchComponents.length &&
    (defaultSearchComponents[0].includeTopFilterMargin ||
      defaultSearchComponents[0].label);

  const exportDataButton = enableExportData && resource && (
    <div className={cn("mb-4 justify-self-end", { "mt-2": hasFirstTitle })}>
      <ExportDataButton
        exportableType={
          (nestingResource as ExportObjectEnum) ||
          (resource as ExportObjectEnum)
        }
        exportDataParams={exportDataParams}
        scopedParamName={scopedParamName}
      />
    </div>
  );

  return (
    <Stack
      className={cn(
        "grid-cols-1 gap-4",
        (showDisabledPagination ||
          cursorPagination.hasPreviousPage ||
          cursorPagination.hasNextPage) &&
          "grid-rows-[minmax(100px,_1fr)_32px] has-[>*:nth-child(3)]:grid-rows-[auto_minmax(100px,_1fr)_32px]",
      )}
    >
      {(title || subtitle || newEntityButton) && (
        <div className="flex items-center justify-between gap-6">
          {(title || subtitle) && (
            <Stack>
              {title && (
                <Heading level="h2" size="l">
                  {title}
                </Heading>
              )}
              {subtitle && (
                <div className="max-w-md text-sm text-gray-600">{subtitle}</div>
              )}
            </Stack>
          )}
          <div className="flex flex-wrap">
            {newEntityButton && <div>{newEntityButton}</div>}
          </div>
        </div>
      )}
      <div className="col-span-1">
        {shouldShowSearchContainer && (
          <SearchContainer
            additionalSearchComponents={additionalSearchComponents}
            alwaysVisible={false}
            customizableColumns={customizableColumns}
            defaultSearchComponents={defaultSearchComponents}
            disableMetadata={disableMetadata}
            displayColumns={displayColumns}
            enableExportData={enableExportData}
            exportDataParams={exportDataParams}
            filters={filters}
            fullWidth={fullWidth}
            horizontalDefaultSearchComponents={
              horizontalDefaultSearchComponents
            }
            initialShowSearchArea={
              initialShowSearchArea !== undefined
                ? initialShowSearchArea
                : !isEmptyQuery(query, additionalQueryValues)
            }
            loading={loading}
            onColumnSelectionChange={onColumnSelectionChange}
            query={query}
            resource={resource}
            selectedColumns={selectedColumns}
            selectedMetadataColumns={selectedMetadataColumns}
            setAppliedFiltersCount={setAppliedFiltersCount}
            updateQuery={updateQueryAndPagination}
            enableNewFilters={enableNewFilters}
            filtersLoading={filtersLoading}
            legacyQueryToFilters={legacyQueryToFilters}
            filtersToLegacyFormat={filtersToLegacyFormat}
            filterIdsToRemove={filterIdsToRemove}
          >
            <div className="flex flex-row gap-3">
              {!!rightHeaderContent && rightHeaderContent}
              {exportDataButton}
            </div>
          </SearchContainer>
        )}
        {!shouldShowSearchContainer && exportDataButton}
        {children}
        {container}
        {belowTableContent}
      </div>

      {(showDisabledPagination ||
        cursorPagination.hasPreviousPage ||
        cursorPagination.hasNextPage) && (
        <PaginationRow2
          {...pagination}
          disabled={loading}
          onClick={onPaginationClick}
          pageLowerBound={
            pagination.perPage * (pagination.page - 1) +
            (data.length > 0 ? 1 : 0)
          }
          pageUpperBound={
            Math.min(data.length, pagination.perPage) +
            pagination.perPage * (pagination.page - 1)
          }
          hasPrevPage={cursorPagination.hasPreviousPage}
          hasNextPage={cursorPagination.hasNextPage}
          onPerPageClick={onPerPageClick}
        />
      )}
    </Stack>
  );
}

/**
 * Creates a table with filters and pagination. Builds the UI of `<ListView>`.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-tables-entitytableview--docs)
 */
function ColumnSelectorWrapper<
  D extends Record<string, unknown>,
  Q extends Record<string, unknown>,
>({
  customizableColumns,
  displayColumns,
  dataMapping = {},
  view,
  usingPersistedViews,
  ...props
}: EntityTableViewProps<D, Q> &
  SharedEntityTableViewProps<D> & {
    dataMapping?: Record<string, React.ReactNode>;
    displayColumns?: Array<DisplayColumn>;
    view?: View;
    usingPersistedViews?: boolean;
  }) {
  // We want to avoid passing in a null `view` into EntityTableViewCustomColumns.
  // This greatly simplifies the process of setting the default selected columns.
  return customizableColumns &&
    ((usingPersistedViews && view) || !usingPersistedViews) ? (
    <EntityTableViewCustomColumns
      displayColumns={displayColumns}
      dataMapping={dataMapping}
      view={view}
      usingPersistedViews={usingPersistedViews || false}
      scopedParamName={props.scopedParamName}
    >
      {({
        selectedColumns,
        selectedMetadataColumns,
        dataMapping: computedDataMapping,
        displayColumns: computedDisplayColumns,
        metadataMapping,
        onColumnSelectionChange,
      }) => (
        <EntityTableView
          {...props}
          displayColumns={computedDisplayColumns}
          selectedColumns={selectedColumns}
          selectedMetadataColumns={selectedMetadataColumns}
          dataMapping={computedDataMapping}
          metadataMapping={metadataMapping}
          onColumnSelectionChange={onColumnSelectionChange}
          customizableColumns={customizableColumns}
          view={view}
        />
      )}
    </EntityTableViewCustomColumns>
  ) : (
    <EntityTableView
      {...props}
      customizableColumns={customizableColumns}
      dataMapping={
        isEmpty(dataMapping)
          ? defaultColumnsAsDataMapping(displayColumns)
          : dataMapping
      }
    />
  );
}

export default ColumnSelectorWrapper;
