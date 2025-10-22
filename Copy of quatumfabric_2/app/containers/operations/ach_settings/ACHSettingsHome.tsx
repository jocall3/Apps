import React from "react";
import ListView from "~/app/components/ListView";
import {
  getAchSettingSearchComponents,
  mapAchSettingQueryToVariables,
} from "~/common/search_components/achSettingsSearchComponents";
import { PageHeader } from "~/common/ui-components/PageHeader/PageHeader";
import { OperationsAchSettingsHomeDocument } from "~/generated/dashboard/graphqlSchema";
import { ACH_SETTING } from "~/generated/dashboard/types/resources";

function ACHSettingsHome() {
  const searchComponents = getAchSettingSearchComponents();

  return (
    <PageHeader title="ACH Settings">
      <ListView
        disableMetadata
        customizableColumns={false}
        graphqlDocument={OperationsAchSettingsHomeDocument}
        resource={ACH_SETTING}
        mapQueryToVariables={mapAchSettingQueryToVariables}
        defaultSearchComponents={searchComponents.defaultComponents}
        additionalSearchComponents={searchComponents.additionalComponents}
      />
    </PageHeader>
  );
}

export default ACHSettingsHome;
