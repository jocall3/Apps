import { Field, ErrorMessage, FieldArray, useFormikContext } from "formik";
import React from "react";
import FormikSelectField, {
  OptionType,
} from "../../../common/formik/FormikSelectField";
import { Alert } from "../../../common/ui-components";
import Button from "../../../common/ui-components/Button/Button";
import Icon from "../../../common/ui-components/Icon/Icon";

const NUM_APPROVERS_OPTIONS: OptionType[] = [
  {
    label: "1",
    value: "1",
  },
  {
    label: "2",
    value: "2",
  },
  {
    label: "3",
    value: "3",
  },
  {
    label: "4",
    value: "4",
  },
];

const CLASSES = {
  SELECT: "pl-2 mb-6",
  FROM_OR: "font-medium text-right mt-1",
};

export interface ApproverFieldProps {
  approver: RequiredReviewer;
  index: number;
  groupOptions: OptionType[];
  deleteApprover?: () => void;
}

export interface RequiredReviewer {
  id?: string | null | undefined;
  number_of_reviewers: string;
  conditional_group_ids: (string | null)[];
}

export default function ApproverField({
  approver,
  index,
  groupOptions,
  deleteApprover,
}: ApproverFieldProps): JSX.Element {
  const { setFieldValue } = useFormikContext();

  const selectNum = (
    <div className={CLASSES.SELECT}>
      <Field
        id={`approvers[${index}].number_of_reviewers`}
        name={`approvers[${index}].number_of_reviewers`}
        component={FormikSelectField}
        options={NUM_APPROVERS_OPTIONS}
        onChange={(option: OptionType): void => {
          void setFieldValue(
            `approvers[${index}].number_of_reviewers`,
            option.value,
          );
        }}
      />
    </div>
  );

  const getFilteredGroupOptions = (currentGroupIndex: number) => {
    const currentSelectedValue =
      approver.conditional_group_ids[currentGroupIndex];

    return groupOptions.filter(
      (option) =>
        option.value === currentSelectedValue ||
        !approver.conditional_group_ids.includes(option.value),
    );
  };

  const groups = (
    <FieldArray
      name={`approvers[${index}].conditional_group_ids`}
      render={(arrayHelpers) => (
        <>
          {approver.conditional_group_ids.map(
            (_group: string | null, groupIndex: number) => {
              const validateGroup = (value: string): string | undefined => {
                if (!value) {
                  return "Group must be selected";
                }

                return undefined;
              };

              const groupSelect = (
                <div className={CLASSES.SELECT}>
                  <Field
                    id={`approvers[${index}].conditional_group_ids[${groupIndex}]`}
                    name={`approvers[${index}].conditional_group_ids[${groupIndex}]`}
                    component={FormikSelectField}
                    options={getFilteredGroupOptions(groupIndex)}
                    onChange={(option: OptionType): void => {
                      void setFieldValue(
                        `approvers[${index}].conditional_group_ids[${groupIndex}]`,
                        option.value,
                      );
                    }}
                    validate={validateGroup}
                  />
                  <ErrorMessage
                    name={`approvers[${index}].conditional_group_ids[${groupIndex}]`}
                    component="div"
                    className="error-message"
                  />
                </div>
              );

              const fromOr = groupIndex === 0 ? "From" : "Or";

              return (
                <div className="flex">
                  <div className="w-14">
                    <p className={CLASSES.FROM_OR}>{fromOr}</p>
                  </div>
                  <div className="w-6/12">{groupSelect}</div>
                  <div className="ml-auto w-1/12">
                    <Button
                      id="remove-rule-approver-btn"
                      className="ml-auto mr-2"
                      buttonType="link"
                      onClick={() => {
                        arrayHelpers.remove(groupIndex);
                        if (
                          approver.conditional_group_ids.length === 1 &&
                          deleteApprover
                        ) {
                          deleteApprover();
                        }
                      }}
                    >
                      <Icon
                        iconName="clear"
                        size="m"
                        color="currentColor"
                        className="text-gray-500"
                      />
                    </Button>
                  </div>
                </div>
              );
            },
          )}
          {approver.conditional_group_ids.length < groupOptions.length && (
            <Button
              buttonType="link"
              className="w-full pb-4 font-medium"
              onClick={(): void => arrayHelpers.push(null)}
            >
              <Icon iconName="add" color="currentColor" />
              Add OR Approval
            </Button>
          )}
        </>
      )}
    />
  );

  return (
    <div className="max-w-xl">
      {index !== 0 && (
        <div className="mb-4 mt-8">
          <div className="-mb-4 border-b border-gray-100" />
          <Alert className="w-fit">And</Alert>
        </div>
      )}
      <div className="mb-6 bg-gray-50 px-3 pt-6">
        <div className="flex">
          <div className="w-14">
            <p className={CLASSES.FROM_OR}>Require</p>
          </div>
          <div className="w-20">{selectNum}</div>
          <div className="w-1/6">
            <p className="mt-1 pl-2 font-medium">Approval(s)</p>
          </div>
        </div>
        {groups}
      </div>
    </div>
  );
}
