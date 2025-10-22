import { FieldArray, useFormikContext } from "formik";
import React from "react";
import { get } from "lodash";
import ApproverField, { RequiredReviewer } from "./ApproverField";
import { useApproverFieldListQuery } from "../../../generated/dashboard/graphqlSchema";
import { OptionType } from "../../../common/formik/FormikSelectField";
import Button from "../../../common/ui-components/Button/Button";
import { FormValues } from "../../components/logical_form/LogicalTypes";
import Icon from "../../../common/ui-components/Icon/Icon";

export interface ApprovalRuleFormType {
  name: string;
  approvers: RequiredReviewer[];
}

export default function ApproverFieldList(): JSX.Element | null {
  const { values } = useFormikContext<FormValues<ApprovalRuleFormType>>();

  const curApprovers = get(values, "approvers");

  const { loading, data, error } = useApproverFieldListQuery();

  if (loading || error || !data) {
    return null;
  }

  const groupOptions: OptionType[] = data.groupsUnpaginated.map((group) => ({
    label: group.name,
    value: group.id,
  }));

  return (
    <div className="max-w-xl">
      <FieldArray
        name="approvers"
        render={(arrayHelpers) => (
          <div>
            {curApprovers.map(
              (curApprover: RequiredReviewer, index: number) => (
                <ApproverField
                  approver={curApprover}
                  index={index}
                  groupOptions={groupOptions}
                  deleteApprover={(): void => {
                    arrayHelpers.remove(index);
                  }}
                />
              ),
            )}
            <Button
              buttonType="secondary"
              className="mb-6 w-full"
              onClick={(): void =>
                arrayHelpers.push({
                  number_of_reviewers: "1",
                  conditional_group_ids: [null],
                })
              }
            >
              <Icon iconName="add" color="currentColor" />
              Add Approver
            </Button>
          </div>
        )}
      />
    </div>
  );
}
