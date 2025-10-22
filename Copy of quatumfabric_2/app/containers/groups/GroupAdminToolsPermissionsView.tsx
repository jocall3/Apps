import React from "react";
import PermissionsSection from "./GroupPermissionsSection";
import {
  ROLE_CUSTOMER_ADMIN_TOOLS_MAPPING,
  ROLE_PARTNER_ADMIN_TOOLS_MAPPING,
  ROLE_ENGINEERING_DEBUG_TOOLS_MAPPING,
} from "../../constants/index";

const ADMIN_ROLE_MAPPING = {
  ...ROLE_CUSTOMER_ADMIN_TOOLS_MAPPING,
  ...ROLE_PARTNER_ADMIN_TOOLS_MAPPING,
  ...ROLE_ENGINEERING_DEBUG_TOOLS_MAPPING,
};

const ADMIN_TOOLS_DATA_MAPPING = {
  customer_admin_tools: "Customer Admin Tools",
  partner_admin_tools: "Partner Admin Tools",
  engineering_debug_tools: "Engineering Debug Tools",
};

interface GroupAdminToolsPermissionsViewProps {
  roles: string[] | undefined;
  loading: boolean;
}

export default function GroupAdminToolsPermissionsView({
  roles = [],
  loading,
}: GroupAdminToolsPermissionsViewProps) {
  return (
    <div className="max-w-md">
      <PermissionsSection
        loading={loading}
        mapping={ADMIN_TOOLS_DATA_MAPPING}
        permissionMapping={ADMIN_ROLE_MAPPING}
        section=""
        roles={roles}
        hasAccounts={false}
      />
    </div>
  );
}
