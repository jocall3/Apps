import React from "react";
import BooleanSearch from "../../components/search/BooleanSearch";
import TextSearch from "../../components/search/TextSearch";
import { PublishableKeysHomeDocument } from "../../../generated/dashboard/graphqlSchema";
import {
  ButtonClickEventTypes,
  CreateEntityButton,
} from "../../../common/ui-components";
import ListView from "../../components/ListView";
import { PUBLISHABLE_KEY } from "../../../generated/dashboard/types/resources";
import { getDrawerContent } from "../../../common/utilities/getDrawerContent";
import { handleLinkClick } from "../../../common/utilities/handleLinkClick";

type QueryFilter = {
  name?: string;
  show_deleted?: string | boolean;
};

export const PUBLISHABLE_KEY_DESCRIPTION =
  "Publishable Keys are used to embed Modern Treasury workflows within your application.";

const DEFAULT_SEARCH_COMPONENTS = [
  {
    field: "name",
    component: TextSearch,
    placeholder: "All Publishable Keys",
  },
  {
    field: "show_deleted",
    component: BooleanSearch,
    label: "Include Deactivated",
  },
];

function PublishableKeysHome() {
  const newPublishableKeyButton: JSX.Element = (
    <CreateEntityButton
      entityToCreate="Publishable Key"
      onClick={(event: ButtonClickEventTypes) => {
        handleLinkClick("/developers/publishable_keys/new", event);
      }}
    />
  );

  return (
    <ListView
      renderDrawerContent={getDrawerContent}
      subtitle={PUBLISHABLE_KEY_DESCRIPTION}
      resource={PUBLISHABLE_KEY}
      graphqlDocument={PublishableKeysHomeDocument}
      mapQueryToVariables={(query: QueryFilter) => ({
        name: query.name,
        showDeleted:
          typeof query.show_deleted === "string"
            ? query.show_deleted === "true"
            : query.show_deleted,
      })}
      newEntityButton={newPublishableKeyButton}
      defaultSearchComponents={DEFAULT_SEARCH_COMPONENTS}
      disableMetadata
      disableQueryURLParams
    />
  );
}

export default PublishableKeysHome;
