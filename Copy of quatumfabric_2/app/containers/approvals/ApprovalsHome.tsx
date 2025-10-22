import React, { useState } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { useCurrentOrganizationQuery } from "~/generated/dashboard/graphqlSchema";
import { PageHeader } from "~/common/ui-components";
import ApprovalsExternalAccountListView from "./ApprovalsExternalAccountListView";
import ApprovalsPaymentOrderListView from "./ApprovalsPaymentOrderListView";
import AdminApprovalsListView from "./AdminApprovalsListView";

const PAYMENT_ORDERS = "payment_orders";
const EXTERNAL_ACCOUNTS = "external_accounts";
const ADMIN_APPROVALS = "admin_approvals";

const SECTIONS = {
  [PAYMENT_ORDERS]: "Payment Orders",
  [EXTERNAL_ACCOUNTS]: "External Accounts",
};

function ApprovalsHome(): JSX.Element {
  const { pathname } = useLocation();
  const history = useHistory();

  const [currentSection, setCurrentSection] = useState<string>(
    pathname.replace("/approvals/", ""),
  );
  const { data, loading, error } = useCurrentOrganizationQuery();
  if (
    !loading &&
    !error &&
    data?.currentOrganization.canEdit &&
    data?.currentOrganization.adminApprovalRuleEnabled
  ) {
    SECTIONS[ADMIN_APPROVALS] = "Admin Approvals";
  }

  let content: JSX.Element;
  switch (currentSection) {
    case PAYMENT_ORDERS:
      content = <ApprovalsPaymentOrderListView />;
      break;
    case EXTERNAL_ACCOUNTS:
      content = <ApprovalsExternalAccountListView />;
      break;
    case ADMIN_APPROVALS:
      content = <AdminApprovalsListView />;
      break;
    default:
      throw new Error("Invalid tab selected in Approvals View.");
  }

  return (
    <PageHeader
      title="Approvals"
      currentSection={currentSection}
      setCurrentSection={(tab: string) => {
        history.push(`/approvals/${tab}`);
        setCurrentSection(tab);
      }}
      sections={SECTIONS}
      hideBreadCrumbs
    >
      {content}
    </PageHeader>
  );
}

export default ApprovalsHome;
