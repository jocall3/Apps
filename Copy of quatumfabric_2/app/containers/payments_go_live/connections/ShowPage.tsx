import React, { useState } from "react";
import {
  useAdminGoLiveConnectionShowQuery,
  useAdminOffboardConnectionMutation,
} from "../../../../generated/dashboard/graphqlSchema";
import GraphqlQueryResult from "../../../../common/ui-components/GraphqlQueryResult/GraphqlQueryResult";
import Sections from "../Sections";
import Section from "../Section";
import ConnectionInfoSection from "./ConnectionInfoSection";
import {
  Badge,
  BadgeType,
  ConfirmModal,
  MTContainer,
} from "../../../../common/ui-components";
import toShortId from "../../../../common/utilities/toShortId";
import useErrorBanner from "../../../../common/utilities/useErrorBanner";

interface ShowPageProps {
  match: {
    params: {
      organization_id: string;
      connection_id: string;
    };
  };
}

function ShowPage({
  match: {
    params: { organization_id: organizationId, connection_id: connectionId },
  },
}: ShowPageProps) {
  const flashError = useErrorBanner();
  const connectionQueryResult = useAdminGoLiveConnectionShowQuery({
    variables: {
      organizationId,
      connectionId,
    },
  });

  const { refetch } = connectionQueryResult;

  const [adminOffboardConnection, { loading: isOffboarding }] =
    useAdminOffboardConnectionMutation({
      variables: {
        input: {
          organizationId,
          id: connectionId,
        },
      },
    });

  const [isOffboardModalOpen, setIsOffboardModalOpen] = useState(false);

  function onRequestCloseOffboardModal() {
    if (isOffboarding) return;
    setIsOffboardModalOpen(false);
  }

  function onClickOffboardConnection() {
    setIsOffboardModalOpen(true);
  }

  function onConfirmOffboard() {
    adminOffboardConnection()
      .then((result) => {
        setIsOffboardModalOpen(false);

        if (result.errors) {
          flashError("Something went wrong");
        } else if (result.data?.adminGoLiveOffboardConnection?.errors?.length) {
          flashError(result.data?.adminGoLiveOffboardConnection.errors[0]);
        }

        return refetch();
      })
      .catch(() => {
        flashError("Something went wrong");
      });
  }

  return (
    <GraphqlQueryResult result={connectionQueryResult}>
      {({ data }) => {
        const connection = data.goLiveConnection;
        const { vendor, organization } = connection;
        const discardable = !connection.discardedAt;
        return (
          <MTContainer
            header={`${organization.name} / Connections / ${
              vendor.name
            } - ${toShortId(connection.id)}`}
            headerSize="l"
            action={
              discardable && (
                <Badge
                  text="Actions"
                  actions={[
                    {
                      label: "Offboard Connection",
                      onClick: onClickOffboardConnection,
                    },
                  ]}
                  type={BadgeType.Default}
                />
              )
            }
          >
            <Sections defaultSection="Info">
              <Section section="Info">
                <ConnectionInfoSection connection={connection} />
              </Section>
              <Section section="Internal Accounts">Coming Soon!</Section>
            </Sections>
            {discardable && (
              <ConfirmModal
                isOpen={isOffboardModalOpen}
                title={`Offboard ${vendor.name} Connection`}
                setIsOpen={onRequestCloseOffboardModal}
                confirmText="Confirm"
                confirmType="delete"
                onConfirm={onConfirmOffboard}
                confirmDisabled={isOffboarding}
                cancelDisabled={isOffboarding}
              >
                <p>{`Are you sure you want to offboard this ${vendor.name} connection for ${organization.name}?`}</p>
                <p>
                  This will disable imports and exports for this connection, as
                  well as all virtual account settings.
                </p>
              </ConfirmModal>
            )}
          </MTContainer>
        );
      }}
    </GraphqlQueryResult>
  );
}

export default ShowPage;
