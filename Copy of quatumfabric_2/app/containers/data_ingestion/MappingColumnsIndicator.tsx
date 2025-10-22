import { uniq } from "lodash";
import pluralize from "pluralize";
import React from "react";
import { Icon } from "~/common/ui-components";
import { cn } from "~/common/utilities/cn";

function MappingColumnsIndicator({
  loading,
  aiMappings,
  columnCount,
}: {
  loading?: boolean;
  aiMappings?: Record<string, string>;
  columnCount: number;
}) {
  const mappedColumnCount = aiMappings
    ? uniq(Object.values(aiMappings)).length
    : 0;

  return (
    <div
      className={cn(
        "relative items-center gap-1 rounded-lg border-2 border-double border-transparent bg-ai-looping-gradient-with-border bg-300%  bg-origin-border font-medium transition-all [background-clip:content-box,_border-box]",
        loading && "animate-backgroundPulse",
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center gap-2 rounded bg-300% px-4 py-2",
        )}
      >
        <div
          className={cn(
            "absolute left-0 top-0 h-full w-full bg-ai-looping-gradient bg-300% opacity-25",
            loading && "animate-backgroundPulse",
          )}
        />
        <Icon iconName="flare" />{" "}
        {loading
          ? "Mapping Columns..."
          : `Mapped ${mappedColumnCount} of ${columnCount} ${pluralize(
              "column",
              mappedColumnCount,
            )}`}
      </div>
    </div>
  );
}

export default MappingColumnsIndicator;
