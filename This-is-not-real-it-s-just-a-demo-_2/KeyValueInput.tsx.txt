import React from "react";
import { Field, FieldArray, FieldProps, Formik, FormikProps } from "formik";
import { v4 as uuidv4 } from "uuid";
import * as Yup from "yup";
import { cn } from "~/common/utilities/cn";
import {
  Autosuggest,
  Button,
  FieldGroup,
  Icon,
  Input,
  Label,
  Stack,
} from "../../common/ui-components";

interface Props {
  /** When true, allows users to submit an empty keyValuePair form */
  allowNoEntries?: boolean;
  /** When true, both keys and values must be non empty for the pair to be added as form data */
  completedValuesAndKeys?: boolean;
  /** When true, the component is disabled */
  disabled?: boolean;
  /** When true, hides the Label from field */
  hideLabel?: boolean;
  /** Initial k,v pairs to display */
  initialValues?: Record<string, string>;
  /** Uses inline icon for adding new keyValuePair fields rather than default button */
  inlineAddButton?: boolean;
  /** When true, the key and value input fields appear on different rows */
  multiLines?: boolean;
  /** When true, an empty k,v pair appears underneath the k,v pairs from initial values */
  noInitialEmptyEntry?: boolean;
  /** Function that fires when user types a character. */
  onChange: (keyValuePair: Record<string, string>) => void;
  /** When true, the keyValuePair key/value pair will always be removed when x is pressed.
   * Otherwise, the pair is only removed if the key is not in the initial values
   */
  alwaysDeleteOnRemove?: boolean;
  /** The label  assigned to field */
  label?: string;
  /** Function executed on key press */
  onKeyChange?: (key: string) => void;
  /** Suggested Metadata Key */
  suggestions?: string[];
}

type FormData = Array<{
  deleted?: boolean;
  id: string;
  key: string;
  value: string;
}>;

const rowCompleted = (values: { keyValuePair: FormData }, index: number) =>
  values.keyValuePair[index].key && values.keyValuePair[index].value;

export function checkKeyValuePairs(
  keyValuePair: Record<string, string>,
  initialKeyValuePair?: Record<string, string>,
) {
  return Object.keys(keyValuePair).every((key) => {
    if (keyValuePair[key] !== "") {
      return true;
    }

    // Case when one key is deleted but that same key name is used in another key-value pair
    // e.g. Delete key "test" but rename another key to "test"
    // The delete will set { test: "", test: "new value"}
    // We should ingnore the { test: "" }
    if (
      keyValuePair[key] === "" &&
      initialKeyValuePair &&
      initialKeyValuePair[key] !== ""
    ) {
      return true;
    }

    return false;
  });
}

export const validation = (initialKeyValuePair: Record<string, string>) =>
  Yup.object()
    .nullable()
    .test("ensure_to_have_text", "", (d, { createError }) => {
      if (
        d &&
        !checkKeyValuePairs(d as Record<string, string>, initialKeyValuePair)
      ) {
        return createError({
          message: "Please enter a key and value on all keyValuePair fields",
        });
      }
      return true;
    });

function InlineAddButton({
  push,
  disabled,
}: {
  push: (obj: unknown) => void;
  disabled?: boolean;
}) {
  return (
    <Button
      disabled={disabled}
      iconOnly
      id="add_key_value_pairs"
      onClick={() => push({ key: "", value: "", id: uuidv4() })}
    >
      <Icon iconName="add" size="s" />
    </Button>
  );
}

function KeyValueInput({
  allowNoEntries = true,
  completedValuesAndKeys = true,
  disabled,
  hideLabel,
  initialValues = {},
  inlineAddButton = false,
  multiLines = false,
  noInitialEmptyEntry = false,
  alwaysDeleteOnRemove = false,
  onChange,
  label = "Metadata",
  onKeyChange,
  suggestions,
}: Props) {
  const defaultHandleKeyChange = async (
    values: { keyValuePair: FormData },
    index: number,
    submitForm: FormikProps<{ keyValuePair: FormData }>["submitForm"],
  ) => {
    if (!completedValuesAndKeys || rowCompleted(values, index)) {
      await submitForm();
    }

    if (onKeyChange) {
      void onKeyChange(values.keyValuePair[index].key);
    }
  };

  const initialKeyValuePairs = Object.keys(initialValues).reduce<FormData>(
    (acc, key) => [...acc, { key, value: initialValues[key], id: uuidv4() }],
    [],
  );
  return (
    <FieldGroup>
      <Formik
        initialValues={
          noInitialEmptyEntry
            ? { keyValuePair: initialKeyValuePairs }
            : {
                keyValuePair: initialKeyValuePairs.concat([
                  { key: "", value: "", id: uuidv4() },
                ]),
              }
        }
        onSubmit={(values: { keyValuePair: FormData }) => {
          const newValues = values.keyValuePair.reduce((acc, value) => {
            let newValue = value;
            const allValues = values.keyValuePair.filter(
              (v) => v.key === value.key,
            );
            // This is the case when one deletes a key and renames another key to the deleted key name
            // We want to use the updated key name and value
            if (allValues.length > 1) {
              newValue = allValues.find((v) => !v.deleted) || newValue;
            }
            if (completedValuesAndKeys) {
              if (newValue.key && newValue.value) {
                return { ...acc, [newValue.key]: newValue.value };
              }
              return acc;
            }
            return { ...acc, [newValue.key]: newValue.value };
          }, {});
          if (!alwaysDeleteOnRemove) {
            initialKeyValuePairs.forEach((initialValue) => {
              // This means the original key was replaced with another key
              if (!(initialValue.key in newValues)) {
                newValues[initialValue.key] = "";
              }
            });
          }
          onChange(newValues);
        }}
      >
        {({
          values,
          setFieldValue,
          submitForm,
        }: FormikProps<{ keyValuePair: FormData }>) => (
          <>
            {!hideLabel && <Label>{label}</Label>}
            <FieldArray name="keyValuePair">
              {({ push, replace, remove }) => (
                <Stack className="gap-4">
                  {values.keyValuePair.map((keyValuePair, index) =>
                    values.keyValuePair[index]?.deleted ? null : (
                      <div
                        className={cn(
                          "flex",
                          multiLines ? "flex-col" : "items-end gap-x-4",
                        )}
                        key={keyValuePair.id}
                      >
                        <FieldGroup>
                          <Field name={`keyValuePair.${index}.key`}>
                            {({ field: fieldProps }: FieldProps<string>) => (
                              <div
                                className={cn(
                                  multiLines ? "w-full" : "flex items-end",
                                )}
                              >
                                <Autosuggest
                                  required
                                  placeholder={
                                    disabled ? fieldProps.value : "Key"
                                  }
                                  className={cn(
                                    multiLines ? "mb-4" : "min-w-[207px]",
                                  )}
                                  field={fieldProps.name}
                                  disabled={disabled}
                                  suggestions={
                                    suggestions?.map((k) => ({
                                      label: k,
                                      value: k,
                                    })) || []
                                  }
                                  onChange={(e) => {
                                    fieldProps.onChange(e);
                                    defaultHandleKeyChange(
                                      values,
                                      index,
                                      submitForm,
                                    ).catch(() => {});
                                  }}
                                  onSuggestionSelect={(e, suggestion) => {
                                    void setFieldValue(
                                      `keyValuePair.${index}.key`,
                                      suggestion.suggestionValue,
                                    );
                                    defaultHandleKeyChange(
                                      values,
                                      index,
                                      submitForm,
                                    ).catch(() => {});
                                  }}
                                  onFocus={() => {
                                    if (onKeyChange) {
                                      void onKeyChange(
                                        values.keyValuePair[index].key,
                                      );
                                    }
                                  }}
                                  value={disabled ? "" : fieldProps.value}
                                />
                              </div>
                            )}
                          </Field>
                        </FieldGroup>
                        <FieldGroup>
                          <Field name={`keyValuePair.${index}.value`}>
                            {({ field: fieldProps }: FieldProps<string>) => (
                              <div
                                className={cn(
                                  multiLines ? "w-full" : "flex items-end",
                                )}
                              >
                                <Input
                                  required
                                  placeholder={
                                    disabled ? fieldProps.value : "Value"
                                  }
                                  disabled={disabled}
                                  onChange={(e) => {
                                    void setFieldValue(
                                      `keyValuePair.${index}.value`,
                                      e.target.value,
                                    );
                                    // setFieldValue is async, so running `submitForm` immediately afterwards
                                    // causes the validation to run on stale values. There is no clean workaround
                                    // other than calling submit on the next event loop using setTimeout.
                                    // https://github.com/jaredpalmer/formik/issues/529
                                    setTimeout(() => {
                                      submitForm().catch(() => {});
                                    });
                                  }}
                                  name={fieldProps.name}
                                  value={disabled ? "" : fieldProps.value}
                                  className="min-w-[207px]"
                                />
                              </div>
                            )}
                          </Field>
                        </FieldGroup>
                        <div
                          className={cn(
                            "flex items-center",
                            multiLines ? "mt-4" : "gap-2",
                          )}
                        >
                          <Button
                            onClick={() => {
                              const k = values.keyValuePair[index].key;
                              if (
                                alwaysDeleteOnRemove ||
                                !Object.prototype.hasOwnProperty.call(
                                  initialValues,
                                  k,
                                )
                              ) {
                                remove(index);
                              } else {
                                replace(index, {
                                  ...values.keyValuePair[index],
                                  value: "",
                                  deleted: true,
                                });
                              }
                              // Make sure theres always one Key Value Input row if not allow
                              if (
                                !allowNoEntries &&
                                values.keyValuePair.reduce((acc, curr) => {
                                  const newCount = curr.deleted ? acc + 1 : acc;
                                  return newCount;
                                }, 0) ===
                                  values.keyValuePair.length - 1
                              ) {
                                push({ key: "", value: "", id: uuidv4() });
                              }
                              submitForm().catch(() => {});
                            }}
                            disabled={disabled}
                            id={`remove_key_value_pairs_${index}`}
                            iconOnly
                          >
                            <Icon iconName="clear" size="s" />
                          </Button>
                          {inlineAddButton &&
                            values.keyValuePair.length - 1 === index && (
                              <InlineAddButton
                                push={push}
                                disabled={disabled}
                              />
                            )}
                        </div>
                      </div>
                    ),
                  )}
                  {inlineAddButton && values.keyValuePair.length === 0 && (
                    <Button
                      onClick={() => push({ key: "", value: "", id: uuidv4() })}
                      disabled={disabled}
                      id="add_key_value_pairs"
                      className="mb-4 w-36"
                      iconOnly
                    >
                      <Icon iconName="add" size="s" />
                      <span>Add {label}</span>
                    </Button>
                  )}
                  {!inlineAddButton && (
                    <Button
                      onClick={() => push({ key: "", value: "", id: uuidv4() })}
                      disabled={disabled}
                      id="add_key_value_pairs"
                      className="w-36"
                      iconOnly
                    >
                      <Icon iconName="add" size="s" />
                      <span>Add {label}</span>
                    </Button>
                  )}
                </Stack>
              )}
            </FieldArray>
          </>
        )}
      </Formik>
    </FieldGroup>
  );
}

export default KeyValueInput;
