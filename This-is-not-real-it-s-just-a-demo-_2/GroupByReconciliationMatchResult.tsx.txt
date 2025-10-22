import React from "react";
import { Label, SelectField } from "~/common/ui-components";
import EntityTableView from "./EntityTableView";

type SelectFieldActionNameType =
  | "select-option"
  | "remove-value"
  | "pop-value"
  | "clear";

const STYLE_MAPPING = {
  entityId: "table-entry-wide table-entry-hide-small",
};

interface GroupByReconciliationMatchResultProps {
  selectFieldOptions: {
    value: string;
    label: string;
  }[];
  matcher: string | null;
  groupBy: string[] | null | undefined;
  groupByGroups: string[][] | null | undefined;
  suggestedMatcher: string | null | undefined;
  callback: (
    matchResultType: string | null | undefined,
    matcher: string | null | undefined,
    parser: string | null | undefined,
    showParser: boolean | null | undefined,
    transactionField: string | null | undefined,
    startDate: string | null,
    endDate: string | null,
  ) => void;
}

function GroupByReconciliationMatchResult({
  selectFieldOptions,
  matcher,
  groupBy,
  groupByGroups,
  suggestedMatcher,
  callback,
}: GroupByReconciliationMatchResultProps) {
  const groupByParams =
    matcher
      ?.slice(1, -1)
      ?.split(", ")
      ?.map((param) => param.slice(1)) || [];

  const columns = groupBy?.concat(["count"]);
  const columnNames = Object.fromEntries(columns?.map((c) => [c, c]) || []);
  const dataMap = groupByGroups?.map((gb) =>
    Object.fromEntries(gb?.map((g, i) => [columns?.[i] || "", g]) || []),
  );
  const suggestion = suggestedMatcher
    ?.slice(1, -1)
    ?.split(", ")
    .map((s) => s.slice(1, -1));
  const columnsToRemove = columns?.filter(
    (c) => c !== "count" && !suggestion?.includes(c),
  );

  function handleMultiSelectChange(
    value: string,
    field: { label: string; value: string },
    actionName: SelectFieldActionNameType,
  ) {
    switch (actionName) {
      case "select-option":
        callback(
          "Group By",
          groupByParams && groupByParams[0] !== ""
            ? `[:${groupByParams.concat(field.value).join(", :")}]`
            : `[:${field.value}]`,
          null,
          null,
          null,
          null,
          null,
        );
        break;
      case "clear":
        callback("Group By", "[]", null, null, null, null, null);
        break;
      case "remove-value":
        callback(
          "Group By",
          groupByParams.length > 1
            ? `[:${groupByParams
                .filter((val) => val !== field.value)
                .join(", :")}]`
            : "[]",
          null,
          null,
          null,
          null,
          null,
        );
        break;
      default:
    }
  }

  return (
    <div className="mb-2 flex w-full flex-col">
      <SelectField
        isMulti
        isClearable={false}
        options={selectFieldOptions}
        selectValue={groupByParams}
        handleChange={handleMultiSelectChange}
      />
      {groupBy &&
        groupBy.length > 1 &&
        columnsToRemove &&
        columnsToRemove.length > 0 && (
          <Label className="mb-2 text-sm italic text-gray-500">
            Suggested: Remove {columnsToRemove.join(", ")}
          </Label>
        )}

      {columns && dataMap && (
        <EntityTableView
          data={dataMap}
          loading={!columns && !dataMap}
          dataMapping={columnNames}
          styleMapping={STYLE_MAPPING}
          onQueryArgChange={async () =>
            new Promise<void>((resolve) => {
              resolve();
            })
          }
        />
      )}

      {(!groupBy || groupBy.length === 0) && (
        <Label className="ml-auto mr-auto flex text-center text-sm italic text-gray-500">
          At least one grouping attribute must be selected. Select from the
          dropdown.
        </Label>
      )}
      {dataMap && dataMap.length > 1 && (
        <Label className="ml-auto mr-auto mt-2 flex text-center text-sm italic text-red-500">
          Your grouping criteria splits the selected payments into multiple
          groups. Try grouping on different columns.
        </Label>
      )}
    </div>
  );
}

export default GroupByReconciliationMatchResult;
