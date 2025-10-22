import React from "react";
import { ConfirmModal } from "~/common/ui-components";

interface ScimConfirmationModalProps {
  onConfirm: () => void;
  isOpen: boolean;
  handleModalClose: () => void;
}

function ScimConfirmationModal({
  onConfirm,
  isOpen,
  handleModalClose,
}: ScimConfirmationModalProps) {
  return (
    <ConfirmModal
      title="Are you sure you want to enable SCIM for this organization?"
      isOpen={isOpen}
      setIsOpen={handleModalClose}
      onConfirm={onConfirm}
      confirmText="Enable"
      bodyClassName="max-h-96 overflow-y-scroll"
    />
  );
}

export default ScimConfirmationModal;
