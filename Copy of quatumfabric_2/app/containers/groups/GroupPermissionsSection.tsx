import React from "react";
import {
  Heading,
  KeyValueTable,
  KeyValueTableSkeletonLoader,
} from "../../../common/ui-components";
import { renderPermission } from "./renderPermission";

const DEFAULT_PERMISSION = "none";

const formatPermission = (
  roles: string[],
  name: string,
  hasAccounts: boolean,
) => {
  let formattedPermission =
    roles.find((e) => e.startsWith(name)) || `${name}:${DEFAULT_PERMISSION}`;
  if (hasAccounts && name === "accounts") {
    formattedPermission = hasAccounts ? "accounts:partial" : "accounts:none";
  }
  return formattedPermission;
};

const getRoles = (
  mapping: Record<string, string>,
  permissionMapping: Record<string, string>,
  roles: string[],
  hasAccounts: boolean,
) =>
  Object.keys(mapping).reduce((acc, name) => {
    const formattedPermission = formatPermission(roles, name, hasAccounts);
    return {
      ...acc,
      [name]: renderPermission(permissionMapping[formattedPermission]),
    };
  }, {});

function PermissionsSection({
  loading,
  mapping,
  section,
  roles,
  hasAccounts,
  permissionMapping,
}: {
  loading: boolean;
  mapping: Record<string, string>;
  section: string;
  roles: string[];
  hasAccounts: boolean;
  permissionMapping: Record<string, string>;
}) {
  const permissions = getRoles(mapping, permissionMapping, roles, hasAccounts);

  if (loading) {
    return <KeyValueTableSkeletonLoader dataMapping={mapping} />;
  }
  return (
    <div className="mb-8">
      {section && (
        <Heading level="h2" size="m" className="mb-4 font-medium">
          {section}
        </Heading>
      )}
      <KeyValueTable data={permissions} dataMapping={mapping} />
    </div>
  );
}

export default PermissionsSection;
