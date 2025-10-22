import React from "react";
import { NewFlag, SelectField, Tooltip } from "../../../common/ui-components";

type PermissionSelectorProps = {
  select: { placeholder: string; name: string };
  title: string;
  tooltipHint: string;
  role: string;
  options: { value: string; label: string }[];
  onRoleSelect: (value: string) => void;
  editable: boolean;
  showNewFlag?: boolean;
};

export default function PermissionSelector(props: PermissionSelectorProps) {
  const {
    select,
    title,
    tooltipHint,
    role,
    options,
    onRoleSelect,
    editable,
    showNewFlag = false,
  } = props;

  return (
    <div className="index-table-row">
      <div className="table-entry text-with-dropdown-line-height">
        <span>{title}</span>
        {tooltipHint && (
          <Tooltip className="tooltip-holder" data-tip={tooltipHint} />
        )}
        {showNewFlag && (
          <div className="ml-2 inline">
            <NewFlag />
          </div>
        )}
      </div>
      <div className="table-entry table-entry-allow-overflow">
        <SelectField
          {...(select || {})}
          options={options}
          handleChange={(key, field: { value: string }) =>
            onRoleSelect(field.value)
          }
          selectValue={role}
          disabled={!editable}
        />
      </div>
    </div>
  );
}
