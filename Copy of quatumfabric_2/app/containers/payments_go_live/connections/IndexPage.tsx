import React from "react";
import { MTContainer } from "../../../../common/ui-components";
import { useAdminGoLiveConnectionsIndexQuery } from "../../../../generated/dashboard/graphqlSchema";
import GraphqlQueryResult from "../../../../common/ui-components/GraphqlQueryResult/GraphqlQueryResult";
import EntityTableView from "../../../components/EntityTableView";

interface IndexPageProps {
  match: {
    params: {
      organization_id: string;
    };
  };
}

function IndexPage({
  match: {
    params: { organization_id: organizationId },
  },
}: IndexPageProps) {
  const connectionsIndexQueryResult = useAdminGoLiveConnectionsIndexQuery({
    variables: {
      organizationId,
    },
  });

  return (
    <GraphqlQueryResult result={connectionsIndexQueryResult}>
      {({ data }) => {
        const connections =
          data.goLiveConnections?.edges.map((e) => e.node) ?? [];
        return (
          <MTContainer>
            <EntityTableView
              data={connections}
              title={`${data.organization?.name ?? ""} / Connections`}
              dataMapping={{
                id: "Id",
                entity: "Entity",
                vendorCustomerId: "Vendor Customer Id",
                operationalStatus: "Operational Status",
                discardedAt: "Discarded At",
              }}
              loading={false}
              onQueryArgChange={async () => {}}
            />
          </MTContainer>
        );
      }}
    </GraphqlQueryResult>
  );
}

export default IndexPage;
