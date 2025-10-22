import React from "react";
import ListView from "../../components/ListView";
import { GroupsHomeDocument } from "../../../generated/dashboard/graphqlSchema";
import { Button, Drawer, PageHeader } from "../../../common/ui-components";
import {
  getGroupNameSearchComponent,
  mapGroupQueryToVariables,
} from "../../../common/search_components/groupSearchComponents";
import { GROUP } from "../../../generated/dashboard/types/resources";
import { UserManagementStepsEnum } from "./utilities";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";
import GroupFormContainer from "~/app/containers/user_management/forms/GroupFormContainer";

function ConfigureGroups({
  setStep,
}: {
  setStep: (step: UserManagementStepsEnum) => void;
}) {
  const handleLinkClick = useHandleLinkClick();
  return (
    <PageHeader
      title="Configure Groups"
      subtitle="Groups are collections of Users tied to a Role."
      hideBreadCrumbs
      action={
        <div className="grid grid-flow-col gap-4">
          <Button
            buttonType="link"
            onClick={(e) =>
              handleLinkClick("/settings/user_management/groups", e)
            }
          >
            Cancel
          </Button>
          <Button
            onClick={() => {
              setStep(UserManagementStepsEnum.ConfigureRoles);
            }}
          >
            Back
          </Button>
          <Drawer trigger={<Button>Create Group</Button>}>
            {({ toggleIsOpen }: { toggleIsOpen: () => void }) => {
              const handleSuccess = () => {
                toggleIsOpen(); // Close the Drawer
              };
              const formProps = {
                onSuccess: handleSuccess,
                match: { params: {} },
              };
              return <GroupFormContainer {...formProps} />;
            }}
          </Drawer>
          <Button
            buttonType="primary"
            onClick={() => {
              handleLinkClick("/settings/user_management/groups");
            }}
          >
            Continue
          </Button>
        </div>
      }
    >
      <ListView
        disableMetadata
        mapQueryToVariables={mapGroupQueryToVariables}
        graphqlDocument={GroupsHomeDocument}
        resource={GROUP}
        defaultSearchComponents={getGroupNameSearchComponent()}
      />
    </PageHeader>
  );
}

export default ConfigureGroups;
