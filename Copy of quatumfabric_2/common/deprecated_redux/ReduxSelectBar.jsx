import React from "react";
import isNil from "lodash/isNil";
import { cn } from "~/common/utilities/cn";
import HelpText from "../ui-components/Text/HelpText";
import SelectGroup from "../ui-components/SelectGroup/SelectGroup";

/**
 * @deprecated since version 0.5.0 of `ui-components`
 */
function ReduxSelectBar({
  selectOptions,
  label,
  disabled,
  input: { value, onChange, id },
  meta,
  helpText,
  className,
}) {
  const hasError = meta && meta.touched && meta.error;

  return (
    <div className={cn("form-group", className)}>
      <SelectGroup
        onChange={onChange}
        label={label}
        helpText={helpText}
        id={id}
        selectOptions={selectOptions}
        disabled={disabled}
        value={value}
      />
      {hasError && <span className="error-message">{meta.error}</span>}
      {helpText && isNil(label) && <HelpText text={helpText} />}
    </div>
  );
}

export default ReduxSelectBar;
