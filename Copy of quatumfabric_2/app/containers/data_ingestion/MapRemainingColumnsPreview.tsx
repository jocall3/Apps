import pluralize from "pluralize";
import React from "react";
import { Icon, IndexTable } from "~/common/ui-components";

export type HoveredRowState = {
  columnName: string;
  transformedHeader?: string;
};

function MapRemainingColumnsPreview({
  hoveredRowState,
  csvData,
  rowCount,
}: {
  hoveredRowState: HoveredRowState | null;
  csvData: Array<Record<string, string>>;
  rowCount: number;
}) {
  if (!hoveredRowState) {
    return (
      <div className="flex h-full flex-col items-center justify-center">
        Hover over a column to see a preview of the transformed column name.
      </div>
    );
  }

  const dataMapping = {
    original: hoveredRowState.columnName,
    arrow: "",
    transformed: hoveredRowState.transformedHeader,
  };

  const data = csvData.reduce<
    Array<{
      original: string;
      arrow: React.ReactNode;
      transformed: string;
    }>
  >(
    (acc, value) => [
      ...acc,
      {
        original: value[hoveredRowState.columnName],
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
        transformed: value[hoveredRowState.columnName],
      },
    ],
    [],
  );

  return (
    <div>
      <IndexTable
        dataMapping={dataMapping}
        data={data.slice(0, 25)}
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

export default MapRemainingColumnsPreview;
