import React from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";

const OPERATIONS_ROOT = "/operations";
const CONNECTIONS_PATH = `${OPERATIONS_ROOT}/connections`;
const CONNECTIONS_BULK_IMPORTS_PATH = `${OPERATIONS_ROOT}/connection_bulk_imports`;
const CONNECTIONS_ENDPOINTS_PATH = `${OPERATIONS_ROOT}/connection_endpoints`;
const CUSTOM_PROCESSING_WINDOWS = `${OPERATIONS_ROOT}/custom_processing_windows`;
const INTERNAL_ACCOUNTS_PATH = `${OPERATIONS_ROOT}/internal_accounts`;
const ACH_SETTINGS_PATH = `${OPERATIONS_ROOT}/ach_settings`;

function OperationsHome() {
  return (
    <PageHeader title="Operations">
      <Link to={CONNECTIONS_PATH}>Connections</Link>
      <Link to={CONNECTIONS_BULK_IMPORTS_PATH}>Connections Bulk Imports</Link>
      <Link to={CONNECTIONS_ENDPOINTS_PATH}>Connection Endpoints</Link>
      <Link to={CUSTOM_PROCESSING_WINDOWS}>Custom Processing Windows</Link>
      <Link to={INTERNAL_ACCOUNTS_PATH}>Internal Accounts</Link>
      <Link to={ACH_SETTINGS_PATH}>ACH Settings</Link>
    </PageHeader>
  );
}

export default OperationsHome;
