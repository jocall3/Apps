import React from "react";
import { Button, ButtonClickEventTypes } from "../../common/ui-components";
import { handleLinkClick } from "../../common/utilities/handleLinkClick";

export interface FileTransferLinkProps {
  organizationId: string;
  endpointId: string;
}

function FileTransferLink({
  organizationId,
  endpointId,
}: FileTransferLinkProps) {
  return (
    <Button
      buttonType="primary"
      onClick={(e: ButtonClickEventTypes) => {
        e.stopPropagation();
        handleLinkClick(
          `/admin/organizations/${organizationId}/file_transfers?endpointId=${endpointId}`,
          e,
        );
      }}
      key={endpointId}
    >
      View Files
    </Button>
  );
}

export default FileTransferLink;
