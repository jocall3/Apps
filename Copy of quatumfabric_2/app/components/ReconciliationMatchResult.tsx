import React from "react";
import { Field, getIn } from "formik";
import { MatchResult } from "../../generated/dashboard/graphqlSchema";
import {
  FieldsRow,
  Label,
  MTContainer,
  Textarea,
  Icon,
} from "../../common/ui-components";
import { FormikTextareaFieldProps } from "../../common/formik/FormikTextareaField";

interface MatcherTextAreaFieldProps extends FormikTextareaFieldProps {
  callback: (
    id: string,
    strategyName: string,
    field: string,
    matcher_type: string,
    matcher: string,
  ) => void;
  matcherId: string;
  strategyName: string;
  matcherField: string;
  matcherType: string;
}

function MatchResultTextareaField({
  field,
  form,
  meta,
  callback,
  matcherId,
  strategyName,
  matcherField,
  matcherType,
  ...args
}: MatcherTextAreaFieldProps) {
  return (
    <Textarea
      {...args}
      name={field.name}
      value={field.value as string}
      onChange={(e) => {
        void form.setFieldValue(field.name, e.target.value);
        callback(
          matcherId,
          strategyName,
          matcherField,
          matcherType,
          String(e?.target?.value),
        );
      }}
      onBlur={() => {
        void form.setFieldTouched(field.name, true);
      }}
      invalid={
        (getIn(form.errors, field.name) &&
          getIn(form.touched, field.name)) as boolean
      }
    />
  );
}

interface ReconciliationMatchResultProps {
  matchResult: MatchResult;
  strategyName: string;
  matcherType: string;
  callback: (
    id: string,
    strategy_name: string,
    field: string,
    matcher_type: string,
    matcher: string,
  ) => void;
}

function ReconciliationMatchResult({
  matchResult,
  strategyName,
  matcherType,
  callback,
}: ReconciliationMatchResultProps) {
  const matcherId = strategyName + matcherType + matchResult.field;

  return (
    <MTContainer>
      <div className="pl-2 pr-2">
        <div className="border-mt-gray-200 rounded border">
          <div className="px-4 py-2">
            <div className="w-full">
              <span className="font-app relative left-0 text-base font-medium">
                {matchResult.field}
              </span>
              {matchResult.match ? (
                <Icon
                  className="float-right text-green-500"
                  iconName="checkmark_circle"
                  color="currentColor"
                  size="l"
                />
              ) : (
                <Icon
                  className="float-right text-red-500"
                  iconName="remove_circle"
                  color="currentColor"
                  size="l"
                />
              )}
            </div>
          </div>

          <div className="border-mt-gray-200 border-t p-2" />
          <div className="pl-4 pr-4">
            <FieldsRow
              className="form-row flex justify-center border-b-2 border-gray-50"
              columns={1}
            >
              <div>
                <Field
                  name={matcherId}
                  id={matcherId}
                  callback={callback}
                  matcherId={matcherId}
                  strategyName={strategyName}
                  matcherField={matchResult.field}
                  matcherType={matchResult.matcherType}
                  component={MatchResultTextareaField}
                />
                <Label labelPrefix="Suggested:">
                  {matchResult.suggestedMatcher}
                </Label>
              </div>
            </FieldsRow>
            <FieldsRow columns={1}>
              <Label labelPrefix="Expected: ">{matchResult.expected}</Label>
            </FieldsRow>
            <FieldsRow columns={1}>
              <Label labelPrefix="Actual: ">{matchResult.actual}</Label>
            </FieldsRow>
          </div>
        </div>
      </div>
    </MTContainer>
  );
}

export default ReconciliationMatchResult;
