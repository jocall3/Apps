import React from "react";
import {
  Label,
  SelectField,
  Autosuggest,
  Icon,
  Clickable,
} from "../../common/ui-components";

interface FromTransactionReconciliationMatchResultProps {
  selectField: string | null | undefined;
  selectFieldOptions: {
    value: string;
    label: string;
  }[];
  suggestedMatcher: string | null | undefined;
  matcher: string | null;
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

function FromTransactionReconciliationMatchResult({
  selectField,
  selectFieldOptions,
  matcher,
  parser,
  showParser,
  transactionField,
  transactionFieldString,
  suggestedMatcher,
  callback,
}: FromTransactionReconciliationMatchResultProps) {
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
      {selectField === "From Transaction" ? (
        <div className="max-w-40">
          <SelectField
            className="justify-right flex"
            handleChange={(e) => {
              callback(
                e as string,
                matcher,
                parser,
                showParser,
                null,
                null,
                null,
              );
            }}
            id="select-id2"
            name="select-name2"
            selectValue={selectField}
            options={selectFieldOptions}
          />
        </div>
      ) : null}

      <div className="flex w-full flex-col">
        <div className="flex w-full justify-center">
          <Label className="flex self-center pb-4 pr-1">
            Transaction Field
          </Label>
          <div className="min-w-48">
            <SelectField
              className="justify-right flex"
              handleChange={(e) => {
                callback(
                  selectField,
                  e as string,
                  parser,
                  showParser,
                  null,
                  null,
                  null,
                );
              }}
              id="select-id2"
              name="select-name2"
              selectValue={matcher}
              options={transactionFieldOptions}
            />
          </div>
        </div>
        <div className="flex justify-center">
          <Label className="flex pb-2 text-xs text-gray-500">
            {transactionFieldString}
          </Label>
        </div>
      </div>

      <div className="flex w-full">
        {showParser ? (
          <div className="flex w-full flex-col">
            <div className="flex w-full">
              <Label className="justify-left flex self-center pr-1">
                Parser:
              </Label>
              <Label className="self-center px-1">/</Label>
              <Autosuggest
                className="justify-right w-full"
                onChange={(e) => {
                  callback(
                    selectField,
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
                    selectField,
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
                    selectField,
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
                  selectField,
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
export default FromTransactionReconciliationMatchResult;
