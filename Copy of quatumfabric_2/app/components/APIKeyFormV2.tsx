import { Field, Form, Formik, FormikProps } from "formik";
import React, { useRef } from "react";
import * as Yup from "yup";
import {
  FormikInputField,
  FormikErrorMessage,
  FormikSelectField,
} from "../../common/formik";
import { IPAllowlistForm } from "./IPAllowlistForm";
import { Button, Drawer, Label, Pill } from "../../common/ui-components";
import { PermissionFormValue } from "../containers/user_management/forms/types";
import PermissionsComponent from "../containers/user_management/forms/Permissions";
import { Permission } from "../../generated/dashboard/graphqlSchema";
import PermissionsTable from "../containers/user_management/PermissionsTable";
import { cn } from "~/common/utilities/cn";
import { getDrawerContent } from "~/common/utilities/getDrawerContent";
import { AUTHORIZATION_RESOURCE_FIELDS_FOR_API } from "../../generated/dashboard/constants/authorization_mapping";

export interface APIKeyFormValues {
  name: string;
  ipAllowlist: string[];
  permissions: PermissionFormValue[];
  roles: string[];
  roleId: string;
}

interface APIKeyFormProps {
  initialValues: APIKeyFormValues;
  submitMutation: ({ name, roles, ipAllowlist, permissions }) => void;
  displayPermissions?: Permission[];
  id?: string;
  roles: { id: string; name: string }[] | undefined;
  roleV2?: { id: string; name: string; mtManaged: boolean };
}

function APIKeyForm({
  initialValues,
  submitMutation,
  displayPermissions,
  id,
  roles,
  roleV2,
}: APIKeyFormProps) {
  const formikRef = useRef<
    FormikProps<{
      permissions: PermissionFormValue[];
      name?: string;
      ipAllowlist?: string[];
      roles?: string[];
      roleId?: string;
    }>
  >(null);

  const updating = !!id;

  const validate = () =>
    Yup.object({
      name: Yup.string().required("Required"),
      description: Yup.string(),
    });

  const roleOptions = (roles || []).map((role) => ({
    label: role.name,
    value: role.id,
  }));

  return (
    <div className="form-create form-create-wide">
      <Formik
        initialValues={initialValues}
        onSubmit={(values) => submitMutation(values)}
        innerRef={formikRef as React.RefObject<FormikProps<APIKeyFormValues>>}
        validationSchema={validate}
      >
        {({ values, setFieldValue }: FormikProps<APIKeyFormValues>) => (
          <Form>
            <div className="w-full">
              <Label id="name">Name</Label>
              <Field id="name" name="name" component={FormikInputField} />
              <FormikErrorMessage name="name" />
            </div>
            <div className="form-section mt-4">
              <IPAllowlistForm
                ipAllowlist={values.ipAllowlist}
                setIpAllowlist={(data) => {
                  void setFieldValue("ipAllowlist", data);
                }}
                enabled
              />
            </div>
            {updating ? (
              <div>
                <div>
                  You cannot edit the permissions assigned to a key once it has
                  been created.
                  {updating && (
                    <div>
                      If you need different permissions, create a new API key.
                    </div>
                  )}
                </div>
                <h1 className="mb-4 mt-8">Role</h1>
                {roleV2?.mtManaged ? (
                  <Drawer
                    trigger={
                      <div className="mr-1">
                        <Pill className="associated-entity z-10" showTooltip>
                          {roleV2.name}
                        </Pill>
                      </div>
                    }
                    path={`/settings/user_management/roles/${roleV2.id}`}
                  >
                    {getDrawerContent("Role", roleV2.id)}
                  </Drawer>
                ) : (
                  <div className="text-xs text-gray-300">N/A</div>
                )}
                <h1 className="mb-4 mt-8">Permissions</h1>
                <PermissionsTable permissions={displayPermissions || []} />
              </div>
            ) : (
              <>
                <div className="my-5">
                  <Label className="">Role</Label>
                  <Field
                    formikRef={formikRef}
                    id="roleId"
                    options={roleOptions}
                    name="roleId"
                    type="select"
                    placeholder="Select Role"
                    isClearable
                    component={FormikSelectField}
                    onChange={(value: { value: string; label: string }) => {
                      void setFieldValue("permissions", []);
                      if (value) {
                        void setFieldValue("roleId", value.value);
                      } else {
                        void setFieldValue("roleId", null);
                      }
                    }}
                    className={cn(
                      "h-8 w-full rounded-sm border border-border-default px-2 py-1 text-sm placeholder-gray-500 outline-none hover:border-gray-300 focus:border-blue-500 disabled:bg-gray-100",
                    )}
                  />
                </div>
                <PermissionsComponent
                  formikRef={formikRef}
                  values={values}
                  disabled={!!values.roleId}
                  authorizationResourceAttributes={
                    AUTHORIZATION_RESOURCE_FIELDS_FOR_API
                  }
                />
              </>
            )}
            <div className="flex flex-row space-x-4 pt-8">
              <Button isSubmit buttonType="primary">
                {updating ? "Update" : "Create"}
              </Button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}

export default APIKeyForm;
