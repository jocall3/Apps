import React from "react";
import { Chip, Stack } from "~/common/ui-components";
import { RuleCondition } from "../../generated/dashboard/graphqlSchema";

function RuleConditionsList({
  allRequiredConditions,
  operator,
}: {
  allRequiredConditions: RuleCondition[][];
  operator: string;
}) {
  return (
    <Stack className="gap-4">
      {allRequiredConditions?.map(
        (currentRequiredConditions, requiredConditionsIndex, array) => {
          const lastElement = array.length - 1 === requiredConditionsIndex;

          return (
            <>
              {currentRequiredConditions.map((condition, index) => {
                const firstElement = index === 0;
                return (
                  <div className="flex gap-4">
                    {firstElement ? "When" : "And"}
                    <div className="flex gap-px">
                      <Chip contentClassName="rounded-l-sm">
                        {condition.prettyKey}
                      </Chip>
                      <Chip
                        condition={condition.operator}
                        negate={condition.negate}
                        contentClassName="rounded-none"
                      />
                      <div>
                        {condition.prettyValue.map((value) => (
                          <Chip contentClassName="rounded-r-sm">
                            {value.prettyContent}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
              {!lastElement && (
                <div className="flex items-center">
                  <div className="w-fit gap-1 rounded bg-gray-50 px-2 py-1 capitalize">
                    {operator}
                  </div>
                  <div className="h-px w-full bg-gray-100" />
                </div>
              )}
            </>
          );
        },
      )}
    </Stack>
  );
}

export default RuleConditionsList;
