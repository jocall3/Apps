import React from "react";
import Checkbox from "../ui-components/Checkbox/Checkbox";

/**
 * @deprecated since version 0.3.0 of `ui-components`
 */
function ReduxCheckbox({
  disabled,
  helpText,
  id,
  indeterminate,
  input,
  meta,
  name,
  required,
  value,
}) {
  let bestName;
  if (name) {
    bestName = name;
  } else if (input) {
    bestName = input.name;
  }

  let bestChecked;
  if (input.checked !== undefined) {
    bestChecked = input.checked;
  } else {
    bestChecked = input.value;
  }

  return (
    <div>
      <Checkbox
        checked={bestChecked}
        dataField={input["data-field"]}
        dataId={input["data-id"]}
        disabled={disabled}
        helpText={helpText}
        id={id}
        indeterminate={indeterminate}
        name={bestName}
        onChange={(_, e) => input.onChange && input.onChange(e)}
        onClick={input.onClick}
        required={required}
        value={value}
      />
      {meta && meta.touched && meta.error && <span>{meta.error}</span>}
    </div>
  );
}

export default ReduxCheckbox;
