import React from "react";
import Textarea from "../ui-components/Textarea/Textarea";

/**
 * @deprecated since version 0.6.0 of `ui-components`
 */
function ReduxTextarea({
  input,
  label,
  optionalLabel,
  placeholder,
  required,
  disabled,
  meta,
  helpText,
}) {
  const hasError = meta && meta.touched && meta.error;

  return (
    <div>
      <Textarea
        value={input.value}
        onChange={input.onChange}
        optionalLabel={optionalLabel}
        label={label}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        helpText={helpText}
        invalid={hasError}
        name={input.name}
      />
      {hasError && <span>{meta.error}</span>}
    </div>
  );
}

export default ReduxTextarea;
