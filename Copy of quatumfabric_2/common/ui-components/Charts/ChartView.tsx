import React, { ReactElement, useState } from "react";
import { cn } from "~/common/utilities/cn";
import useResizeTimer from "../../utilities/useResizeTimer";
import ChartLoader from "./ChartLoader";
import ChartOptionsDropdown from "./ChartOptionsDropdown";
import Heading from "../Heading/Heading";

export type SearchComponent = {
  component: React.ElementType;
  className?: string;
  [key: string]: unknown;
};

interface ChartViewProps extends UIContainerProps {
  /** Caption below the title. */
  caption?: string | ReactElement;
  /** Tailwind classes for the caption */
  captionClassName?: string;
  /** Caption next to the title  */
  inlineCaption?: string | ReactElement;
  /** Tailwind class for the inline caption */
  inlineCaptionClassName?: string;
  /** Classes for children container */
  childrenContainerClassName?: string;
  /** File name prefix for the downloaded file */
  fileNamePrefix?: string;
  /** Tailwind width class for the chart filters */
  filterWidthClass?: string;
  /** When true, enables chart options at the top right corner of the chart */
  hasChartOptions?: boolean;
  /** Minimum height tailwind class for the container. Example: `min-h-[435px]` */
  minHeightClass?: string;
  /** When true, shows chart loader in place of the chart */
  loading?: boolean;
  /** Tailwind width class for the chart loader */
  loaderBarWidthClass?: string;
  /** Number of bars to show in the chart loader */
  loaderNumberOfBars?: number;
  /** Forward ref to the chart wrapper */
  setElement?: (element: HTMLDivElement) => void;
  /** Search components to filter the chart */
  searchComponents?: Array<SearchComponent>;
  /** Title of the chart */
  title: string;
  /** Tailwind classes for the title */
  titleClassName?: string;
  /** Tooltip for the title */
  titleTooltip?: string;
}

/**
 * ChartView renders a full chart.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-data-visualizations-chartview--docs)
 */
export default function ChartView({
  caption,
  captionClassName,
  className,
  inlineCaption,
  inlineCaptionClassName,
  children,
  childrenContainerClassName,
  fileNamePrefix,
  filterWidthClass = "w-48",
  hasChartOptions,
  minHeightClass = "min-h-[435px]",
  loading,
  loaderBarWidthClass,
  loaderNumberOfBars,
  setElement,
  searchComponents = [],
  title,
  titleClassName,
  titleTooltip,
}: React.PropsWithChildren<ChartViewProps>) {
  const resizing = useResizeTimer();
  const [chartElement, setChartElement] = useState<HTMLElement | null>(null);

  const searchComponentElements = searchComponents.map(
    ({ component: Component, className: customClassName, ...options }) => (
      <Component
        classes={cn(customClassName || filterWidthClass)}
        {...options}
      />
    ),
  );

  return (
    <div
      className={cn(
        "grid grid-rows-[auto,auto,1fr] rounded border border-alpha-black-100 bg-white px-6 py-4",
        minHeightClass,
        className,
      )}
      ref={(element: HTMLDivElement) => {
        setChartElement(element);
        setElement?.(element);
      }}
    >
      <div className="flex flex-wrap items-center justify-between pb-4">
        <div className="flex flex-row items-baseline">
          <Heading
            level="h2"
            size="m"
            className={titleClassName || "font-medium text-gray-700"}
            data-tip={titleTooltip}
          >
            {title}
          </Heading>
          <div className={inlineCaptionClassName || "ml-2 text-gray-500"}>
            {inlineCaption}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {searchComponentElements}
          {hasChartOptions && (
            <ChartOptionsDropdown
              element={chartElement}
              fileNamePrefix={fileNamePrefix || title}
            />
          )}
        </div>
      </div>

      <div className={captionClassName || "pb-4 text-orange-300"}>
        {!inlineCaption && caption}
      </div>

      <div className={childrenContainerClassName || "flex flex-grow"}>
        {loading || resizing ? (
          <ChartLoader
            barWidthClass={loaderBarWidthClass}
            numberOfBars={loaderNumberOfBars}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}
