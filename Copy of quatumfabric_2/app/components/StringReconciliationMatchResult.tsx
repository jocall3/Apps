import React from "react";
import { Label, SelectField, Autosuggest } from "../../common/ui-components";

interface StringReconciliationMatchResultProps {
  selectField: string | null | undefined;
  selectFieldOptions: {
    value: string;
    label: string;
  }[];
  suggestedMatcher: string | null | undefined;
  matcher: string | null;
  callback: (
    matchResultType: string | null | undefined,
    matcher: string | null,
    parser: string | null | undefined,
    showParser: boolean | null | undefined,
    transactionField: string | null | undefined,
    startDate: string | null,
    endDate: string | null,
  ) => void;
}

function StringReconciliationMatchResult({
  selectField,
  selectFieldOptions,
  matcher,
  suggestedMatcher,
  callback,
}: StringReconciliationMatchResultProps) {
  const matcherValue =
    selectField === "Matches" &&
    matcher &&
    matcher.startsWith("/") &&
    matcher.endsWith("/")
      ? matcher.slice(1, -1)
      : matcher || "";

  return (
    <div className="flex w-full">
      <div className="min-w-36">
        <SelectField
          className="justify-left flex"
          handleChange={(e) => {
            if (selectField === "Any" || e === "Is Null") {
              callback(e as string, null, null, null, null, null, null);
            } else if (
              e === "Matches" &&
              (!matcherValue.startsWith("/") || !matcherValue.endsWith("/"))
            ) {
              callback(
                e as string,
                `/${matcherValue}/`,
                null,
                null,
                null,
                null,
                null,
              );
            } else if (
              e === "Equals" &&
              matcherValue.startsWith("/") &&
              matcherValue.endsWith("/")
            ) {
              callback(
                e as string,
                matcherValue.slice(1, -1),
                null,
                null,
                null,
                null,
                null,
              );
            } else if (e === "Any") {
              callback(e as string, "any", null, null, null, null, null);
            } else {
              callback(e as string, matcherValue, null, null, null, null, null);
            }
          }}
          id="select-id"
          name="select-name"
          selectValue={selectField}
          options={selectFieldOptions}
        />
      </div>

      {selectField !== "Any" && selectField !== "Is Null" ? (
        <div className="flex w-full flex-col">
          <div className="flex w-full">
            {selectField === "Matches" ? (
              <Label className="mb-4 self-center px-1">/</Label>
            ) : null}

            <Autosuggest
              className="justify-right w-full"
              onChange={(e) => {
                if (selectField === "Matches") {
                  callback(
                    selectField,
                    `/${e.target.value}/`,
                    null,
                    null,
                    null,
                    null,
                    null,
                  );
                } else {
                  callback(
                    selectField,
                    e.target.value,
                    null,
                    null,
                    null,
                    null,
                    null,
                  );
                }
              }}
              onSuggestionSelect={(e, suggestion) => {
                if (selectField === "Matches" || selectField === "Equals") {
                  if (
                    suggestion.suggestionValue.startsWith("/") &&
                    suggestion.suggestionValue.endsWith("/")
                  ) {
                    callback(
                      "Matches",
                      suggestion.suggestionValue,
                      null,
                      null,
                      null,
                      null,
                      null,
                    );
                  } else {
                    callback(
                      "Equals",
                      suggestion.suggestionValue,
                      null,
                      null,
                      null,
                      null,
                      null,
                    );
                  }
                } else {
                  callback(
                    selectField,
                    suggestion.suggestionValue,
                    null,
                    null,
                    null,
                    null,
                    null,
                  );
                }
              }}
              value={matcherValue}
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
                        value: matcherValue,
                      },
                    ]
              }
              placeholder="Enter a value"
            />

            {selectField === "Matches" ? (
              <Label className="mb-4 self-center px-1">/</Label>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default StringReconciliationMatchResult;
