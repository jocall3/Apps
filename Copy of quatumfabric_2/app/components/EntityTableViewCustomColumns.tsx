import React, { useState } from "react";
import invariant from "ts-invariant";
import useViewDocument from "~/common/utilities/persisted_views/useViewDocument";
import { DisplayColumnTypeEnum } from "~/generated/dashboard/types/displayColumnTypeEnum";
import { parse, replaceSearchParams } from "../../common/utilities/queryString";
import {
  DisplayColumn,
  View,
  ViewDocumentTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import { Column } from "./ColumnSelectorDropdown";

const computeDataMapping = (
  dataMapping: Record<string, string | React.ReactNode>,
  defaultColumns: Array<string>,
  selectedColumns: Array<string> = [],
  selectedMetadataColumns: Array<string> = [],
) => {
  if (selectedColumns.length === 0 && selectedMetadataColumns.length === 0) {
    return Object.keys(dataMapping).reduce(
      (acc, columnId) =>
        defaultColumns.includes(columnId)
          ? { ...acc, [columnId]: dataMapping[columnId] }
          : acc,
      {},
    );
  }

  return Object.keys(dataMapping).reduce((acc, columnId) => {
    if (selectedColumns.find((column) => column === columnId)) {
      return {
        ...acc,
        [columnId]: dataMapping[columnId],
      };
    }
    return acc;
  }, {});
};

const computeDisplayColumns = (
  simpleDataMapping: Record<string, React.ReactNode>,
  displayColumns: Array<DisplayColumn>,
) => {
  if (displayColumns.length) {
    return displayColumns;
  }

  return Object.keys(simpleDataMapping).reduce<Array<Column>>((acc, key) => {
    invariant(
      typeof simpleDataMapping[key] === "string",
      "The column selector does not support data mappings which contain react nodes.",
    );
    return [
      ...acc,
      {
        id: key,
        label: simpleDataMapping[key] as string,
      },
    ];
  }, []);
};

function parseQuery(scopedParamName?: string): {
  selectedColumns: Array<string>;
  selectedMetadataColumns: Array<string>;
} {
  const { selectedColumns, selectedMetadataColumns } = scopedParamName
    ? parse(
        // if scopedParamName supplied, further parse the specific paramName parameters
        (parse(window.location.search)[scopedParamName] as
          | string
          | undefined) || "",
      )
    : parse(window.location.search);

  return {
    selectedColumns: Array.isArray(selectedColumns)
      ? (selectedColumns as Array<string>)
      : [],
    selectedMetadataColumns: Array.isArray(selectedMetadataColumns)
      ? (selectedMetadataColumns as Array<string>)
      : [],
  };
}

type CustomColumnArgs = {
  selectedColumns?: Array<string>;
  selectedMetadataColumns?: Array<string>;
  onColumnSelectionChange?: (change: ColumnSelectionType) => void;
  dataMapping: Record<string, React.ReactNode>;
  displayColumns: Array<Column>;
  metadataMapping: Record<string, string>;
};

type ColumnSelectionType = Record<string, Array<string>>;

interface EntityTableViewCustomColumnsProps {
  dataMapping?: Record<string, React.ReactNode>;
  displayColumns?: Array<DisplayColumn>;
  children: (args: CustomColumnArgs) => React.ReactElement<React.ReactNode>;
  view?: View;
  usingPersistedViews: boolean;
  scopedParamName?: string;
}

/**
 * The sole purpose of this component is managing the state of the currently selected columns.
 * It can accept either `dataMapping` or `displayColumns` as the list of selectable columns.
 *
 * Ideally, `displayColumns` should be the only interface once we proliferate the use of `ListView`.
 */
function EntityTableViewCustomColumns({
  displayColumns = [],
  dataMapping: simpleDataMapping = {},
  view,
  usingPersistedViews,
  children,
  scopedParamName,
}: EntityTableViewCustomColumnsProps) {
  const {
    selectedColumns: initialSelectedColumnsFromQuery,
    selectedMetadataColumns: initialSelectedMetadataColumnsFromQuery,
  } = parseQuery(scopedParamName);

  const { viewDocument, updateViewDocument } = useViewDocument(
    view,
    ViewDocumentTypeEnum.CustomColumns,
  );

  let initialSelectedColumns: Array<string> = [];
  let initialSelectedMetadataColumns: Array<string> = [];

  if (
    initialSelectedColumnsFromQuery.length ||
    initialSelectedMetadataColumnsFromQuery.length
  ) {
    initialSelectedColumns = initialSelectedColumnsFromQuery;
    initialSelectedMetadataColumns = initialSelectedMetadataColumnsFromQuery;
  } else if (usingPersistedViews && viewDocument) {
    const parsedDocument = JSON.parse(
      viewDocument.document,
    ) as ColumnSelectionType;

    initialSelectedColumns = parsedDocument.selectedColumns;
    initialSelectedMetadataColumns = parsedDocument.selectedMetadataColumns;
  }

  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    initialSelectedColumns,
  );
  const [selectedMetadataColumns, setSelectedMetadataColumns] = useState<
    string[]
  >(initialSelectedMetadataColumns);

  // going to add the ability for overridingColumns
  // going to add the scoping by certain paramaters
  const handleColumnSelectionChange = (change: ColumnSelectionType) => {
    replaceSearchParams(change, scopedParamName);

    if (usingPersistedViews) {
      void updateViewDocument(JSON.stringify(change));
    }

    setSelectedColumns(change.selectedColumns);
    setSelectedMetadataColumns(change.selectedMetadataColumns);
  };

  const defaultColumns = displayColumns.length
    ? displayColumns
        .filter((column) => column.viewOptions.listView?.default)
        .map(({ id }) => id)
    : Object.keys(simpleDataMapping);

  const dataMapping = displayColumns.length
    ? displayColumns.reduce<Record<string, string>>((acc, displayColumn) => {
        let { label } = displayColumn;
        const customLabel = displayColumn.viewOptions.listView?.label;

        if (
          displayColumn.type ===
            DisplayColumnTypeEnum.DisplayColumnTypesStatusIndicator &&
          displayColumn.displayTypeOptions?.__typename ===
            "StatusIndicatorOption" &&
          !displayColumn.displayTypeOptions?.statusIndicatorVerboseField &&
          !customLabel
        ) {
          label = "";
        } else if (typeof customLabel === "string") {
          label = customLabel;
        }
        return { ...acc, [displayColumn.id]: label };
      }, {})
    : simpleDataMapping;

  return children({
    selectedColumns:
      selectedColumns.length === 0 ? defaultColumns : selectedColumns,
    // Filter out empty metadata keys to remove them from persisted views
    selectedMetadataColumns: selectedMetadataColumns.filter(
      (e) => e.length > 0,
    ),
    displayColumns: computeDisplayColumns(simpleDataMapping, displayColumns),
    dataMapping: computeDataMapping(
      dataMapping,
      defaultColumns,
      selectedColumns,
      selectedMetadataColumns,
    ),
    metadataMapping: (selectedMetadataColumns || []).reduce(
      (acc, column) => ({ ...acc, [column]: column }),
      {},
    ),
    onColumnSelectionChange: handleColumnSelectionChange,
  });
}

export default EntityTableViewCustomColumns;
