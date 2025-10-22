import React from "react";
import { v4 } from "uuid";
import ReactTooltip from "react-tooltip";
import { useToast } from "@chakra-ui/react";
import { Clickable, Heading, Toast, ToastPanel } from "~/common/ui-components";
import { useCopyText } from "~/common/utilities/useCopyText";

interface OverviewCardPropsType {
  title: string;
  subheader?: string | React.ReactNode;
  value: string | React.ReactNode;
  copyableValue?: string;
  link?: string;
  tooltip?: string | null | undefined;
}

export function OverviewCard(props: OverviewCardPropsType) {
  const [, , copy] = useCopyText();
  const toast = useToast();

  const { title, subheader, value, copyableValue, link, tooltip } = props;

  return (
    <div>
      <div className="ml-4 flex h-full flex-col gap-2 p-2">
        <div className="flex flex-wrap">
          {link ? (
            <a
              className="mr-2 text-xxs font-medium uppercase text-gray-500 hover:text-blue-500"
              href={link}
              rel="noopener noreferrer"
            >
              {title} →
            </a>
          ) : (
            <p className="mr-2 text-xxs font-medium uppercase text-gray-500">
              {title}
            </p>
          )}
          {subheader && (
            <div className="text-xxs font-medium uppercase text-gray-400">
              {subheader}
            </div>
          )}
        </div>
        <div className="flex flex-row" data-dd-action-name="overview bar">
          {copyableValue ? (
            <Clickable
              onClick={() => {
                copy(copyableValue);
                toast({
                  duration: 3000,
                  position: "bottom",
                  render: () => (
                    <Toast>
                      <ToastPanel>Copied items to clipboard</ToastPanel>
                    </Toast>
                  ),
                });
              }}
            >
              <span data-tip={tooltip}>
                <Heading
                  level="h3"
                  size="xl"
                  className="font-medium text-gray-900"
                >
                  {value}
                </Heading>
              </span>
            </Clickable>
          ) : (
            <span data-tip={tooltip}>
              <Heading
                level="h3"
                size="xl"
                className="font-medium text-gray-900"
              >
                {value}
              </Heading>
            </span>
          )}
          {tooltip && (
            <ReactTooltip
              multiline
              data-place="top"
              data-type="dark"
              data-effect="float"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export type HeaderComponentType = {
  component: React.ElementType;
  className?: string;
  classes?: string;
  [key: string]: unknown;
};

export default function OverviewBar({
  title = "Metrics",
  children,
  headerComponents = [],
}: {
  title?: string;
  children:
    | React.ReactElement<typeof OverviewCard>
    | React.ReactElement<typeof OverviewCard>[];
  headerComponents?: Array<HeaderComponentType>;
}) {
  const components = headerComponents.map(
    ({ component: Component, ...options }) => (
      <Component key={v4()} {...options} />
    ),
  );

  return (
    <div className="min-w-fit rounded border border-alpha-black-100 bg-background-default">
      <div className="flex flex-row items-center justify-between px-6 pt-3">
        <span className="text-base font-medium text-gray-700">{title}</span>
        <div className="grid grid-flow-col gap-2">{components}</div>
      </div>
      <div className="p-4">
        <div className="-ml-4 grid grid-flow-row-dense mint-lg:grid-flow-col-dense mint-lg:divide-x">
          {children}
        </div>
      </div>
    </div>
  );
}
