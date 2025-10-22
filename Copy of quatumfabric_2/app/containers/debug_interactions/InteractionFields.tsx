import { Field, useFormikContext } from "formik";
import React, { useEffect } from "react";
import SanitizedHTML from "react-sanitized-html";
import { FieldGroup, Label } from "~/common/ui-components";
import { DebugInteractionsQuery } from "~/generated/dashboard/graphqlSchema";
import FlexibleFields from "~/common/formik/flexible_form/FlexibleFields";
import { FormikErrorMessage, FormikSelectField } from "~/common/formik";
import { CellEnum } from "~/app/constants";
import { required } from "../../../common/ui-components/validations";

interface InteractionFieldsProps {
  debugInteraction?: DebugInteractionsQuery["debugInteractions"][0];
}

export const ALLOWED_TAGS = ["a"];

export default function InteractionFields({
  debugInteraction,
}: InteractionFieldsProps) {
  const { validateForm, setFieldValue } = useFormikContext();

  useEffect(() => {
    const updateForm = async () => {
      await setFieldValue("arguments", undefined);

      if (debugInteraction?.parameters) {
        for (let i = 0; i < debugInteraction.parameters.length; i += 1) {
          const p = debugInteraction.parameters[i];

          if (p.initialValue && p.inputType === "boolean_select") {
            let value;
            if (p.initialValue === "true") {
              value = true;
            } else if (p.initialValue === "false") {
              value = false;
            }

            if (value !== undefined) {
              // eslint-disable-next-line no-await-in-loop
              await setFieldValue(`arguments.${p.name}`, value);
            }
          }
        }
      }

      await validateForm();
    };

    void updateForm();
  }, [validateForm, setFieldValue, debugInteraction]);

  if (!debugInteraction) {
    return null;
  }

  const { description, parameters } = debugInteraction;

  return (
    <>
      {description && (
        <div>
          <p className="text-s font-semibold">Description</p>
          <p className="text-s font-normal">
            <SanitizedHTML allowedTags={ALLOWED_TAGS} html={description} />
          </p>
        </div>
      )}
      <FieldGroup>
        <Label>Cell</Label>
        <Field
          id="cell"
          name="cell"
          options={Object.entries(CellEnum).map(([, value]) => ({
            label: value,
            value,
          }))}
          component={FormikSelectField}
          validate={required}
        />
        <FormikErrorMessage name="cell" />
      </FieldGroup>
      {parameters && <FlexibleFields name="arguments" fields={parameters} />}
    </>
  );
}
