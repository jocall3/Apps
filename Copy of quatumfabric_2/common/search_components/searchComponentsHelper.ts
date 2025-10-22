/* eslint-disable no-param-reassign */

export type SearchComponent = {
  key?: string;
  field: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: React.JSXElementConstructor<any>;
  includeTopFilterMargin?: boolean;
  label?: string;
  operator?: string;
  maxDate?: string;
  dateType?: boolean;
  minDate?: string;
  options?: Array<Record<string, unknown>>;
  resource?: string;
  allowNegative?: boolean;
  placeholder?: string;
  exponent?: number;
  [key: string]: unknown;
};

export function formatComponents(
  defaultComponents: SearchComponent[],
  additionalComponents?: SearchComponent[],
  disabled = false,
) {
  defaultComponents.forEach((component) => {
    component.disabled = disabled;
  });
  additionalComponents?.forEach((component) => {
    component.disabled = disabled;
  });

  return {
    defaultComponents,
    additionalComponents,
  };
}
