import * as React from "react";
import {
  Accordion as ChakraAccordion,
  AccordionItem as ChakraAccordionItem,
  AccordionButton as ChakraAccordionButton,
  AccordionIcon as ChakraAccordionIcon,
  AccordionPanel as ChakraAccordionPanel,
} from "@chakra-ui/react";
import { overrideTailwindClasses } from "tailwind-override";
import { cn } from "~/common/utilities/cn";

export type ExpandedIndex = number | number[];

export interface AccordionProps extends UIContainerProps {
  /** When `true`, allows multiple panels to be open at once. */
  allowMultiple?: boolean;
  /** When `true`, any expanded accordion item can be collapsed again. */
  allowToggle?: boolean;
  /** Used to set expanded accordion items. Zero-based. */
  defaultIndex?: number;
  /** The index(es) of the expanded accordion item. */
  index?: number;
  /** The callback invoked when accordion items are expanded or collapsed. */
  onChange?: (expandedIndex: number) => void;
  /** When `true`, height animation and transitions will be disabled. */
  reduceMotion?: boolean;
}

/**
 * A wrapper intended for use with `AccordionItem`, `AccordionButton`, `AccordionIcon`, and `AccordionPanel`.
 *
 * Together, creates a list of buttons that reveal additional panel content when clicked.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-content-presentation-accordion--docs)
 */
function Accordion(props: React.PropsWithChildren<AccordionProps>) {
  const {
    allowMultiple = true,
    allowToggle = true,
    children,
    className,
    defaultIndex,
    index,
    onChange,
    reduceMotion = false,
  } = props;

  return (
    <ChakraAccordion
      allowToggle={allowToggle}
      allowMultiple={allowMultiple}
      className={className}
      defaultIndex={defaultIndex}
      index={index}
      onChange={onChange}
      reduceMotion={reduceMotion}
    >
      {children}
    </ChakraAccordion>
  );
}

export interface AccordionItemProps {
  /** Adds a className to the `AccordionItem` outer div. */
  className?: string;
  /** Adds a custom `id` to the `AccordionItem`. */
  id?: string;
  /** When `true`, disables the `AccordionItem`. */
  isDisabled?: boolean;
  /** When `true`, the `AccordionItem` will be focusable. */
  isFocusable?: boolean;
}

/**
 * Wraps `AccordionButton` and `AccordionPanel` content. Intended for use with `Accordion`.
 *
 * [View in the MINT Documentation ↗](https://www.notion.so/moderntreasury/Accordion-8430ab020af34adda8fc564527a7046c)
 */
function AccordionItem(props: React.PropsWithChildren<AccordionItemProps>) {
  const { children, className, id, isDisabled, isFocusable } = props;

  return (
    <ChakraAccordionItem
      className={className}
      id={id}
      isDisabled={isDisabled}
      isFocusable={isFocusable}
    >
      {children}
    </ChakraAccordionItem>
  );
}

export interface AccordionButtonProps {
  /** Adds classes to the button that opens the `Accordion`. */
  className?: string;
  /** Action performed when user clicks on the `AccordionButton`. */
  onClick?: () => void;
}

/**
 * A button that reveals additional panel content.
 *
 * Intended for use with `AccordionItem` and `AccordionPanel`.
 *
 * Normally `AccordionIcon` is passed as a child.
 *
 * [View in the MINT Documentation ↗](https://www.notion.so/moderntreasury/Accordion-8430ab020af34adda8fc564527a7046c)
 */
function AccordionButton(props: React.PropsWithChildren<AccordionButtonProps>) {
  const { children, className, onClick } = props;

  return (
    <ChakraAccordionButton
      className={overrideTailwindClasses(
        cn(
          "flex w-full cursor-pointer items-center justify-between px-4 py-2 focus:outline-none focus-visible:ring",
          className,
        ),
      )}
      onClick={onClick}
    >
      {children}
    </ChakraAccordionButton>
  );
}

/**
 * Chevron icon intended for use within `AccordionButton`.
 *
 * [View in the MINT Documentation ↗](https://www.notion.so/moderntreasury/Accordion-8430ab020af34adda8fc564527a7046c)
 */
function AccordionIcon() {
  return <ChakraAccordionIcon />;
}

export interface AccordionPanelProps {
  /** Adds a className to the `AccordionPanel` outer div. */
  className?: string;
}

/**
 * A panel revealed by a companion `AccordionButton`.
 *
 * Intended for use with `AccordionItem` and `AccordionButton`.
 *
 * [View in the MINT Documentation ↗](https://www.notion.so/moderntreasury/Accordion-8430ab020af34adda8fc564527a7046c)
 */
function AccordionPanel(props: React.PropsWithChildren<AccordionPanelProps>) {
  const { children, className } = props;

  return (
    <ChakraAccordionPanel
      className={overrideTailwindClasses(
        cn("px-4 pb-2 pt-4 text-sm", className),
      )}
    >
      {children}
    </ChakraAccordionPanel>
  );
}

export {
  Accordion,
  AccordionItem,
  AccordionButton,
  AccordionIcon,
  AccordionPanel,
};
