import React from "react";
import { cn } from "~/common/utilities/cn";
import Input, { InputProps } from "../ui-components/Input/Input";

type OptionalInputProps =
  | "label"
  | "optionalLabel"
  | "placeholder"
  | "type"
  | "required"
  | "disabled"
  | "helpText"
  | "children"
  | "dataId"
  | "dataField";
interface ReactInputFieldProps extends Pick<InputProps, OptionalInputProps> {
  className?: string;
  meta?: {
    touched?: boolean;
    error?: string;
  };
  input?: Omit<InputProps, OptionalInputProps>;
}

/**
 * @deprecated since version 0.4.0 of `ui-components`
 */
function ReduxInputField({
  label,
  optionalLabel,
  placeholder,
  type,
  required,
  disabled,
  meta,
  helpText,
  children,
  dataId,
  dataField,
  className,
  input,
}: ReactInputFieldProps) {
  const hasError = meta?.touched && !!meta.error;
  const inputProps = input ?? { onChange: () => {}, value: "" };

  return (
    <div className={cn("form-group", className)}>
      <Input
        {...inputProps}
        label={label}
        optionalLabel={optionalLabel}
        helpText={helpText}
        placeholder={placeholder}
        type={type}
        required={required}
        disabled={disabled}
        invalid={hasError}
        dataId={dataId}
        dataField={dataField}
      />
      {hasError && <span className="error-message pr-2">{meta.error}</span>}
      {children}
    </div>
  );
}

export default ReduxInputField;
