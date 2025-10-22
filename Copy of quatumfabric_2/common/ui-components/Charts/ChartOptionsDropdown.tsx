import React from "react";
import domtoimage from "dom-to-image";
import { Popover as HeadlessPopover } from "@headlessui/react";
import Icon from "../Icon/Icon";
import { Popover, PopoverPanel, PopoverTrigger } from "../Popover/Popover";
import ActionItem from "../ActionItem/ActionItem";

export const SUPPRESS_FROM_DOWNLOAD_ID = "ignore-from-image-download";

export interface ChartOptionsProps extends UIContainerProps {
  element: HTMLElement | null;
  fileNamePrefix: string;
}

export default function ChartOptionsDropdown({
  className,
  element,
  fileNamePrefix,
}: ChartOptionsProps) {
  function imageDownloadFilter(node) {
    const id = (node as Element).id || "";
    return !id.includes(SUPPRESS_FROM_DOWNLOAD_ID);
  }

  async function chartToImage(name: string, htmlElement: HTMLElement) {
    await domtoimage
      .toJpeg(htmlElement, {
        quality: 1,
        bgcolor: "#FFFFFF",
        filter: imageDownloadFilter,
      })
      .then((dataUrl) => {
        const downloadableImageLink = document.createElement("a");
        downloadableImageLink.download = `${name}.jpeg`;
        downloadableImageLink.href = dataUrl;
        downloadableImageLink.click();
      });
  }

  return (
    element && (
      <div id={SUPPRESS_FROM_DOWNLOAD_ID} className={className}>
        <Popover>
          <PopoverTrigger as="div">
            <Icon
              className="cursor-pointer text-gray-300"
              iconName="more_vertical"
              color="currentColor"
              alignment="baseline"
            />
          </PopoverTrigger>
          <PopoverPanel
            anchorOrigin={{ horizontal: "right" }}
            className="border-0 drop-shadow-md"
          >
            <ActionItem>
              <HeadlessPopover.Button
                onClick={() => {
                  chartToImage(
                    `${fileNamePrefix}_${Date.now()}`,
                    element,
                  ).catch(() => {});
                }}
              >
                Download as Image
              </HeadlessPopover.Button>
            </ActionItem>
          </PopoverPanel>
        </Popover>
      </div>
    )
  );
}
