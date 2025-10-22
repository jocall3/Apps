import React from "react";
import { cn } from "~/common/utilities/cn";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardHeading,
} from "../../../../common/ui-components";

export function ExampleWidget({
  color = "bg-violet-50 text-violet-300",
  heading = "Heading",
  height = "aspect-video",
}: {
  color?: string;
  heading?: string;
  height?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex w-full items-center justify-between gap-4">
          {heading && (
            <CardHeading>
              <div className="text-base font-medium">{heading}</div>
            </CardHeading>
          )}
          <Button>Filter</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "flex items-center justify-center text-xs font-medium ",
            color,
            height,
          )}
        >
          This is an example.
        </div>
      </CardContent>
    </Card>
  );
}

export const ExampleWidget02 = () =>
  React.cloneElement(<ExampleWidget color="bg-green-50 text-green-300" />);

export const ExampleWidget03 = () =>
  React.cloneElement(<ExampleWidget color="bg-blue-50 text-blue-300" />);
