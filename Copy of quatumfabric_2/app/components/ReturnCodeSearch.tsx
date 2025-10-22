import React from "react";
import { CombinedQuery } from "~/common/utilities/queryString";
import { ReturnCodesQuery } from "../../generated/dashboard/graphqlSchema";
import ReturnCodeSelectField from "./ReturnCodeSelectField";

interface ReturnCodeSearchProps {
  field: string;
  disabled: boolean;
  updateQuery: (options) => void;
  query: CombinedQuery<ReturnCodesQuery>;
  label: string;
}

function ReturnCodeSearch({
  field,
  disabled,
  updateQuery,
  query,
  label = "Code",
}: ReturnCodeSearchProps) {
  return (
    <ReturnCodeSelectField
      selectValue={query[field] as string}
      onChange={(value: string | null) => updateQuery({ [field]: value })}
      label={label}
      disabled={disabled}
    />
  );
}

export default ReturnCodeSearch;
