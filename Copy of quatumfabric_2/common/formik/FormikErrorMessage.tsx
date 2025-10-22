import { ErrorMessage } from "formik";
import React from "react";
import { cn } from "~/common/utilities/cn";

export interface FormikErrorMessageProps {
  name: string;
  className?: string;
}

export default function FormikErrorMessage({
  name,
  className,
}: FormikErrorMessageProps) {
  return (
    <ErrorMessage
      name={name}
      component="span"
      className={cn("text-red-500", className)}
    />
  );
}
