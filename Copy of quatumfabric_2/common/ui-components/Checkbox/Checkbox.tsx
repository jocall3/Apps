import React, { ChangeEvent, useEffect, useRef } from "react";
import { cn } from "~/common/utilities/cn";
import Icon from "../Icon/Icon";
import { ButtonClickEventTypes } from "../Button/Button";

export interface CheckboxProps extends UIContainerProps {
  /** When true, checks `checkbox`. */
  checked: boolean;
  /** Attaches a `data-field` to the `checkbox`. */
  dataField?: string;
  /** Attaches a `data-id` to the `checkbox`. */
  dataId?: string;
  /** When true, disables the `checkbox`. */
  disabled?: boolean;
  /** When true, adds errored styling to `checkbox` element. */
  errored?: boolean;
  /** Attaches an `id` prop to the `checkbox` element. */
  id?: string;
  /** When `true`, shows an indeterminate symbol in the checkbox. */
  indeterminate?: boolean;
  /** Name that accompanies the `value` onSubmit. */
  name?: string;
  /** Action that fires when `Checkbox` element is changed. */
  onChange: (value: boolean, e: ChangeEvent<HTMLInputElement>) => void;
  /** Action that fires when `Checkbox` element is clicked. */
  onClick?: (event: ButtonClickEventTypes) => void;
  /** When true, is a required element to submit form. */
  required?: boolean;
  /** Data sent to server on submit. */
  value?: string;
}

/**
 * Checkboxes are used when there are multiple items to select in a list. Users can select any number of items.
 *
 * Checkboxes should have clear labels so it's clear to a user what checking the box will accomplish.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-forms-actions-checkbox--docs)
 */
export default function Checkbox({
  checked,
  className,
  dataField,
  dataId,
  disabled,
  errored,
  id,
  indeterminate,
  name,
  onChange,
  onClick,
  required,
  value,
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Very, very annoyingly we need to set it this way vs. using HTML.
  // You can’t make a checkbox indeterminate through HTML. There is no
  // indeterminate attribute. It is a property of checkboxes though,
  // which you can change via JavaScript.
  // https://css-tricks.com/indeterminate-checkboxes/
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [inputRef, indeterminate]);

  return (
    <div className="flex flex-row items-center space-x-2">
      <div className="relative flex h-4 w-4 text-base">
        <input
          id={id}
          ref={inputRef}
          checked={checked}
          data-id={dataId}
          data-field={dataField}
          required={required}
          disabled={disabled}
          name={name}
          type="checkbox"
          onChange={(e) => onChange(!checked, e)}
          onClick={onClick}
          value={value}
          className={cn(
            "absolute h-4 w-4 cursor-pointer appearance-none rounded-sm border border-alpha-black-200 bg-white",
            "border-alpha-black-300 hover:border",
            "checked:border-blue-600 checked:bg-blue-500",
            "indeterminate:border-blue-600 indeterminate:bg-blue-500",
            "disabled:cursor-not-allowed disabled:border-alpha-black-200 disabled:bg-alpha-black-50",
            "disabled:checked:border-blue-300 disabled:checked:bg-blue-200",
            errored ? "" : null,
            className,
          )}
        />
        {checked && (
          <div className="pointer-events-none flex w-full items-center justify-center">
            <Icon
              iconName={indeterminate ? "line" : "done"}
              className="text-white"
              color="currentColor"
              size="xs"
            />
          </div>
        )}
      </div>
    </div>
  );
}
