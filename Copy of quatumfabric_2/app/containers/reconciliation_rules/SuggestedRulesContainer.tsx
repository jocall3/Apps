import React, { useState, useEffect } from "react";
import moment from "moment";
import { useHistory, useLocation } from "react-router-dom";
import * as Sentry from "@sentry/browser";
import { capitalize } from "lodash";
import { ClipLoader } from "react-spinners";
import { cn } from "~/common/utilities/cn";
import { parse } from "~/common/utilities/queryString";
import {
  useCalculateReconciliationRuleImpactMutation,
  useReconciliationRuleSuggestionsQuery,
  useGenerateReconciliationRuleSuggestionsMutation,
} from "~/generated/dashboard/graphqlSchema";
import colors from "~/common/styles/colors";
import { Button, Heading, Icon, Tag } from "~/common/ui-components";

export interface SuggestedReconRule {
  name: string;
  description: string;
  strategy_type: string;
  conditions: {
    negate: boolean;
    operator: string;
    value: {
      field: string;
      field_label?: string;
      operator: string;
      value: ReconciliationRuleCondition[];
      value_label?: string;
    }[];
  };
  reconciliationRuleImpact:
    | {
        transactionTotalCount: number;
        totalUnreconciledTransactionCount: number;
      }
    | undefined;
}

interface SuggestedRulesResponse {
  data: SuggestedReconRule[];
  created_at: string;
}
export interface ReconciliationRuleCondition {
  field: string;
  field_label?: string;
  operator: string;
  value: string;
  value_label?: string;
  negate?: boolean;
}

function ApplicableTransactions({
  loading,
  applicableTransactionCount,
  totalUnreconciledTransactionCount,
}: {
  loading: boolean;
  applicableTransactionCount: number;
  totalUnreconciledTransactionCount: number;
}) {
  if (!loading && totalUnreconciledTransactionCount === 0) return null;

  if (loading) {
    return (
      <div className="text-gray-700">
        <ClipLoader color={colors.purple[700]} loading={loading} size={20} />
      </div>
    );
  }
  const percent = Math.round(
    (applicableTransactionCount / totalUnreconciledTransactionCount) * 100,
  );

  const numeratorFormatted = applicableTransactionCount.toLocaleString();
  const denominatorFormatted =
    totalUnreconciledTransactionCount.toLocaleString();

  return (
    <div className="text-xs font-medium text-alpha-black-700">
      {`Applies to ${percent}% (${numeratorFormatted} of ${denominatorFormatted}) of unreconciled transactions`}
    </div>
  );
}

export default function SuggestedRulesContainer({
  onContinue,
  continueButtonText,
}: {
  onContinue: (rule: SuggestedReconRule | undefined, index?: number) => void;
  continueButtonText: string;
}) {
  const history = useHistory();
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const currentRuleIndexParam = searchParams.get("currentRule");
  const currentRuleIndex = parseInt(currentRuleIndexParam || "0", 10);

  const selectedRuleIndexParam = searchParams.get("selectedRule");
  const selectedRuleIndex = selectedRuleIndexParam
    ? parseInt(selectedRuleIndexParam, 10)
    : undefined;

  const [rules, setRules] = useState<SuggestedReconRule[]>([]);
  const [lastGeneratedAt, setLastGeneratedAt] = useState<string>("");
  const selectedRule =
    selectedRuleIndex !== undefined ? rules[selectedRuleIndex] : undefined;

  const updateSearchParams = (param: string, value: string) => {
    const params = new URLSearchParams(location.search);
    params.set(param, value);
    const newSearchString = params.toString();
    history.push(`${location.pathname}?${newSearchString}`);
  };

  useEffect(() => {
    if (rules.length > 0 && selectedRuleIndex !== undefined) {
      onContinue(rules[selectedRuleIndex], selectedRuleIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRuleIndex, rules]);

  const { data: suggestions } = useReconciliationRuleSuggestionsQuery();

  const [
    calculateReconciliationRuleImpactMutation,
    { loading: calculateReconciliationRuleImpactLoading },
  ] = useCalculateReconciliationRuleImpactMutation();

  async function calculateImpact(filters: object, ruleIndex: number) {
    try {
      const response = await calculateReconciliationRuleImpactMutation({
        variables: {
          input: {
            filters: JSON.stringify(filters),
          },
        },
      });

      if (response.data?.calculateReconciliationRuleImpact) {
        // set the applicable transaction count on the selected rule
        const rule = rules[ruleIndex];
        const ruleImpact = response.data.calculateReconciliationRuleImpact;
        rule.reconciliationRuleImpact = {
          transactionTotalCount: ruleImpact.transactionTotalCount,
          totalUnreconciledTransactionCount:
            ruleImpact.totalUnreconciledTransactionCount,
        };

        const updatedRules = [...rules];
        updatedRules[ruleIndex || currentRuleIndex] = rule;
        setRules(updatedRules);
      }
    } catch (error) {
      Sentry.captureException(error);
    }
  }

  const [
    generateReconciliationRuleSuggestionsMutation,
    { loading: generateReconciliationRuleSuggestionsLoading },
  ] = useGenerateReconciliationRuleSuggestionsMutation();

  async function generateReconRuleSuggestions() {
    const { data } = await generateReconciliationRuleSuggestionsMutation({
      variables: {
        input: {},
      },
    });

    if (
      data &&
      data?.generateReconciliationRuleSuggestions &&
      data?.generateReconciliationRuleSuggestions?.suggestedRules
    ) {
      const response = JSON.parse(
        data.generateReconciliationRuleSuggestions.suggestedRules,
      ) as SuggestedRulesResponse;
      setLastGeneratedAt(moment(response?.created_at).format("LLLL") || "");
      setRules(response.data || []);
    }
  }

  // Note(@Paul): Using this for Transfer.
  // Remove after 2024-05-15
  const { debug } = parse(location.search);

  const replaceUnderscore = (str: string, caps = true) => {
    const formatted = str.replace(/_/g, " ").replace(".", " ");
    return caps ? capitalize(formatted) : formatted;
  };

  useEffect(() => {
    if (!rules || rules.length === 0) return;
    const currentRule = rules[currentRuleIndex];
    const conditions = currentRule?.conditions;
    if (!conditions || currentRule.reconciliationRuleImpact) return;
    void calculateImpact(conditions, currentRuleIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rules, currentRuleIndex]);

  useEffect(() => {
    if (suggestions && suggestions?.reconciliationRuleSuggestions) {
      const parsedRules = JSON.parse(
        suggestions?.reconciliationRuleSuggestions as unknown as string,
      ) as SuggestedRulesResponse;
      const suggestedRules = parsedRules?.data || [];
      setRules(suggestedRules);
      setLastGeneratedAt(moment(parsedRules?.created_at).format("LLLL") || "");
    }
  }, [suggestions]);

  const ruleLength = rules[currentRuleIndex]?.conditions.value[0].value.length;

  const gridTemplateRows = `grid-rows-${ruleLength}`;

  if (!rules || (rules.length === 0 && !debug)) {
    return null;
  }

  return (
    <div className="relative -mx-6 -mt-6">
      {/* Gradient background */}
      <div className="mb-4 h-full w-full bg-gradient-to-r from-ai-purple/25 via-ai-pink/25 to-ai-orange/25 pb-0.5">
        {/* Header row */}
        <div className="flex flex-row justify-between p-4">
          {/* Left side */}
          {selectedRule === undefined ? (
            <Heading
              className="flex flex-row items-baseline justify-start gap-1 font-medium text-purple-700"
              level="h2"
              size="m"
            >
              <Icon
                iconName="flare"
                color="currentColor"
                size="m"
                className="-mt-0.5 self-center text-purple-700"
              />
              {`Suggested Rules (${rules.length})`}
            </Heading>
          ) : (
            <div className="flex flex-row gap-1">
              <Icon
                iconName="flare"
                color="currentColor"
                size="m"
                className="-mt-0.5 self-center text-purple-700"
              />
              <ApplicableTransactions
                loading={Boolean(calculateReconciliationRuleImpactLoading)}
                applicableTransactionCount={
                  selectedRule?.reconciliationRuleImpact
                    ?.transactionTotalCount || 0
                }
                totalUnreconciledTransactionCount={
                  selectedRule?.reconciliationRuleImpact
                    ?.totalUnreconciledTransactionCount || 0
                }
              />
            </div>
          )}
          {/* right side */}
          <div className="flex items-center gap-x-4 text-xs text-purple-500">
            {selectedRule === undefined && rules.length > 0 && (
              <>
                <Button
                  buttonType="link"
                  className="group/previous !text-purple-500 hover:!text-purple-700 focus:!ring-0"
                  disabled={rules.length <= 1 || currentRuleIndex === 0}
                  onClick={() => {
                    updateSearchParams(
                      "currentRule",
                      (currentRuleIndex - 1).toString(),
                    );
                  }}
                >
                  <Icon
                    iconName="arrow_backward"
                    color="currentColor"
                    className="text-purple-500 group-hover/previous:text-purple-700"
                    size="s"
                  />
                  <div className="transition-all group-hover/previous:-translate-x-1">
                    Prev
                  </div>
                </Button>
                <div className="text-center">
                  {rules.length > 0 &&
                    `${currentRuleIndex + 1} of ${rules.length}`}
                </div>
                <Button
                  className="group/next !text-purple-500 hover:!text-purple-700 focus:!ring-0"
                  buttonType="link"
                  disabled={
                    rules.length <= 1 || currentRuleIndex === rules.length - 1
                  }
                  onClick={() => {
                    updateSearchParams(
                      "currentRule",
                      (currentRuleIndex + 1).toString(),
                    );
                  }}
                >
                  <div className="outline-none transition-all group-hover/next:translate-x-1">
                    Next
                  </div>
                  <Icon
                    iconName="arrow_forward"
                    color="currentColor"
                    className="text-purple-500 group-hover/next:text-purple-700"
                    size="s"
                  />
                </Button>
              </>
            )}
            {selectedRule && (
              <Button
                buttonType="link"
                className="font-medium !text-purple-600 hover:!text-purple-900"
                onClick={() => {
                  updateSearchParams("selectedRule", "");
                  onContinue(undefined);
                }}
              >
                Clear all fields
              </Button>
            )}
          </div>
        </div>
        {/* Suggested Rule goes here */}
        {selectedRule === undefined && rules.length > 0 && (
          <div className="mx-4 mb-4 flex flex-col rounded-lg bg-alpha-white-500 p-4">
            <div className="text-md group flex flex-col text-gray-700">
              <div className="flex flex-row justify-between">
                <div className="text-md font-semibold text-gray-700">
                  {rules[currentRuleIndex]?.name}
                </div>
                <div>
                  <Button
                    className="bg-purple-500"
                    buttonType="primary"
                    onClick={() => {
                      updateSearchParams(
                        "selectedRule",
                        currentRuleIndex.toString(),
                      );
                      onContinue(rules[currentRuleIndex], currentRuleIndex);
                    }}
                  >
                    {continueButtonText}
                  </Button>
                </div>
              </div>
              <ApplicableTransactions
                loading={Boolean(calculateReconciliationRuleImpactLoading)}
                applicableTransactionCount={
                  rules[currentRuleIndex]?.reconciliationRuleImpact
                    ?.transactionTotalCount || 0
                }
                totalUnreconciledTransactionCount={
                  rules[currentRuleIndex]?.reconciliationRuleImpact
                    ?.totalUnreconciledTransactionCount || 0
                }
              />
            </div>
            {/* conditions */}
            <div className="mt-4 flex flex-col gap-y-3">
              <div
                className={cn(
                  "grid gap-1 text-purple-700",
                  "grid-cols-[50px_fit-content(40%)_fit-content(40%)_fit-content(40%)]",
                  gridTemplateRows,
                )}
              >
                {rules[currentRuleIndex]?.conditions.value[0].value.map(
                  (condition, index) => (
                    <>
                      <span className="min-w-8 text-xs font-medium text-alpha-black-700">
                        {index === 0 ? "When" : "And"}
                      </span>
                      <Tag color="purple">
                        {replaceUnderscore(
                          condition.field_label ?? condition.field,
                          false,
                        )}
                      </Tag>
                      <Tag color="purple">
                        {replaceUnderscore(condition.operator)}
                      </Tag>
                      <Tag color="purple">
                        {replaceUnderscore(
                          condition.value_label ?? condition.value,
                          false,
                        )}
                      </Tag>
                    </>
                  ),
                )}
              </div>
            </div>
          </div>
        )}
        {Boolean(debug) && (
          <div className="mx-4 mb-2 flex flex-row items-center gap-2">
            <Button
              buttonType="secondary"
              onClick={() => {
                void generateReconRuleSuggestions();
              }}
            >
              {generateReconciliationRuleSuggestionsLoading
                ? "Generating..."
                : "Generate New Suggestions"}
            </Button>
            <div>Last generated at: {lastGeneratedAt || "Never"}</div>
          </div>
        )}
      </div>
    </div>
  );
}
