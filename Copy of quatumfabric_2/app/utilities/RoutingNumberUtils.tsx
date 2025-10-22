import React from "react";
import { CopyableText } from "../../common/ui-components";

export interface RoutingDetailRowValue {
  [id: string]: JSX.Element;
}

export function routingNumberLabelMapping(
  routingDetails: {
    prettyRoutingNumberType?: string | null;
    id: string;
  }[],
): RoutingDetailRowValue {
  return routingDetails.reduce(
    (previousValue, routingDetail): RoutingDetailRowValue => ({
      ...previousValue,
      [routingDetail.id]: routingDetail.prettyRoutingNumberType,
    }),
    {},
  );
}

export function routingNumberValueMapping(
  routingDetails: {
    routingNumber: string;
    id: string;
  }[],
): RoutingDetailRowValue {
  return routingDetails.reduce(
    (previousValue, routingDetail): RoutingDetailRowValue => ({
      ...previousValue,
      [routingDetail.id]: (
        <CopyableText text={routingDetail.routingNumber}>
          {routingDetail.routingNumber}
        </CopyableText>
      ),
    }),
    {},
  );
}
