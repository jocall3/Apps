import React, { forwardRef } from "react";
import ReactTooltip from "react-tooltip";
import { cn } from "~/common/utilities/cn";
import Tooltip from "../Tooltip/Tooltip";

export type ButtonClickEventTypes = React.MouseEvent | React.KeyboardEvent;
export type ButtonType =
  | "primary"
  | "secondary"
  | "destructive"
  | "internal"
  | "text"
  | "link";

export interface ButtonProps
  extends React.HTMLAttributes<HTMLButtonElement>,
    UIContainerProps {
  alignment?: "left" | "center";
  /** Controls the height of the button. Defaults to `medium`. */
  buttonHeight?: "extra-small" | "small" | "medium" | "large" | "extra-large";
  /** Generates a primary, secondary, destructive, or text (no outline) button. Defaults to `secondary`. */
  buttonType?: ButtonType;
  /** Used for props by our rspec test suite. */
  dataAction?: DOMStringMap | string;
  /** Used for props by our test suite. */
  dataId?: string;
  /** Adds the `disabled` attribute to the button, making it unclickable. Defaults to `false`. */
  disabled?: boolean;
  /**
   * Escape hatch for setting the display mode on button.
   * @deprecated - Use className instead
   * */
  display?: "flex" | "inline-block";
  /** Controls the width of the button. When true, button will fill its container. Defaults to `false`. */
  fullWidth?: boolean;
  /** When `true`, adjusts the horizontal padding to accommodate icon-only buttons. */
  iconOnly?: boolean;
  /** Changes button `type` attribute from 'button' to 'submit' when `true`. Used with forms. */
  isSubmit?: boolean;
  /**
   * Removes the button outline when clicking on it. The outline will still appear
   * when focusing on the element by other means (e.g. Tab).
   * @deprecated - Please ensure we're showing focus states.
   * */
  hideFocusOutline?: boolean;
  /** The name of the button, submitted as a pair with the button's value
   when that button is used to submit the form. */
  name?: string;
  /** Forwards data to button children. */
  ref?: React.Ref<HTMLButtonElement> | ((instance: HTMLButtonElement) => void);
  /** Hovering over the button will display this as the tooltip */
  title?: string;
}

/**
 * Buttons allow users to take actions, and make choices, with a single tap.
 *
 * A button’s label expresses what action will occur when the user interacts with it.
 *
 * [View in the MINT Documentation ↗](http://localhost:6006/?path=/docs/system-ui-forms-actions-button--docs)
 */
const Button: React.ForwardRefExoticComponent<ButtonProps> = forwardRef(
  (propsWithChildren, ref: React.ForwardedRef<HTMLButtonElement>) => {
    const {
      alignment = "center",
      buttonHeight = "medium",
      buttonType = "secondary",
      children,
      className,
      dataAction,
      dataId,
      disabled = false,
      display = "flex",
      fullWidth = false,
      hideFocusOutline,
      iconOnly,
      id,
      isSubmit,
      name,
      onClick,
      title,
      ...rest
    } = propsWithChildren;

    return (
      <button
        data-action={dataAction}
        data-id={dataId}
        data-testid={dataId}
        id={id}
        name={name}
        className={cn(
          "items-center rounded-sm outline-none transition-all focus:ring-1 focus:ring-blue-500 focus:ring-offset-0",
          alignment === "center" && "justify-center text-center",
          alignment === "left" && "justify-start text-left",
          buttonHeight !== "extra-small" &&
            buttonType !== "link" &&
            !iconOnly &&
            "gap-2 px-3",
          buttonHeight !== "extra-small" && "gap-2",
          buttonHeight === "extra-small" &&
            buttonType !== "link" &&
            "h-6 gap-1 px-2 py-1",
          buttonHeight === "small" && buttonType !== "link" && "h-7 py-1",
          buttonHeight === "medium" && buttonType !== "link" && "h-8 py-1",
          buttonHeight === "large" && buttonType !== "link" && "h-10 py-1",
          buttonHeight === "extra-large" &&
            buttonType !== "link" &&
            "h-11 py-1",
          buttonType === "link" && "p-0",
          buttonType !== "link" && "text-sm",
          buttonType === "primary" &&
            "border border-blue-600 bg-blue-500 text-white " +
              "hover:border-blue-700 active:border-blue-700 active:bg-blue-700 hover:enabled:bg-blue-600 " +
              "focus:border-cyan-500 focus:border-transparent focus:outline-none focus:ring-2 disabled:opacity-50 " +
              "font-medium disabled:cursor-not-allowed",
          buttonType === "secondary" &&
            "border border-alpha-black-200 bg-button-background-default " +
              "hover:border-gray-200 hover:bg-gray-25 active:border-gray-300 active:bg-gray-50 " +
              "focus:border-cyan-500 focus:border-transparent focus:outline-none focus:ring-2 disabled:bg-gray-50 disabled:opacity-50 " +
              "font-medium disabled:cursor-not-allowed",
          buttonType === "destructive" &&
            "border border-red-600 bg-red-500 text-white " +
              "hover:border-red-700 active:border-red-700 active:bg-red-700 hover:enabled:bg-red-600 " +
              "focus:border-cyan-500 focus:border-transparent focus:outline-none focus:ring-2 disabled:opacity-50 " +
              "font-medium disabled:cursor-not-allowed",
          buttonType === "internal" &&
            "border border-purple-600 bg-purple-500 text-white " +
              "hover:border-purple-700 hover:bg-purple-600 active:border-purple-700 active:bg-purple-700 " +
              "focus:border-cyan-500 focus:border-transparent focus:outline-none focus:ring-2 disabled:opacity-50 " +
              "font-medium disabled:cursor-not-allowed",
          buttonType === "text" &&
            "active:bg-gray-75 hover:bg-gray-50 active:border-gray-400 " +
              "focus:border-cyan-500 focus:border-transparent focus:outline-none focus:ring-2 disabled:bg-gray-25 disabled:opacity-50 " +
              "font-medium disabled:cursor-not-allowed",
          buttonType === "link" &&
            "text-blue-500 hover:text-blue-600 " +
              "focus:outline-none " +
              "disabled:cursor-not-allowed disabled:text-gray-600 disabled:hover:text-gray-600",
          display === "flex" ? "flex" : "inline-block",
          fullWidth && "w-full",
          iconOnly && "px-2",
          className,
        )}
        onClick={onClick}
        onMouseDown={
          hideFocusOutline
            ? (e): void => {
                e.preventDefault();
              }
            : undefined
        }
        ref={ref}
        disabled={disabled}
        type={isSubmit ? "submit" : "button"}
        {...rest}
      >
        {children}
        {title && (
          <>
            <Tooltip data-tip={title} data-for="title" />
            <ReactTooltip id="title" multiline />
          </>
        )}
      </button>
    );
  },
);

export default Button;
