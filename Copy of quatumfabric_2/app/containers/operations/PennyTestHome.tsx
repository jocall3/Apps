import React, { useState } from "react";
import {
  getPennyTestsSearchComponents,
  mapPennyTestsQueryToVariables,
} from "../../../common/search_components/pennyTestsSearchComponents";
import ListView from "../../components/ListView";
import { PENNY_TEST } from "../../../generated/dashboard/types/resources";
import { PennyTestsHomeDocument } from "../../../generated/dashboard/graphqlSchema";
import { Button, PageHeader } from "../../../common/ui-components";
import CreatePennyTestsModal from "./CreatePennyTestsModal";

export default function PennyTestHome() {
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);
  const { defaultComponents } = getPennyTestsSearchComponents();

  return (
    <PageHeader
      title="Penny Tests"
      right={
        <span className="flex gap-2">
          <Button buttonType="primary" onClick={() => setCreateModalOpen(true)}>
            Create Penny Tests
          </Button>
          <Button
            onClick={() =>
              // eslint-disable-next-line no-alert
              alert(
                "Coming soon! Please harass your engineer if you'd like this feature faster.",
              )
            }
          >
            Recoup Funds
          </Button>
        </span>
      }
    >
      <CreatePennyTestsModal
        isOpen={createModalOpen}
        setIsOpen={setCreateModalOpen}
      />
      <ListView
        resource={PENNY_TEST}
        graphqlDocument={PennyTestsHomeDocument}
        mapQueryToVariables={mapPennyTestsQueryToVariables}
        customizableColumns={false}
        defaultSearchComponents={defaultComponents}
      />
    </PageHeader>
  );
}
