import React from "react";
import {
  ErrorMessage,
  Field,
  FieldArray,
  FieldArrayRenderProps,
  FieldProps,
  FormikErrors,
  FormikTouched,
  getIn,
} from "formik";
import { cn } from "~/common/utilities/cn";
import { Autosuggest, FormSurface, Icon } from "../ui-components";
import { required } from "../ui-components/validations";
import useGetMetadataKeys from "../utilities/useGetMetadataKeys";
import { KeyValuePair } from "../../app/constants/payment_order_form";

const SUGGESTION_LIST_SIZE = 10;

export enum FieldTypeEnum {
  Metadata = "metadata",
  ComplianceRuleMetadata = "complianceRuleMetadata",
  CustomIdentifiers = "customIdentifiers",
}

const FIELD_TYPE_TITLES = {
  metadata: "Metadata",
  complianceRuleMetadata: "Compliance Rule Metadata",
  customIdentifiers: "Custom Identifiers",
};

const FIELD_TYPE_TOOLTIP_TEXT = {
  metadata: `Free-form pairs that you can search for with the Modern Treasury API,
  e.g. Key: “my_internal_id”, Value: “abc123".`,
  complianceRuleMetadata: `Custom key-value pair for usage in compliance rules.`,
  customIdentifiers: `Key-value pairs representing remittance information for reconciliation.`,
};

interface FormValues {
  metadata?: KeyValuePair[];
  complianceRuleMetadata?: KeyValuePair[];
}

interface FormikKeyValueInputProps {
  fieldInvalid: (
    errors: FormikErrors<FormValues>,
    touched: FormikTouched<FormValues>,
    fieldName: string,
  ) => boolean;
  fieldType: FieldTypeEnum;
  resource: string;
}

export default function FormikKeyValueInput({
  fieldInvalid,
  resource,
  fieldType,
}: FormikKeyValueInputProps) {
  const [metadataKeys, getMetadataKeys] = useGetMetadataKeys();

  const handleMetadataKeyChange = (value: string) => {
    if (fieldType === FieldTypeEnum.Metadata) {
      void getMetadataKeys({
        variables: {
          first: SUGGESTION_LIST_SIZE,
          key: value.toString(),
          resource,
        },
      });
    }
  };

  return (
    <FieldArray
      name={fieldType}
      render={({
        form,
        remove,
        replace,
        push,
        name,
      }: FieldArrayRenderProps) => {
        const keyValuePairs = getIn(form.values, name) as KeyValuePair[];

        const validateKeys = (value: string): string | undefined => {
          const requiredValidation = required(value?.trim());
          if (requiredValidation) return requiredValidation;
          if (
            (keyValuePairs || []).filter(
              (data) => !data.deleted && data.key === value,
            ).length > 1
          )
            return "Key is defined multiple times";
          return undefined;
        };

        return (
          <FormSurface
            heading={FIELD_TYPE_TITLES[fieldType]}
            optional
            id={`${fieldType}Section`}
            initialShowFormFields={!!keyValuePairs}
            addButtonProps={{
              id: `${fieldType}AddButton`,
              onClick: () => push({ key: "", value: "" }),
            }}
          >
            <div className="flex flex-col gap-4 pt-4">
              {keyValuePairs?.length === 0 && (
                <span className="text-xs text-text-muted">
                  No {FIELD_TYPE_TITLES[fieldType].toLowerCase()} added
                </span>
              )}
              {keyValuePairs && keyValuePairs.length > 0 && (
                <div className="text-xs">
                  {FIELD_TYPE_TOOLTIP_TEXT[fieldType]}
                </div>
              )}
              {keyValuePairs &&
                keyValuePairs.map((data, index) =>
                  data.deleted ? null : (
                    <div
                      className="group flex w-full items-start gap-4"
                      key={index}
                    >
                      <div className="flex-1 flex-col">
                        <Field
                          id={`${fieldType}[${index}].key`}
                          name={`${fieldType}[${index}].key`}
                          validate={validateKeys}
                        >
                          {({ field: fieldProps }: FieldProps<string>) => (
                            <Autosuggest
                              required
                              placeholder="Key"
                              field={fieldProps.name}
                              suggestions={metadataKeys.map((k) => ({
                                label: k,
                                value: k,
                              }))}
                              // Pass in an empty but truthy value to override the default styling of Autosuggest.
                              className={cn(
                                "mr-0",
                                fieldInvalid(
                                  form.errors,
                                  form.touched,
                                  `${fieldType}[${index}].key`,
                                )
                                  ? "border border-red-500"
                                  : "",
                              )}
                              onChange={(e) => {
                                fieldProps.onChange(e);
                                handleMetadataKeyChange(e.target.value);
                              }}
                              onSuggestionSelect={(e, suggestion) => {
                                void form.setFieldValue(
                                  `${fieldType}.${index}.key`,
                                  suggestion.suggestionValue,
                                );
                              }}
                              onFocus={() => {
                                handleMetadataKeyChange(fieldProps.value);
                              }}
                              onBlur={(e) => {
                                fieldProps.onBlur(e);
                              }}
                              value={fieldProps.value}
                            />
                          )}
                        </Field>
                        <ErrorMessage
                          name={`${fieldType}[${index}].key`}
                          component="span"
                          className="text-xs text-text-critical"
                        />
                      </div>
                      <div className="flex-1 flex-col">
                        <Field
                          name={`${fieldType}[${index}].value`}
                          validate={required}
                          placeholder="Value"
                          className={cn(
                            "h-8 w-full rounded-sm px-2 py-1 text-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                            fieldInvalid(
                              form.errors,
                              form.touched,
                              `${fieldType}[${index}].value`,
                            )
                              ? "border border-red-500"
                              : " border border-border-default",
                          )}
                        />
                        <ErrorMessage
                          name={`${fieldType}[${index}].value`}
                          component="span"
                          className="text-xs text-text-critical"
                        />
                      </div>

                      {/* Remove Key Value Pair */}
                      <button
                        type="button"
                        onClick={() => {
                          const k = keyValuePairs[index].key;
                          if (
                            !keyValuePairs.map((pair) => pair.key).includes(k)
                          ) {
                            remove(index);
                          } else {
                            replace(index, {
                              ...keyValuePairs[index],
                              value: "",
                              deleted: true,
                            });
                          }
                        }}
                        className="mt-1 flex h-6 w-6 flex-none items-center justify-center justify-self-center hover:rounded hover:bg-gray-100"
                      >
                        <Icon iconName="clear" />
                      </button>
                    </div>
                  ),
                )}
            </div>
          </FormSurface>
        );
      }}
    />
  );
}
