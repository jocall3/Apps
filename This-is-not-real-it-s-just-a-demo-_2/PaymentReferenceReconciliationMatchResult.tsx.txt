import React from "react";
import {
  Label,
  SelectField,
  Autosuggest,
  Icon,
  Clickable,
} from "../../common/ui-components";

interface PaymentReferenceReconciliationMatchResultProps {
  selectFieldOptions: {
    value: string;
    label: string;
  }[];
  suggestedMatcher: string | null | undefined;
  matcher: string | null;
  referenceValue: string | null | undefined;
  transactionField: string | null | undefined;
  transactionFieldString: string | null | undefined;
  parser: string | null | undefined;
  showParser: boolean;
  callback: (
    matchResultType: string | null | undefined,
    matcher: string | null | undefined,
    parser: string | null | undefined,
    showParser: boolean | null | undefined,
    transactionField: string | null | undefined,
    startDate: string | null,
    endDate: string | null,
  ) => void;
}

function PaymentReferenceReconciliationMatchResult({
  selectFieldOptions,
  matcher,
  referenceValue,
  parser,
  showParser,
  transactionField,
  transactionFieldString,
  suggestedMatcher,
  callback,
}: PaymentReferenceReconciliationMatchResultProps) {
  const transactionFieldOptions = [
    {
      label: "vendor_description",
      value: "vendor_description",
    },
    {
      label: "vendor_id",
      value: "vendor_id",
    },
    {
      label: "unique_vendor_id",
      value: "unique_vendor_id",
    },
    {
      label: "vendor_customer_id",
      value: "vendor_customer_id",
    },
  ];

  return (
    <div className="flex w-full flex-col">
      <div className="flex w-full">
        <Label className="flex self-center pb-4 pr-3">Reference Type</Label>
        <div className="min-w-44">
          <SelectField
            className="justify-right flex"
            handleChange={(e) => {
              callback(
                "Payment Reference",
                e as string,
                parser,
                showParser,
                transactionField,
                null,
                null,
              );
            }}
            id="select-id1"
            name="select-name1"
            selectValue={matcher}
            options={selectFieldOptions}
          />
        </div>
        {referenceValue ? (
          <Label className="flex pb-5 pl-2 text-gray-500">
            {referenceValue}
          </Label>
        ) : (
          <Label className="flex pb-5 pl-2 italic text-gray-400">
            No reference found
          </Label>
        )}
      </div>

      <div className="flex w-full flex-col">
        <div className="flex w-full">
          <Label className="flex self-center pb-4 pr-1">
            Transaction Field
          </Label>
          <div className="min-w-44">
            <SelectField
              className="justify-right flex"
              handleChange={(e) => {
                callback(
                  "Payment Reference",
                  matcher,
                  parser,
                  showParser,
                  e as string,
                  null,
                  null,
                );
              }}
              id="select-id2"
              name="select-name2"
              selectValue={transactionField}
              options={transactionFieldOptions}
            />
          </div>
        </div>
        <Label className="flex pl-10 text-xs text-gray-500">
          {transactionFieldString}
        </Label>
      </div>

      <div className="flex w-full">
        {showParser ? (
          // <Animation animationState={showParser}>
          <div className="flex w-full flex-col">
            <div className="flex w-full pt-2">
              <Label className="justify-left flex self-center pr-1">
                Parser:
              </Label>
              <Label className="self-center px-1">/</Label>
              <Autosuggest
                className="justify-right w-full"
                onChange={(e) => {
                  callback(
                    "Payment Reference",
                    matcher,
                    e.target.value,
                    showParser,
                    transactionField,
                    null,
                    null,
                  );
                }}
                onSuggestionSelect={(e, suggestion) => {
                  callback(
                    "Payment Reference",
                    matcher,
                    suggestion.suggestionValue,
                    showParser,
                    transactionField,
                    null,
                    null,
                  );
                }}
                value={parser || ""}
                suggestions={
                  suggestedMatcher
                    ? [
                        {
                          label: `Suggested: ${suggestedMatcher}`,
                          value: suggestedMatcher,
                        },
                      ]
                    : [
                        {
                          label: "No Suggestion",
                          value: "(.*)",
                        },
                      ]
                }
                placeholder="Enter a value"
              />
              <Label className="self-center px-1">/</Label>
            </div>

            <div className="flex w-full">
              <Clickable
                onClick={() => {
                  callback(
                    "Payment Reference",
                    matcher,
                    null,
                    false,
                    transactionField,
                    null,
                    null,
                  );
                }}
              >
                <div className="mr-auto flex flex-row pb-6 pt-2">
                  <Icon
                    className="self-center text-red-500"
                    iconName="remove"
                    size="xs"
                    color="currentColor"
                  />
                  <Label className="flex self-center pl-1 text-xs text-red-500">
                    Remove Parser
                  </Label>
                </div>
              </Clickable>
            </div>
          </div>
        ) : (
          <div className="flex w-full">
            <Clickable
              onClick={() => {
                callback(
                  "Payment Reference",
                  matcher,
                  parser,
                  true,
                  transactionField,
                  null,
                  null,
                );
              }}
            >
              <div className="mr-auto flex flex-row pb-2 pt-1">
                <Icon
                  className="self-center text-blue-500"
                  iconName="add"
                  size="xs"
                  color="currentColor"
                />
                <Label className="flex self-center pl-1 text-xs text-blue-500">
                  Add Parser
                </Label>
              </div>
            </Clickable>
          </div>
        )}
      </div>
    </div>
  );
}
export default PaymentReferenceReconciliationMatchResult;
