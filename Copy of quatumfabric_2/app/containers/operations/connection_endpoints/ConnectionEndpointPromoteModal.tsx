import React from "react";
import ListView from "~/app/components/ListView";
import { mapVendorSubscriptionQueryToVariables } from "~/common/search_components/vendorSubscriptionSearchComponents";
import { ConfirmModal, Heading } from "~/common/ui-components";
import { OperationsVendorSubscriptionsForConnectionEndpointDocument } from "~/generated/dashboard/graphqlSchema";
import { VENDOR_SUBSCRIPTION } from "~/generated/dashboard/types/resources";

interface ConnectionEndpointPromoteModalProps {
  isPromoteModalOpen: boolean;
  setIsPromoteModalOpen: (value: boolean) => void;
  handlePromoteConnectionEndpoint: () => void;
  connectionEndpointId: string;
  onPromoteErrors: Array<string>;
}

export default function ConnectionEndpointPromoteModal({
  isPromoteModalOpen,
  setIsPromoteModalOpen,
  handlePromoteConnectionEndpoint,
  connectionEndpointId,
  onPromoteErrors,
}: ConnectionEndpointPromoteModalProps) {
  return (
    <ConfirmModal
      isOpen={isPromoteModalOpen}
      setIsOpen={setIsPromoteModalOpen}
      title="Promote Connection Endpoint"
      subtitle="Are you sure you want to promote this Connection Endpoint to Operational?"
      onConfirm={handlePromoteConnectionEndpoint}
      confirmType="confirm"
      bodyClassName="max-h-96 overflow-y-scroll"
    >
      <p className="mb-4 text-sm">
        The following Vendor Subscriptions will be active on promotion:
      </p>
      <ListView
        customizableColumns={false}
        disableMetadata
        initialShowSearchArea={false}
        graphqlDocument={
          OperationsVendorSubscriptionsForConnectionEndpointDocument
        }
        resource={VENDOR_SUBSCRIPTION}
        constantQueryVariables={{ connectionEndpointId }}
        mapQueryToVariables={mapVendorSubscriptionQueryToVariables}
        displayColumnIdsToFilter={["connectionEndpoint", "id", "discardedAt"]}
      />
      {onPromoteErrors.length > 0 && (
        <>
          <Heading level="h3" className="mt-4 text-red-500">
            Validation Errors
          </Heading>
          <ul className="list-none">
            {onPromoteErrors.map((error) => (
              <li className="text-xs text-gray-500" key={error}>
                {error}
              </li>
            ))}
          </ul>
        </>
      )}
    </ConfirmModal>
  );
}
