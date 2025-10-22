import * as React from "react";
import { cn } from "~/common/utilities/cn";

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  className?: string;
}

/**
 * Cards put related information into a single surface.
 *
 * [View in the MINT Documentation ↗](https://mt.style/?path=/docs/system-ui-content-presentation-card-card--docs)
 */
const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex flex-col gap-4 rounded border border-alpha-black-100 bg-white p-4",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";

const CardHeading = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col", className)} {...props} />
  ),
);
CardHeading.displayName = "CardHeading";

const CardHeader = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-row justify-between gap-4", className)}
      {...props}
    />
  ),
);
CardHeader.displayName = "CardHeader";

const CardActions = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-row flex-wrap justify-end gap-2", className)}
      {...props}
    />
  ),
);
CardActions.displayName = "CardActions";

const CardTitle = React.forwardRef<HTMLParagraphElement, CardProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("text-base font-medium", className)}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<HTMLParagraphElement, CardProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn("text-xs font-medium text-gray-400", className)}
      {...props}
    />
  ),
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn(className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardHeader,
  CardHeading,
  CardActions,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
};
