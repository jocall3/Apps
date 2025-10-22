import React, { useRef } from "react";
import { get } from "lodash";
import { useHistory } from "react-router";
import { Field, Form, Formik, FormikProps } from "formik";
import { useDispatchContext } from "../../MessageProvider";
import {
  Button,
  IndexTableSkeletonLoader,
  PageHeader,
  SelectField,
} from "../../../common/ui-components";
import {
  useConfigureGroupsQuery,
  useAddGroupRolesMutation,
} from "../../../generated/dashboard/graphqlSchema";
import { UserManagementStepsEnum } from "./utilities";
import { useHandleLinkClick } from "../../../common/utilities/handleLinkClick";
import { GroupsFormValues } from "./forms/types";

function MappingRow({
  label,
  groupId,
  rolesData,
  index,
}: {
  label: string;
  groupId: string;
  rolesData: Array<{ id: string; name: string }>;
  index: number;
}) {
  const formattedData = rolesData.map((role) => ({
    label: role.name,
    value: role.id,
  }));
  return (
    <Form>
      <div className="grid grid-cols-2">
        <div className="flex w-full flex-row gap-4">
          <div className="flex-1 justify-center rounded border border-gray-200 bg-gray-25">
            <div className="pl-2 pt-1">{label}</div>
          </div>
          <div className="flex-1">
            <Field>
              {(fieldArgs: { form: FormikProps<Record<string, string>> }) => (
                <SelectField
                  selectValue={
                    get(fieldArgs.form.values, [
                      "input",
                      index,
                      "roleId",
                    ]) as string
                  }
                  name={`input.${index}.roleId`}
                  handleChange={(
                    _,
                    option: { value: string; label: string },
                  ) => {
                    void fieldArgs.form.setFieldValue(`input.${index}`, {
                      groupId,
                      roleId: option?.value || undefined,
                    });
                  }}
                  options={formattedData}
                  placeholder="Select Role"
                  isClearable
                />
              )}
            </Field>
          </div>
        </div>
      </div>
    </Form>
  );
}

function ConfigureGroups({
  setStep,
}: {
  setStep: (step: UserManagementStepsEnum) => void;
}) {
  const { dispatchError } = useDispatchContext();
  const history = useHistory();
  const handleLinkClick = useHandleLinkClick();
  const formikRef = useRef<FormikProps<GroupsFormValues>>();

  const { data, loading } = useConfigureGroupsQuery({
    variables: {
      excludeGroupsWithRoles: true,
    },
    notifyOnNetworkStatusChange: true,
  });
  const [addGroupRoles] = useAddGroupRolesMutation({
    refetchQueries: ["ConfigureGroups"],
  });

  const submitGroupRoles = (values: GroupsFormValues) => {
    addGroupRoles({
      variables: {
        input: { input: values.input },
      },
    })
      .then(({ data: mutationResult }) => {
        if (mutationResult?.addGroupRoles?.errors.length) {
          dispatchError(mutationResult?.addGroupRoles?.errors.toString());
        } else {
          history.push("/settings/user_management/groups");
        }
      })
      .catch(() => {
        dispatchError("An error occurred");
      });
  };

  if (loading || !data) {
    return (
      <div className="mt-4">
        <IndexTableSkeletonLoader
          headers={Object.keys(["Group", "Role"])}
          numRows={5}
        />
      </div>
    );
  }

  return (
    <PageHeader
      title="Configure Groups"
      subtitle="Groups are collections of Users tied to a Role."
      hideBreadCrumbs
      action={
        <div className="grid grid-flow-col gap-4">
          <Button
            buttonType="link"
            onClick={(e) =>
              handleLinkClick("/settings/user_management/groups", e)
            }
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setStep(UserManagementStepsEnum.ConfigureRoles);
            }}
          >
            Back
          </Button>
          <Button
            buttonType="primary"
            onClick={() => formikRef.current?.handleSubmit()}
          >
            Submit
          </Button>
        </div>
      }
    >
      <Formik
        initialValues={{ input: [] }}
        onSubmit={(values) => submitGroupRoles(values)}
        innerRef={formikRef as React.RefObject<FormikProps<GroupsFormValues>>}
      >
        <div className="pt-4">
          <div className="grid grid-cols-2">
            <div className="flex w-full flex-row gap-4">
              <div className="flex-1 font-medium">Group </div>
              <div className="flex-1 font-medium">Role</div>
            </div>
          </div>
          <div className="grid gap-y-3 pt-2">
            {data.groupsUnpaginated.map((group, index) => (
              <MappingRow
                key={group.id}
                label={group.name}
                groupId={group.id}
                rolesData={data.rolesUnpaginated}
                index={index}
              />
            ))}
          </div>
        </div>
      </Formik>
    </PageHeader>
  );
}

export default ConfigureGroups;
