import React, { useState } from "react";
import { Field, Form, Formik } from "formik";
import {
  MatchResultInput,
  Strategy,
} from "../../generated/dashboard/graphqlSchema";
import {
  Button,
  ExpandableCard,
  Icon,
  Label,
  MTContainer,
} from "../../common/ui-components";
import ReconciliationMatchResult from "./ReconciliationMatchResult";
import { FormikTextareaField } from "../../common/formik";

interface ReconciliationStrategyProps {
  strategy: Strategy;
  callback: (matchResults: MatchResultInput[]) => void;
  overrideMatchers: MatchResultInput[];
}

function ReconciliationStrategy({
  strategy,
  callback,
  overrideMatchers,
}: ReconciliationStrategyProps) {
  const strategyConfigLines = strategy.strategyConfig.split("\n");
  const strategyConfigRows =
    strategyConfigLines.length +
    strategyConfigLines.filter((l) => l.length > 80).length;
  const matchResults = (strategy.transactionMatchResults || []).concat(
    strategy.transactableMatchResults || [],
  );
  const [matchResultState, setMatchResultState] =
    useState<MatchResultInput[]>(overrideMatchers);

  const matchResultCallback = (
    id: string,
    strategy_name: string,
    field: string,
    matcher_type: string,
    matcher: string,
  ) => {
    setMatchResultState((prevState) => [
      ...prevState.filter((obj) => obj.id !== id),
      {
        id,
        strategyName: strategy_name,
        field,
        matcherType: matcher_type,
        matcher,
      } as MatchResultInput,
    ]);
  };

  const matchResultValues = matchResults
    .map((mr) => [strategy.name + mr.matcherType + mr.field, mr.matcher])
    .reduce((a, v) => ({ ...a, [v[0]]: v[1] }), {});

  const initialValues = {
    ...matchResultValues,
    strategyConfig: strategy.strategyConfig || "",
  };

  return (
    <MTContainer>
      <div className="pt-4">
        <ExpandableCard
          expandable
          minHeightWhenExpandable={180}
          heading={strategy.name}
          expanded={matchResults.filter((mr) => mr.override).length > 0}
        >
          <div className="border-mt-gray-200 border-t p-2" />

          <Formik
            initialValues={initialValues}
            enableReinitialize
            onSubmit={(_, actions) => {
              callback(matchResultState);
              actions.resetForm();
              actions.setSubmitting(false);
            }}
          >
            {({ isSubmitting }) => (
              <Form>
                <div>
                  <div className="pr-2">
                    {matchResults.every((mr) => mr.match) ? (
                      <Icon
                        className="float-right text-green-500"
                        iconName="checkmark_circle"
                        color="currentColor"
                        size="xl"
                      />
                    ) : (
                      <Icon
                        className="float-right text-red-500"
                        iconName="remove_circle"
                        color="currentColor"
                        size="xl"
                      />
                    )}
                    <Label className="pb-2 pl-4 text-base">
                      {`${matchResults.filter((mr) => mr.match).length}/${
                        matchResults.length
                      } Properties Matched`}
                    </Label>
                  </div>
                </div>

                {strategy.transactionMatchResults &&
                  strategy.transactionMatchResults.filter(
                    (mr) => !mr.match || mr.override,
                  ).length > 0 && (
                    <Label className="pb-2 pl-4 text-base">
                      Transaction Matchers
                    </Label>
                  )}
                {strategy.transactionMatchResults &&
                  strategy.transactionMatchResults
                    .filter((mr) => !mr.match || mr.override)
                    .map((matchResult) => (
                      <ReconciliationMatchResult
                        key={matchResult.field + matchResult.matcherType}
                        matchResult={matchResult}
                        strategyName={strategy.name}
                        matcherType="transactions"
                        callback={matchResultCallback}
                      />
                    ))}
                {strategy.transactableMatchResults &&
                  strategy.transactableMatchResults.filter(
                    (mr) => !mr.match || mr.override,
                  ).length > 0 && (
                    <Label className="pb-2 pl-4 text-base">
                      Transactable Matchers
                    </Label>
                  )}
                {strategy.transactableMatchResults &&
                  strategy.transactableMatchResults
                    .filter((mr) => !mr.match || mr.override)
                    .map((matchResult) => (
                      <ReconciliationMatchResult
                        key={matchResult.field + matchResult.matcherType}
                        matchResult={matchResult}
                        strategyName={strategy.name}
                        matcherType="transactables"
                        callback={matchResultCallback}
                      />
                    ))}
                <div className="pl-2">
                  <Button buttonType="primary" isSubmit disabled={isSubmitting}>
                    Evaluate Matchers
                  </Button>
                </div>

                <div className="p-2">
                  <Label className="py-2 pl-4 text-base">Strategy Config</Label>
                  <Field
                    className="p-2"
                    name="strategyConfig"
                    id="strategyConfig"
                    component={FormikTextareaField}
                    rows={strategyConfigRows}
                  />
                </div>
              </Form>
            )}
          </Formik>
        </ExpandableCard>
      </div>
    </MTContainer>
  );
}

export default ReconciliationStrategy;
