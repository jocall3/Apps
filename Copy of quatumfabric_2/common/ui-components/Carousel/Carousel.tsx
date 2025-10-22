import React, { useState, Fragment, useEffect } from "react";
import { cn } from "~/common/utilities/cn";
import Icon from "../Icon/Icon";
import colors from "../../styles/colors";
import Clickable from "../Clickable/Clickable";

interface CarouselProps extends UIContainerProps {
  /** Callback to run when switching between pages. */
  onPageChange?: (currentPage: number) => void;
  /** The slides to be displayed. Can pass an array of any components. */
  slides: Array<React.ReactNode>;
  /** The number of slides to show. Will default to 3 slides if not passed. */
  slidesPerPage?: number;
}

/**
 * Carousels show objects that a user can rotate through. They show a small subset of the objects.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-content-presentation-carousel--docs)
 */
export default function Carousel({
  children,
  className,
  onPageChange,
  slides,
  slidesPerPage = 3,
}: React.PropsWithChildren<CarouselProps>) {
  const [currentPage, setCurrentPage] = useState(1);
  const rightPointer =
    currentPage * slidesPerPage > slides.length
      ? slides.length
      : currentPage * slidesPerPage;
  const leftPointer = rightPointer - slidesPerPage;
  const numPages = Math.ceil(slides.length / slidesPerPage);
  const hasPagination = numPages > 1;
  const hasMorePages = currentPage !== numPages;
  const hasPreviousPage = currentPage !== 1;

  useEffect(() => {
    if (onPageChange) onPageChange(currentPage);
  }, [currentPage, onPageChange]);
  return (
    <div className={className}>
      <div className="flex flex-row justify-between pb-4">
        <div>{children}</div>
        {hasPagination && (
          <div className="flex flex-row items-center space-x-2">
            {/* TODO(lwmaranto): Use Clickable once disabled prop added to Clickable */}
            <span
              onClick={() =>
                hasPreviousPage
                  ? setCurrentPage(currentPage - 1)
                  : setCurrentPage(currentPage)
              }
              aria-hidden="true"
            >
              <Icon
                iconName="chevron_left"
                className={cn(
                  "ml-1 align-middle",
                  hasPreviousPage && "cursor-pointer",
                )}
                alignment="center"
                color={
                  currentPage === 1 ? colors.gray["300"] : colors.gray["800"]
                }
              />
            </span>
            {[...Array(numPages).keys()].map((i) => (
              <Clickable
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                aria-hidden="true"
              >
                <span>
                  <Icon
                    iconName="circle"
                    className="ml-1 cursor-pointer align-middle"
                    size="xs"
                    color={
                      i + 1 === currentPage
                        ? colors.blue["500"]
                        : colors.gray["200"]
                    }
                  />
                </span>
              </Clickable>
            ))}
            {/* TODO(lwmaranto): Use Clickable once disabled prop added to Clickable */}
            <span
              onClick={() =>
                hasMorePages
                  ? setCurrentPage(currentPage + 1)
                  : setCurrentPage(currentPage)
              }
              aria-hidden="true"
            >
              <Icon
                iconName="chevron_right"
                className={cn(
                  "ml-1 align-middle",
                  hasMorePages && "cursor-pointer",
                )}
                color={hasMorePages ? colors.gray["800"] : colors.gray["300"]}
              />
            </span>
          </div>
        )}
      </div>

      <div
        className={`grid grid-cols-${slidesPerPage} carousel-container gap-4 overflow-hidden`}
      >
        {slides.slice(leftPointer, rightPointer).map((slide, index) => (
          <Fragment key={`slide-${index.toString()}`}>{slide}</Fragment>
        ))}
      </div>
    </div>
  );
}
