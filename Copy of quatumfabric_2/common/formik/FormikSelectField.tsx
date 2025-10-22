import { FieldProps } from "formik";
import { flatten } from "lodash";
import React, { useMemo } from "react";
import Select, { components } from "react-select";
import { cn } from "~/common/utilities/cn";
import colors from "../styles/colors";
import Icon from "../ui-components/Icon/Icon";

// TODO: Types are currently hardcoded to be string labels and string values.
export interface OptionType {
  label: string;
  value: string;
  hidden?: boolean;
}

export interface GroupOptionType {
  label: string;
  options: OptionType[];
}
type FormValuesType = {
  [key: string]: string;
};

export interface FormikSelectFieldProps
  extends FieldProps<string, FormValuesType> {
  options: OptionType[];
  classes?: string;
  invalid?: boolean;
  isClearable?: boolean;
  isMulti: boolean;
  onChange?: (option: OptionType) => void;
  value?: string;
  isDisabled: boolean;
}

function getDefaultOption(
  options: OptionType[] | GroupOptionType[],
  value: string,
): OptionType | string {
  const isGroupOptionType = options?.length > 0 && "options" in options[0];

  let updatedOptions: OptionType[] = [];
  if (isGroupOptionType) {
    updatedOptions = flatten(
      (options as GroupOptionType[]).map((option) => option.options),
    );
  } else {
    updatedOptions = options as unknown as OptionType[];
  }

  return updatedOptions?.find((option) => option.value === value) ?? "";
}

function ClearIndicator(props) {
  return (
    <components.ClearIndicator {...props}>
      <Icon
        iconName="clear"
        size="s"
        color="currentColor"
        className="text-gray-500"
      />
    </components.ClearIndicator>
  );
}

// hide the indicator separator that comes default with react-select
// eslint-disable-next-line react/prop-types
export function IndicatorSeparator({ innerProps }) {
  return <span className="hidden" {...innerProps} />;
}

export function DropdownIndicator(props) {
  return (
    <components.DropdownIndicator {...props}>
      <Icon
        iconName="chevron_down"
        size="m"
        color="currentColor"
        className="text-gray-600"
      />
    </components.DropdownIndicator>
  );
}

const DEFAULT_STYLES = {
  control: (provided, state: { isDisabled: boolean }): unknown => ({
    ...provided,
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    minHeight: "32px",
    transition: "none",
    borderRadius: "2px",
  }),
  option: (
    provided,
    state: { isSelected: boolean; isDisabled: boolean },
  ): unknown => {
    let textColor: string = state.isSelected ? colors.white : colors.black;
    if (state.isDisabled) textColor = colors.gray["300"];

    return {
      ...provided,
      color: textColor,
      backgroundColor: state.isSelected && colors.blue["500"],
      "&:hover": {
        backgroundColor:
          !state.isSelected && !state.isDisabled && colors.gray["50"],
      },
      cursor: state.isDisabled ? "not-allowed" : "pointer",
    };
  },
};

/**
 * An adapter between react-select's Select component and Formik's Field component.
 *
 * Useful for not having to create custom select components. Can be passed directly
 * to `<Field component={FormikSelectField}/>` and will work as expected.
 *
 * Note: the `classNamePrefix="react-select"` is needed to give us known
 * class names to look for in tests.
 */
export default function FormikSelectField({
  field,
  form,
  options,
  invalid,
  classes,
  onChange,
  isMulti = false,
  isDisabled = false,
  isClearable = false,
  value,
  ...args
}: FormikSelectFieldProps) {
  const defaultOption = useMemo(
    () => getDefaultOption(options, form.initialValues[field.name]),
    [options, field.name, form.initialValues],
  );

  const defaultOnChange = (option: OptionType | null) => {
    if (option) {
      return form.setFieldValue(field.name, option.value);
    }
    return form.setFieldValue(field.name, null);
  };

  return (
    <Select
      {...args}
      name={field.name}
      className={cn(
        "react-select-container",
        classes,
        "rounded-sm",
        invalid ? "rounded border border-red-500" : "",
      )}
      options={options}
      isClearable={isClearable}
      isMulti={isMulti}
      isDisabled={isDisabled}
      aria-label={field.name}
      defaultValue={defaultOption}
      onChange={onChange || defaultOnChange}
      value={getDefaultOption(options, value ?? field.value)}
      onBlur={() => form.setFieldTouched(field.name, true)}
      classNamePrefix="react-select"
      components={{
        ClearIndicator,
        DropdownIndicator,
        IndicatorSeparator,
      }}
      styles={DEFAULT_STYLES}
    />
  );
}
