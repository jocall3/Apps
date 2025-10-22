import React from "react";
import { useEntityEventTableQuery } from "../../generated/dashboard/graphqlSchema";
import { DateTime, IndexTable } from "../../common/ui-components";

const DATAMAPPING = {
  eventName: "Event",
  createdAt: "Timestamp",
  entityId: "Entity ID",
};

function EntityEventTableView({
  entityId,
  resource,
}: {
  entityId: string;
  resource: string;
}) {
  const { loading, data, error } = useEntityEventTableQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      entityId,
      resource,
    },
  });
  const events =
    loading || !data || error
      ? []
      : data.events.edges.map(({ node }) => ({
          ...node,
          eventName: `${node.resource}.${node.name}`,
          createdAt: <DateTime timestamp={node.createdAt} />,
        }));
  return <IndexTable dataMapping={DATAMAPPING} data={events} />;
}

export default EntityEventTableView;
