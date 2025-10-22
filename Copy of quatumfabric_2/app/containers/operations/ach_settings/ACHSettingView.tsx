import React, { useState } from "react";
import AuditRecordsHome from "~/app/components/AuditRecordsHome";
import DetailsTable from "~/app/components/DetailsTable";
import ListView from "~/app/components/ListView";
import { useDispatchContext } from "~/app/MessageProvider";
import {
  getConnectionSearchComponents,
  mapConnectionQueryToVariables,
} from "~/common/search_components/connectionSearchComponents";
import {
  Badge,
  BadgeType,
  Layout,
  PageHeader,
  SectionNavigator,
} from "~/common/ui-components";
import { PageHeaderProps } from "~/common/ui-components/PageHeader/PageHeader";
import {
  OperationsConnectionsForAchSettingDocument,
  useAchSettingDetailsTableQuery,
  useOperationsAchSettingViewQuery,
  useOperationsDeleteAchSettingMutation,
} from "~/generated/dashboard/graphqlSchema";
import { ACH_SETTING, CONNECTION } from "~/generated/dashboard/types/resources";
import ACHSettingActions from "./ACHSettingActions";
import ACHSettingDeleteModal from "./ACHSettingDeleteModal";
import InternalAccountsTable from "../internal_accounts/InternalAccountsTable";
import sectionWithNavigator from "../../sectionWithNavigator";

const AUDIT_RECORD_ENTITY_TYPE = "ACHSetting";

const SECTIONS = {
  internalAccounts: "Internal Accounts",
  connections: "Connections",
  auditTrail: "Audit Trail",
};

interface ACHSettingViewProps {
  match: {
    params: {
      id: string;
    };
  };
  setCurrentSection: (section: string) => void;
  currentSection: string;
}

function ACHSettingView({
  match: {
    params: { id: achSettingId },
  },
  currentSection,
  setCurrentSection,
}: ACHSettingViewProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const { dispatchError, dispatchSuccess } = useDispatchContext();
  const [deleteAchSetting] = useOperationsDeleteAchSettingMutation();
  const { data, loading } = useOperationsAchSettingViewQuery({
    variables: {
      id: achSettingId,
    },
  });

  const handleDelete = () => {
    deleteAchSetting({
      variables: {
        input: {
          id: achSettingId,
        },
      },
    })
      .then((response) => {
        const { errors = [] } = response.data?.operationsDeleteAchSetting || {};

        if (errors.length) {
          dispatchError(errors.toString());
        } else {
          dispatchSuccess("ACH setting was successfully deleted.");
          window.location.href = `/operations/ach_settings`;
        }
      })
      .catch((err: Error) => {
        dispatchError(
          err.message || "Unable to delete ACH setting. Please try again.",
        );
      });
  };

  let pageHeaderProps: PageHeaderProps = {
    title: "View ACH Setting",
    loading,
    crumbs: [
      {
        name: "Operations",
        path: "/operations",
      },
      {
        name: "ACH Settings",
        path: "/operations/ach_settings",
      },
      {
        name: achSettingId,
        path: `/operations/ach_settings/${achSettingId}`,
      },
    ],
  };

  const achSetting = data?.achSetting;
  if (!loading && achSetting) {
    const { discardedAt } = achSetting;

    pageHeaderProps = {
      ...pageHeaderProps,
      left: discardedAt && <Badge text="Deleted" type={BadgeType.Default} />,
      right: !discardedAt && (
        <ACHSettingActions openDeleteModal={() => setIsDeleteModalOpen(true)} />
      ),
    };
  }

  let content;
  const connectionSearchComponents = getConnectionSearchComponents();
  switch (currentSection) {
    case "internalAccounts": {
      content = <InternalAccountsTable achSettingId={achSettingId} />;
      break;
    }
    case "connections":
      content = (
        <ListView
          mapQueryToVariables={mapConnectionQueryToVariables}
          graphqlDocument={OperationsConnectionsForAchSettingDocument}
          constantQueryVariables={{
            achSettingId,
          }}
          disableMetadata
          customizableColumns={false}
          resource={CONNECTION}
          defaultSearchComponents={connectionSearchComponents.defaultComponents}
          additionalSearchComponents={
            connectionSearchComponents.additionalComponents
          }
        />
      );
      break;
    case "auditTrail":
      content = (
        <AuditRecordsHome
          queryArgs={{
            entityId: achSettingId,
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

  return (
    <PageHeader {...pageHeaderProps}>
      <Layout
        ratio="1/3"
        primaryContent={
          <DetailsTable
            graphqlQuery={useAchSettingDetailsTableQuery}
            id={achSettingId}
            resource={ACH_SETTING}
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
      <ACHSettingDeleteModal
        id={achSettingId}
        isOpen={isDeleteModalOpen}
        setIsOpen={setIsDeleteModalOpen}
        onConfirm={handleDelete}
      />
    </PageHeader>
  );
}

export default sectionWithNavigator(ACHSettingView, "internalAccounts");
