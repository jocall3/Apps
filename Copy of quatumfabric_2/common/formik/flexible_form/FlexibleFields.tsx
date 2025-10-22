import React from "react";
import { FieldsRow } from "~/common/ui-components";
import { FormFieldType } from "../../../generated/dashboard/graphqlSchema";
import FlexibleField from "./FlexibleField";

export interface FlexibleFieldsProps {
  name: string;
  fields: Array<FormFieldType>;
}

export default function FlexibleFields({ name, fields }: FlexibleFieldsProps) {
  return (
    <FieldsRow columns={1}>
      {fields.map((field) => (
        <FlexibleField key={field.name} formField={field} name={name} />
      ))}
    </FieldsRow>
  );
}
