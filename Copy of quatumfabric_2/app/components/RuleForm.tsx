import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { startSubmit, stopSubmit } from "redux-form";
import { RULE_RESOURCE_TYPE_MAPPING } from "../constants";
import {
  useRulesFormQuery,
  useUpsertRuleMutation,
  RuleResourceTypeEnum,
} from "../../generated/dashboard/graphqlSchema";
import ReduxInputField from "../../common/deprecated_redux/ReduxInputField";
import { Button } from "../../common/ui-components";
import RuleApproverSection from "./rules/RuleApproverSection";
import RuleConditionSection from "./rules/RuleConditionSection";
import { normalizeRuleData } from "./rules/NormalizeRuleData";
import { useDispatchContext } from "../MessageProvider";
import { UIRuleData } from "../types/RuleConditionFieldValueInput";
import { RuleFormValues } from "../constants/rule_form";
import { PageHeader } from "../../common/ui-components/PageHeader/PageHeader";

const NEW_CONDITION_KEY = "newCondition";

function RuleForm({
  id,
  initialValues,
  isEditForm,
}: {
  id: string | null;
  initialValues: RuleFormValues;
  isEditForm: boolean;
}) {
  const [rule, setRule] = useState<RuleFormValues>(initialValues);
  const productPath =
    rule.resourceType === RuleResourceTypeEnum.ComplianceCase
      ? "compliance"
      : "payments";
  const rulesPath = `/settings/${productPath}/rules?resourceType=${rule.resourceType}`;
  const dispatch = useDispatch();

  const { data: queryData, loading } = useRulesFormQuery();
  const { dispatchError, dispatchSuccess } = useDispatchContext();

  const [upsertRule] = useUpsertRuleMutation();

  function cancelRuleEdit() {
    window.location.href = rulesPath;
  }

  function renderEditRule() {
    const handleUpsertRule = () => {
      dispatch(startSubmit("rule"));

      // Remove empty condition if left
      const ruleData = rule.data;
      delete ruleData[NEW_CONDITION_KEY];

      upsertRule({
        variables: {
          input: {
            id: rule.id,
            data: JSON.stringify(normalizeRuleData(ruleData as UIRuleData)),
            key: rule.key,
            resourceType: rule.resourceType,
            groups: rule.groups,
            name: rule.name,
            requiredReviewers: [],
          },
        },
      })
        .then((upsertRuleData) => {
          const errors = upsertRuleData.data?.upsertRule?.errors;
          const rulePath = upsertRuleData.data?.upsertRule?.rule?.path;

          if (errors?.length) {
            dispatchError(errors.toString());
          } else if (rulePath) {
            window.location.href = rulePath;
            dispatchSuccess("Success!");
          } else {
            dispatchError("An error occurred");
          }
        })
        .catch(() => {
          dispatchError("An error occurred");
        })
        .finally(() => dispatch(stopSubmit("rule")));
    };

    const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newRule = {
        ...rule,
        name: e.target.value,
      };

      setRule(newRule);
    };

    return (
      <div key={id} className="form-create form-create-wide form-create-rules">
        <div className="form-section w-1/3">
          <ReduxInputField
            input={{
              onChange: onNameChange,
              value: rule.name || "",
              name: "name",
            }}
            label="Name"
            type="text"
            dataField="name"
            placeholder="Rule Name"
          />
        </div>
        <div className="form-section">
          <RuleConditionSection
            id={id}
            rule={rule}
            queryData={queryData}
            resourceType={initialValues.resourceType}
            loading={loading}
            setRule={setRule}
          />
        </div>
        <RuleApproverSection
          id={id}
          rule={rule}
          queryData={queryData}
          loading={loading}
          setRule={setRule}
        />
        <div className="flex flex-row space-x-4">
          <Button buttonType="primary" onClick={() => handleUpsertRule()}>
            {isEditForm ? "Update" : "Create Rule"}
          </Button>
          <Button onClick={() => cancelRuleEdit()}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <PageHeader
      crumbs={[
        {
          ...RULE_RESOURCE_TYPE_MAPPING[rule.resourceType].headerCrumbs,
        },
      ]}
      title={`${isEditForm ? "Update" : "New"} ${
        RULE_RESOURCE_TYPE_MAPPING[rule.resourceType].name
      } Rule`}
    >
      {renderEditRule()}
    </PageHeader>
  );
}

export default RuleForm;
