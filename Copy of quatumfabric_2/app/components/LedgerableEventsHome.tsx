import React from "react";
import { LedgerableEventsHomeDocument } from "../../generated/dashboard/graphqlSchema";
import { LEDGERABLE_EVENT } from "../../generated/dashboard/types/resources";
import ListView from "./ListView";
import LedgerableEventsEmptyState from "../containers/LedgerableEventsEmptyState";

interface LedgerableEventsHomeProps {
  ledgerId: string;
}

const CONSTANT_QUERY_PARAMS = ["tab"];

export default function LedgerableEventsHome({
  ledgerId,
}: LedgerableEventsHomeProps) {
  return (
    <ListView
      resource={LEDGERABLE_EVENT}
      graphqlDocument={LedgerableEventsHomeDocument}
      constantQueryVariables={{
        ledgerId,
      }}
      customizableColumns={false}
      constantQueryParams={CONSTANT_QUERY_PARAMS}
      ListViewEmptyState={
        <div className="flex justify-center px-6 py-16">
          <LedgerableEventsEmptyState />
        </div>
      }
    />
  );
}
