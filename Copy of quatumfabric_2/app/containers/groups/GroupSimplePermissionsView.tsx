import React from "react";
import PermissionsSection from "./GroupPermissionsSection";
import {
  ROLE_ORGANIZATION_MAPPING,
  ROLE_DEVELOPER_MAPPING,
  ROLE_COUNTERPARTY_MAPPING,
  ROLE_EXTERNAL_ACCOUNT_MAPPING,
  ROLE_LEDGER_MAPPING,
  ACCOUNT_PERMISSIONS_MAPPING,
  ROLE_COMPLIANCE_MAPPING,
  ROLE_PARTNER_SEARCH_MAPPING,
  ROLE_API_KEYS_MAPPING,
} from "../../constants/index";

const ROLE_MAPPING = {
  ...ROLE_ORGANIZATION_MAPPING,
  ...ROLE_DEVELOPER_MAPPING,
  ...ROLE_COUNTERPARTY_MAPPING,
  ...ROLE_EXTERNAL_ACCOUNT_MAPPING,
  ...ROLE_LEDGER_MAPPING,
  ...ACCOUNT_PERMISSIONS_MAPPING,
  ...ROLE_COMPLIANCE_MAPPING,
  ...ROLE_PARTNER_SEARCH_MAPPING,
  ...ROLE_API_KEYS_MAPPING,
};

const ORGANIZATION_ROLE_MAPPING = {
  organization: "Organization",
  developer: "Developer Settings",
  api_keys: "API Keys",
};

const PAYMENTS_ROLE_MAPPING = {
  accounts: "Accounts",
  external_accounts: "External Accounts",
  counterparties: "Counterparties",
};

const OTHER_PRODUCTS_ROLE_MAPPING = {
  ledgers: "Ledgers",
  compliance: "Compliance",
  partner_search: "Partner Search",
};

interface GroupSimplePermissionsViewProps {
  roles: string[] | undefined;
  loading: boolean;
}

function GroupSimplePermissionsView({
  roles = [],
  loading,
}: GroupSimplePermissionsViewProps) {
  const hasAccounts: boolean = roles?.some(
    (role) => role.startsWith("accounts") && role.split(":").length > 2,
  );

  return (
    <div className="max-w-md">
      <PermissionsSection
        loading={loading}
        mapping={ORGANIZATION_ROLE_MAPPING}
        permissionMapping={ROLE_MAPPING}
        section="Organization"
        roles={roles}
        hasAccounts={hasAccounts}
      />
      <PermissionsSection
        loading={loading}
        mapping={PAYMENTS_ROLE_MAPPING}
        permissionMapping={ROLE_MAPPING}
        section="Payments"
        roles={roles}
        hasAccounts={hasAccounts}
      />
      <PermissionsSection
        loading={loading}
        mapping={OTHER_PRODUCTS_ROLE_MAPPING}
        permissionMapping={ROLE_MAPPING}
        section="Other Products"
        roles={roles}
        hasAccounts={hasAccounts}
      />
    </div>
  );
}

export default GroupSimplePermissionsView;
