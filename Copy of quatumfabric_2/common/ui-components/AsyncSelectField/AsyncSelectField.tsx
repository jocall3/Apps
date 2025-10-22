import React from "react";
import {
  AsyncPaginate,
  reduceGroupedOptions,
} from "react-select-async-paginate";
import { components } from "react-select";
import isNil from "lodash/isNil";
import { cn } from "~/common/utilities/cn";
import Label from "../Label/Label";
import FieldGroup from "../FieldGroup/FieldGroup";
import colors from "../../styles/colors";
import Icon, { type IconProps } from "../Icon/Icon";

interface MenuProps {
  innerProps: Record<string, unknown>;
  selectProps: {
    menuId: string;
  };
}

function Menu({
  children,
  innerProps,
  selectProps: { menuId },
  ...rest
}: React.PropsWithChildren<MenuProps>) {
  return (
    <components.Menu {...rest} innerProps={{ ...innerProps, id: menuId }}>
      {children}
    </components.Menu>
  );
}

interface DropdownIndicatorProps {
  selectProps: {
    iconName: IconProps["iconName"];
    iconSize: IconProps["size"];
    iconColor: IconProps["color"];
  };
}

// up down chevron for select field
function DropdownIndicator(props: DropdownIndicatorProps) {
  const {
    selectProps: { iconName, iconSize, iconColor },
  } = props;
  return (
    <components.DropdownIndicator {...props}>
      <Icon iconName={iconName} size={iconSize} color={iconColor} />
    </components.DropdownIndicator>
  );
}

// clear button that appears next to selected item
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
function IndicatorSeparator({
  innerProps,
}: {
  innerProps: Record<string, unknown>;
}) {
  return <span className="hidden" {...innerProps} />;
}

export type SelectValue = {
  value: unknown;
  label: string;
  type?: string;
};

export type SelectAction = {
  action: string;
  name: string;
  option: SelectValue;
};

export enum SelectActionTypes {
  SelectOption = "select-option",
  RemoveOption = "remove-value",
  ClearOption = "clear",
}

export type AdditionalProps = {
  page?: number;
  afterCursor?: string;
};

export const DEFAULT_STYLES = {
  control: (
    provided: Record<string, string>,
    state: { isDisabled: boolean },
  ): unknown => ({
    ...provided,
    cursor: state.isDisabled ? "not-allowed" : "pointer",
    minHeight: "32px",
    borderRadius: "2px",
    transition: "none",
  }),
  option: (
    provided: Record<string, string>,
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

export interface AsyncSelectFieldProps extends UIContainerProps {
  cacheUniq?: string | null;
  defaultOptions?: boolean;
  disabled?: boolean;
  handleChange?: (
    field: SelectValue[] & SelectValue,
    action: SelectAction,
  ) => void;
  iconColor?: string;
  iconName?: IconProps["iconName"];
  iconSize?: IconProps["size"];
  id?: string;
  input?: { name?: string };
  invalid?: boolean;
  isClearable?: boolean;
  isGrouped?: boolean;
  isMulti?: boolean;
  isOptionDisabled?: boolean;
  label?: string;
  loadOptions: (
    newValue: string,
    loadedOptions: SelectValue[],
    additionalProps: AdditionalProps,
  ) => Promise<unknown>;
  menuId?: string;
  name?: string;
  noFormGroup?: boolean;
  noOptionsMessage?: (obj: { inputValue: string }) => string;
  onBlur?: () => void;
  placeholder?: string;
  selectValue?: SelectValue | SelectValue[];
}

/**
 * AsyncSelectField can be used to asynchronously load many options.
 */
export default function AsyncSelectField({
  cacheUniq,
  className = "react-select-container",
  defaultOptions,
  disabled = false,
  handleChange,
  iconColor = colors.gray["500"],
  iconName = "chevron_down",
  iconSize = "s",
  id,
  input,
  invalid,
  isClearable,
  isGrouped = false,
  isMulti = false,
  isOptionDisabled,
  label,
  loadOptions,
  menuId,
  name,
  noFormGroup = false,
  noOptionsMessage,
  onBlur,
  placeholder,
  selectValue,
}: AsyncSelectFieldProps) {
  return (
    <FieldGroup className={noFormGroup ? "flex-1" : "form-group"}>
      {isNil(label) ? "" : <Label>{label}</Label>}
      <AsyncPaginate
        defaultOptions={defaultOptions}
        isClearable={isClearable}
        isOptionDisabled={isOptionDisabled}
        loadOptions={loadOptions}
        onChange={(field: SelectValue[] & SelectValue, action: SelectAction) =>
          handleChange && handleChange(field, action)
        }
        value={selectValue}
        name={name || input?.name}
        aria-label={name || input?.name || id}
        id={id}
        menuId={menuId}
        components={{
          Menu,
          ClearIndicator,
          DropdownIndicator,
          IndicatorSeparator,
        }}
        classNamePrefix="react-select"
        className={cn(className, {
          "rounded-sm border border-red-500": invalid,
        })}
        iconColor={iconColor}
        iconName={iconName}
        iconSize={iconSize}
        placeholder={placeholder}
        noOptionsMessage={noOptionsMessage}
        isDisabled={disabled}
        reduceOptions={isGrouped ? reduceGroupedOptions : undefined}
        additional={{ page: 1 }}
        debounceTimeout={300}
        cacheUniq={cacheUniq}
        isMulti={isMulti}
        onBlur={onBlur}
        styles={DEFAULT_STYLES}
      />
    </FieldGroup>
  );
}
