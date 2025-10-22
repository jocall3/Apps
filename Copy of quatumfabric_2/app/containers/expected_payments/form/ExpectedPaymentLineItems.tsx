import React from "react";
import {
  Field,
  connect,
  FormikProps,
  FieldArray,
  ErrorMessage,
  FormikErrors,
  FormikTouched,
  getIn,
} from "formik";
import { cn } from "~/common/utilities/cn";
import {
  FormValues,
  KeyValuePair,
} from "../../../constants/payment_order_form";
import { required } from "../../../../common/ui-components/validations";
import FormikCurrencyInput from "../../../../common/formik/FormikCurrencyInput";
import {
  ActionItem,
  Button,
  Icon,
  Popover,
  PopoverPanel,
  PopoverTrigger,
} from "../../../../common/ui-components";

interface ExpectedPaymentLineItemProps {
  fieldInvalid: (
    errors: FormikErrors<FormValues>,
    touched: FormikTouched<FormValues>,
    fieldName: string,
  ) => boolean;
  isEditForm: boolean;
}

interface PopoverRenderProps {
  // eslint-disable-next-line react/no-unused-prop-types
  open: () => void;
  // eslint-disable-next-line react/no-unused-prop-types
  close: () => void;
}

function ExpectedPaymentLineItems({
  formik: { values, setFieldValue, errors, touched },
  fieldInvalid,
  isEditForm,
}: ExpectedPaymentLineItemProps & { formik: FormikProps<FormValues> }) {
  return (
    <div className="flex flex-col">
      {/* Line Items */}
      <FieldArray
        name="lineItems"
        render={(arrayHelpers) => (
          <>
            <div className="flex flex-row items-center">
              <span className="text-base font-medium">Line Item</span>
              <span className="pl-2 text-xs font-normal text-text-muted">
                Optional
              </span>

              <Button
                id="lineItemsAddButton"
                className="ml-auto font-normal"
                buttonHeight="small"
                buttonType="text"
                onClick={() =>
                  arrayHelpers.push({
                    description: "",
                    amount: "",
                    metadata: [],
                    accountingDetails: [],
                  })
                }
              >
                <Icon iconName="add" />
                Add line item
              </Button>
            </div>
            <hr className="mb-2 mt-2" />
            {values?.lineItems && values?.lineItems.length === 0 && (
              <span className="text-xs text-text-muted">
                No line items added
              </span>
            )}
            {values?.lineItems && values?.lineItems.length > 0 && (
              <div className="mt-4 flex border border-border-default bg-gray-25 p-4">
                <div className="flex w-full flex-col gap-y-4">
                  {(values?.lineItems || []).map((lineItem, index) => {
                    const key = `lineItems.${index}`;
                    const { metadata } = lineItem;

                    return (
                      <div key={key} className="flex w-full flex-col gap-y-4">
                        {/* Line Item Fields */}
                        <div className="flex w-full flex-row gap-4">
                          <div className="flex-1 flex-col">
                            <Field
                              id={`lineItems[${index}].description`}
                              name={`lineItems[${index}].description`}
                              placeholder="Item Name"
                              className={cn(
                                "h-8 w-full rounded-sm px-2 py-1 text-sm placeholder-gray-500 shadow-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                                fieldInvalid(
                                  errors,
                                  touched,
                                  `lineItems[${index}].description`,
                                )
                                  ? "border border-red-500"
                                  : " border border-border-default",
                              )}
                              value={lineItem.description}
                              validate={required}
                            />
                            <ErrorMessage
                              name={`lineItems[${index}].description`}
                              component="span"
                              className="text-xs text-text-critical"
                            />
                          </div>
                          <div className="flex-1 flex-col">
                            <Field
                              id={`lineItems[${index}].amount`}
                              name={`lineItems[${index}].amount`}
                              component={FormikCurrencyInput}
                              className={cn(
                                "h-8 w-full rounded-sm px-2 py-1 text-sm placeholder-gray-500 shadow-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                                fieldInvalid(
                                  errors,
                                  touched,
                                  `lineItems[${index}].amount`,
                                )
                                  ? "border border-red-500"
                                  : "border border-border-default",
                              )}
                              validate={required}
                            />
                            <ErrorMessage
                              name={`lineItems[${index}].amount`}
                              component="span"
                              className="text-xs text-text-critical"
                            />
                          </div>

                          {/* Option menu */}
                          <Popover>
                            <div className="flex h-full flex-none items-center justify-center">
                              <PopoverTrigger
                                as="button"
                                className="flex h-6 w-6 items-center justify-center hover:rounded hover:bg-gray-100"
                              >
                                <div
                                  id={`lineItems[${index}].menu`}
                                  className="flex h-full items-center justify-center"
                                >
                                  <Icon iconName="more_horizontal" />
                                </div>
                              </PopoverTrigger>
                            </div>
                            <PopoverPanel
                              anchorOrigin={{
                                horizontal: "right",
                              }}
                            >
                              {({ close }: PopoverRenderProps) => (
                                <div id={`lineItems[${index}].actions`}>
                                  {/* Add Metadata */}
                                  <ActionItem
                                    type="default"
                                    onClick={() => {
                                      arrayHelpers.replace(index, {
                                        ...lineItem,
                                        metadata: [
                                          ...(lineItem.metadata as []),
                                          { key: "", value: "" },
                                        ],
                                      });
                                    }}
                                  >
                                    Add Metadata
                                  </ActionItem>

                                  {/* Remove Line Item */}
                                  <ActionItem
                                    type="default"
                                    onClick={() => {
                                      arrayHelpers.remove(index);
                                      close();
                                    }}
                                  >
                                    <span className="text-red-500">
                                      Delete Line Item
                                    </span>
                                  </ActionItem>
                                </div>
                              )}
                            </PopoverPanel>
                          </Popover>
                        </div>

                        {/* Metadata */}
                        {metadata && metadata.length > 0 && (
                          <div className="w-full">
                            <FieldArray
                              name={`lineItems[${index}].metadata`}
                              render={({ remove, form, name }) => {
                                const keyValuePairs = getIn(
                                  form.values,
                                  name,
                                ) as KeyValuePair[];

                                const validateKeys = (
                                  value: string,
                                ): string | undefined => {
                                  const requiredValidation = required(
                                    value?.trim(),
                                  );
                                  if (requiredValidation)
                                    return requiredValidation;
                                  if (
                                    (keyValuePairs || []).filter(
                                      (data) =>
                                        !data.deleted && data.key === value,
                                    ).length > 1
                                  )
                                    return "Key is defined multiple times";
                                  return undefined;
                                };

                                return (
                                  <div className="flex w-full flex-col gap-4">
                                    <div className="-mb-2 w-full">
                                      <span className="text-xs">Metadata</span>
                                    </div>

                                    {/* Metadata items */}
                                    {metadata.map(
                                      (data: unknown, dataIndex: number) => {
                                        const metadataKey = `metadata${dataIndex}`;

                                        if (metadata[dataIndex].deleted) {
                                          return null;
                                        }

                                        return (
                                          <div
                                            key={metadataKey}
                                            className="group flex items-center"
                                          >
                                            <div className="flex w-full flex-row gap-4">
                                              <div className="flex-1 flex-col">
                                                <Field
                                                  id={`lineItems[${index}].metadata[${dataIndex}].key`}
                                                  name={`lineItems[${index}].metadata[${dataIndex}].key`}
                                                  placeholder="Key"
                                                  className={cn(
                                                    "h-8 w-full rounded-sm px-2 py-1 text-sm placeholder-gray-500 shadow-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                                                    fieldInvalid(
                                                      errors,
                                                      touched,
                                                      `lineItems[${index}].metadata[${dataIndex}].key`,
                                                    )
                                                      ? "border border-red-500"
                                                      : " border border-border-default",
                                                  )}
                                                  validate={validateKeys}
                                                />
                                                <ErrorMessage
                                                  name={`lineItems[${index}].metadata[${dataIndex}].key`}
                                                  component="span"
                                                  className="text-xs text-text-critical"
                                                />
                                              </div>
                                              <div className="flex-1 flex-col">
                                                <Field
                                                  id={`lineItems[${index}].metadata[${dataIndex}].value`}
                                                  name={`lineItems[${index}].metadata[${dataIndex}].value`}
                                                  placeholder="Value"
                                                  className={cn(
                                                    "h-8 w-full rounded-sm px-2 py-1 text-sm placeholder-gray-500 shadow-sm outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                                                    fieldInvalid(
                                                      errors,
                                                      touched,
                                                      `lineItems[${index}].metadata[${dataIndex}].value`,
                                                    )
                                                      ? "border border-red-500"
                                                      : " border border-border-default",
                                                  )}
                                                  validate={required}
                                                />
                                                <ErrorMessage
                                                  name={`lineItems[${index}].metadata[${dataIndex}].value`}
                                                  component="span"
                                                  className="text-xs text-text-critical"
                                                />
                                              </div>
                                              {/* Remove Metadata */}

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  if (isEditForm) {
                                                    const md =
                                                      metadata[dataIndex];
                                                    remove(dataIndex);
                                                    if (md.key !== undefined) {
                                                      const updatedMetadata =
                                                        metadata.filter(
                                                          (metaD) =>
                                                            metaD !== md,
                                                        );
                                                      // MetadataService expects {key: "key", "value": ""}
                                                      // to delete metadata on a line item. so key is present
                                                      // but value is empty
                                                      updatedMetadata.push({
                                                        key: md.key,
                                                        value: "",
                                                        deleted: true,
                                                      });
                                                      void setFieldValue(
                                                        `lineItems[${index}].metadata`,
                                                        updatedMetadata,
                                                      );
                                                    }
                                                  } else {
                                                    remove(dataIndex);
                                                  }
                                                }}
                                                className="mt-1 flex h-6 w-6 flex-none items-center justify-center hover:rounded hover:bg-gray-100"
                                              >
                                                <div
                                                  id={`lineItems[${index}].metadata[${dataIndex}].remove`}
                                                  className="hidden group-hover:flex"
                                                >
                                                  <Icon iconName="clear" />
                                                </div>
                                              </button>
                                            </div>
                                          </div>
                                        );
                                      },
                                    )}
                                  </div>
                                );
                              }}
                            />
                          </div>
                        )}
                        {/* End Metadata */}

                        {values?.lineItems &&
                          values?.lineItems.length > 1 &&
                          index + 1 < values.lineItems.length &&
                          ((lineItem.metadata && !!lineItem.metadata.length) ||
                            (lineItem.accountingDetails &&
                              !!lineItem.accountingDetails.length)) && (
                            <div className="flex w-full gap-4">
                              <hr className="mt-3 flex-1 border-border-default" />
                              <div className="h-6 w-6 flex-none" />
                            </div>
                          )}

                        {/* End Line Item */}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      />
    </div>
  );
}

export default connect<ExpectedPaymentLineItemProps, FormValues>(
  ExpectedPaymentLineItems,
);
