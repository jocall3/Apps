import React, { useState } from "react";
import AuditRecordsHome from "~/app/components/AuditRecordsHome";
import {
  PageHeader,
  Layout,
  SectionNavigator,
  Badge,
  BadgeType,
  ConfirmModal,
} from "~/common/ui-components";
import { PageHeaderProps } from "~/common/ui-components/PageHeader/PageHeader";
import DetailsTable from "~/app/components/DetailsTable";
import sectionWithNavigator from "../../../sectionWithNavigator";
import { VIRTUAL_ACCOUNT_SETTING } from "~/generated/dashboard/types/resources";
import {
  useOperationsDeleteVirtualAccountSettingMutation,
  useOperationsVirtualAccountSettingViewQuery,
  useVirtualAccountSettingDetailsTableQuery,
} from "~/generated/dashboard/graphqlSchema";
import VirtualAccountSettingActions from "./VirtualAccountSettingActions";
import { useDispatchContext } from "~/app/MessageProvider";

const AUDIT_RECORD_ENTITY_TYPE = "VirtualAccountSetting";

const SECTIONS = {
  auditTrail: "Audit Trail",
};
interface VirtualAccountSettingViewProps {
  match: {
    params: {
      id: string;
    };
  };
  setCurrentSection: (section: string) => void;
  currentSection: string;
}

function VirtualAccountSettingView({
  match: {
    params: { id },
  },
  currentSection,
  setCurrentSection,
}: VirtualAccountSettingViewProps) {
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteVirtualAccountSetting] =
    useOperationsDeleteVirtualAccountSettingMutation();

  const { data, loading } = useOperationsVirtualAccountSettingViewQuery({
    variables: {
      id,
    },
  });

  const handleDelete = () => {
    deleteVirtualAccountSetting({
      variables: { input: { id } },
    })
      .then((response) => {
        const { errors = [], virtualAccountSetting = null } =
          response.data?.operationsDeleteVirtualAccountSetting || {};
        if (errors.length) {
          dispatchError(errors.toString());
        } else if (virtualAccountSetting) {
          dispatchSuccess("Virtual Account Setting was successfully deleted.");
          window.location.href = `/operations/internal_accounts/${virtualAccountSetting.internalAccount.id}?section=virtualAccountSettings`;
        }
      })
      .catch((err: Error) => {
        dispatchError(
          err.message ||
            "Unable to delete Virtual Account Setting. Please try again.",
        );
      });
  };

  let content;
  let pageHeaderProps: PageHeaderProps = {
    title: "View Virtual Account Setting",
    loading,
  };

  switch (currentSection) {
    case "auditTrail":
      content = (
        <AuditRecordsHome
          queryArgs={{
            entityId: id,
            entityType: AUDIT_RECORD_ENTITY_TYPE,
            includeAdminActions: true,
          }}
          hideHeadline
          hideLinks
        />
      );
      break;
    default:
      break;
  }

  const virtualAccountSetting = data?.virtualAccountSetting;

  if (!loading && virtualAccountSetting) {
    const { id: internalAccountId, bestName } =
      virtualAccountSetting.internalAccount;

    pageHeaderProps = {
      title: `Virtual Account Setting - ${virtualAccountSetting.allocationType}`,
      crumbs: [
        {
          name: "Operations",
          path: "/operations",
        },
        {
          name: "Internal Accounts",
          path: "/operations/internal_accounts",
        },
        {
          name: bestName,
          path: `/operations/internal_accounts/${internalAccountId}`,
        },
        {
          name: "Virtual Account Settings",
          path: `/operations/internal_accounts/${internalAccountId}?section=virtualAccountSettings`,
        },
        {
          name: virtualAccountSetting.id,
          path: `/operations/virtual_account_settings/${id}`,
        },
      ],
      right: !virtualAccountSetting.discardedAt && (
        <VirtualAccountSettingActions
          id={id}
          setDeleteModal={setIsDeleteModalOpen}
        />
      ),
      left: virtualAccountSetting.discardedAt && (
        <Badge text="Deleted" type={BadgeType.Default} />
      ),
    };
  }

  return (
    <PageHeader {...pageHeaderProps}>
      <Layout
        primaryContent={
          <DetailsTable
            graphqlQuery={useVirtualAccountSettingDetailsTableQuery}
            id={id}
            resource={VIRTUAL_ACCOUNT_SETTING}
          />
        }
        secondaryContent={
          <div>
            <SectionNavigator
              sections={SECTIONS}
              currentSection={currentSection}
              onClick={setCurrentSection}
            />
            {content}
          </div>
        }
      />
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        setIsOpen={setIsDeleteModalOpen}
        title="Delete Virtual Account Setting"
        subtitle="Are you sure you want to delete this virtual account setting?"
        onConfirm={handleDelete}
        confirmType="delete"
        bodyClassName="max-h-96 overflow-y-scroll"
      >
        <DetailsTable
          graphqlQuery={useVirtualAccountSettingDetailsTableQuery}
          id={id}
          resource={VIRTUAL_ACCOUNT_SETTING}
        />
      </ConfirmModal>
    </PageHeader>
  );
}

export default sectionWithNavigator(VirtualAccountSettingView, "auditTrail");
