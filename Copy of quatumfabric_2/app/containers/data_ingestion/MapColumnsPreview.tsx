import pluralize from "pluralize";
import React from "react";
import invariant from "ts-invariant";
import {
  Icon,
  IndexTable,
  IndexTableSkeletonLoader,
} from "~/common/ui-components";
import RESOURCE_MAPPED_FIELDS from "~/generated/dashboard/constants/resourceMappedFields";
import { MappingResourceEnum } from "~/generated/dashboard/graphqlSchema";

export type HoveredRowState = {
  attributeId: string;
  transformedData: Array<string> | null;
};

function MapColumnsPreview({
  hoveredRowState,
  csvData,
  mappings,
  dataType,
  rowCount,
}: {
  hoveredRowState: HoveredRowState | null;
  csvData: Array<Record<string, string>>;
  mappings: Record<string, string>;
  dataType: MappingResourceEnum;
  rowCount: number;
}) {
  if (!hoveredRowState || !mappings[hoveredRowState.attributeId]) {
    let previewText = "";
    if (!Object.keys(mappings).length) {
      previewText = "Mapping columns...";
    } else if (!hoveredRowState) {
      previewText = "Hover over mappings to preview data";
    } else if (!mappings[hoveredRowState.attributeId]) {
      previewText = "Map column to preview data";
    }

    return (
      <div className="mx-auto flex h-full flex-col items-center justify-items-center text-center">
        <div className="grid h-[95%] w-full grid-rows-[32px_1fr] rounded border border-alpha-black-100">
          <div className="flex max-h-8 items-center justify-between border-b border-alpha-black-100 bg-gray-50 px-4 py-2 text-xs font-medium text-gray-700">
            <span>CSV Data</span>
            <Icon
              className="text-gray-400"
              iconName="arrow_forward"
              color="currentColor"
              size="s"
            />
            <span>{`${
              dataType === "transaction" ? "Transaction" : "Expected Payment"
            } Data`}</span>
          </div>
          <div className="flex h-full items-center justify-center bg-white text-base text-gray-500">
            {previewText}
          </div>
        </div>
      </div>
    );
  }

  const transformedFieldLabel = RESOURCE_MAPPED_FIELDS[dataType].find(
    (field) => field.id === hoveredRowState.attributeId,
  )?.label;

  const dataMapping = {
    original: mappings[hoveredRowState.attributeId],
    arrow: "",
    transformed: transformedFieldLabel,
  };

  if (!hoveredRowState.transformedData) {
    return (
      <IndexTableSkeletonLoader
        headers={Object.values(dataMapping)}
        numRows={csvData.length}
      />
    );
  }

  const data = csvData.reduce<
    Array<{
      original: string;
      arrow: React.ReactNode;
      transformed: string;
    }>
  >((acc, value, index) => {
    invariant(hoveredRowState.transformedData);
    return [
      ...acc,
      {
        original: value[mappings[hoveredRowState.attributeId]],
        arrow: (
          <div className="h-4">
            <Icon
              iconName="arrow_forward"
              color="currentColor"
              className="text-gray-400"
              size="s"
            />
          </div>
        ),
        // TODO: Use values returned from the transform data graphql request
        transformed: hoveredRowState.transformedData[index],
      },
    ];
  }, []);

  return (
    <div>
      <IndexTable
        dataMapping={dataMapping}
        data={data}
        styleMapping={{
          arrow: "max-w-5",
        }}
      />
      <div className="mt-2 text-sm text-gray-400">
        Showing {Math.min(rowCount, 10)} of {rowCount}{" "}
        {pluralize("row", rowCount)}
      </div>
    </div>
  );
}

export default MapColumnsPreview;
