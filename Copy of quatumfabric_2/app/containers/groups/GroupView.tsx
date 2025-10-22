import React from "react";
import {
  ProposedChange,
  User,
  useGroupViewDeprecatedQuery,
} from "../../../generated/dashboard/graphqlSchema";
import sectionWithNavigator from "../sectionWithNavigator";
import GroupUsersView from "./GroupUsersView";
import GroupPermissionsView from "./GroupPermissionsView";
import AuditRecordsHome from "../../components/AuditRecordsHome";
import {
  Badge,
  BadgeType,
  ButtonClickEventTypes,
  KeyValueTableSkeletonLoader,
} from "../../../common/ui-components";
import { PageHeader } from "../../../common/ui-components/PageHeader/PageHeader";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

const SECTIONS = {
  permissions: "Permissions",
  users: "Users",
  auditTrail: "Audit Trail",
};

const ADMIN_ORG_SECTIONS = {
  permissions: "Permissions",
  adminToolPermissions: "Admin Tool Permissions",
  users: "Users",
  auditTrail: "Audit Trail",
};

const PERMISSIONS_SECTIONS = {
  organization: "Organization",
  payments: "Payments",
  otherProducts: "Other Products",
};

interface GroupDetailViewProps {
  match: {
    params: {
      group_id: string;
    };
  };
  currentSection: string;
  setCurrentSection: (section: string) => void;
}

function GroupView({
  match: {
    params: { group_id: groupId },
  },
  currentSection,
  setCurrentSection,
}: GroupDetailViewProps) {
  const { loading, data } = useGroupViewDeprecatedQuery({
    variables: { id: groupId },
  });
  const group = data?.group;
  const isDiscarded = data ? group?.discardedAt != null : false;
  const isAdminOrg = data ? data.currentOrganization.admin : false;
  const sections = isAdminOrg ? ADMIN_ORG_SECTIONS : SECTIONS;
  const safeInternalAccounts = data?.safeInternalAccounts ?? [];
  const proposedChange = data ? group?.proposedChange : null;
  const adminApprovalEnabled =
    data?.currentOrganization?.adminApprovalRuleEnabled ?? false;
  const currentUser = data?.currentUser ?? null;

  const actionBadge = () => {
    if (isDiscarded) {
      return <Badge text="Deleted" type={BadgeType.Default} />;
    }
    const actions = [
      {
        label: "Edit",
        onClick: (event: ButtonClickEventTypes) => {
          if (group?.id) {
            handleLinkClick(`/settings/roles/${group.id}/edit`, event);
          }
        },
      },
    ];
    return (
      <Badge
        text="Actions"
        type={BadgeType.Cool}
        disabled={adminApprovalEnabled && !!proposedChange}
        actions={actions}
      />
    );
  };

  let content: React.ReactNode;
  switch (currentSection) {
    case "permissions":
      content = (
        <>
          {(loading || !group) && (
            <KeyValueTableSkeletonLoader dataMapping={PERMISSIONS_SECTIONS} />
          )}
          {!loading && group && (
            <GroupPermissionsView
              groupId={groupId}
              permissionsType="simple"
              proposedChange={proposedChange as ProposedChange}
              accounts={safeInternalAccounts}
              currentUser={currentUser as User}
            />
          )}
        </>
      );
      break;
    case "adminToolPermissions":
      content = (
        <GroupPermissionsView
          groupId={groupId}
          permissionsType="admin_tools"
          proposedChange={proposedChange as ProposedChange}
          accounts={safeInternalAccounts}
          currentUser={currentUser as User}
        />
      );
      break;
    case "users":
      content = <GroupUsersView groupId={groupId} />;
      break;
    case "auditTrail":
      content = (
        <AuditRecordsHome
          queryArgs={{ entityId: groupId, entityType: "Group" }}
          hideHeadline
        />
      );
      break;
    default:
      content = null;
      break;
  }

  return (
    <PageHeader
      action={actionBadge()}
      currentSection={currentSection}
      crumbs={[{ name: "Roles", path: "/settings/roles" }]}
      sections={sections}
      setCurrentSection={(section: string) => setCurrentSection(section)}
      title={group?.name || "Undefined"}
      subtitle={group?.description || ""}
    >
      {content}
    </PageHeader>
  );
}

export default sectionWithNavigator(GroupView, "permissions");
