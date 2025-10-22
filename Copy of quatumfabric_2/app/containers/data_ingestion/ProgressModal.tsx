import React from "react";
import {
  Button,
  Heading,
  Modal,
  ModalContainer,
  ModalContent,
  ModalHeading,
  ModalHeader,
  ModalTitle,
  ModalFooter,
} from "~/common/ui-components";
import {
  MappingResourceEnum,
  useSubmitCsvProgressQuery,
} from "~/generated/dashboard/graphqlSchema";
import { useHandleLinkClick } from "~/common/utilities/handleLinkClick";

function recordText(dataType: MappingResourceEnum) {
  switch (dataType) {
    case MappingResourceEnum.ExpectedPayment:
      return "expected payments";
    case MappingResourceEnum.Transaction:
      return "transactions";
    default:
      return "records";
  }
}

function ProgressModal({
  bulkImportId,
  recordCount,
  dataType,
  onComplete,
}: {
  bulkImportId: string;
  recordCount: number;
  dataType: MappingResourceEnum;
  onComplete: () => void;
}) {
  const handleLinkClick = useHandleLinkClick();
  const { data, stopPolling } = useSubmitCsvProgressQuery({
    variables: {
      bulkImportId,
    },
    pollInterval: 1000,
  });

  const completedRecordCount = data?.submitCsvProgress.length || 0;
  const processingComplete = completedRecordCount === recordCount;
  if (processingComplete) {
    stopPolling();
    onComplete();
  }

  return (
    <Modal title="Generating Reconciliation Preview" isOpen>
      <ModalContainer>
        <ModalHeader>
          <ModalHeading>
            <ModalTitle>
              <Heading level="h3" size="l">
                Creating {recordText(dataType)}
              </Heading>
            </ModalTitle>
          </ModalHeading>
        </ModalHeader>
        <ModalContent>
          <div className="py-2">
            {completedRecordCount === recordCount ? (
              <span>
                All {completedRecordCount} {recordText(dataType)} have been
                processed.
              </span>
            ) : (
              <>
                <div className="mb-2 h-2.5 w-full rounded-md bg-gray-200">
                  <div
                    className="h-2.5 rounded-md bg-categorical-1 transition-all duration-100 ease-out"
                    style={{
                      width: `${(completedRecordCount / recordCount) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-sm">
                  {completedRecordCount} of {recordCount} {recordText(dataType)}{" "}
                  processed
                </span>
              </>
            )}
          </div>
        </ModalContent>
        <ModalFooter>
          <div className="grid w-full gap-2">
            <Button
              disabled={!processingComplete}
              fullWidth
              onClick={() => {
                handleLinkClick(`/imports/${bulkImportId}`);
              }}
            >
              View Import
            </Button>
            <Button
              disabled={!processingComplete}
              fullWidth
              onClick={() => {
                // In order to use SPA style navigation,
                // we need to "reset" the form.
                // This solution is easier form now.
                window.location.href = "/imports/new";
              }}
            >
              Upload Another File
            </Button>
          </div>
        </ModalFooter>
      </ModalContainer>
    </Modal>
  );
}
export default ProgressModal;
