import React from "react";
import DetailsTable from "~/app/components/DetailsTable";
import { ConfirmModal } from "~/common/ui-components";
import { useAchSettingDetailsTableQuery } from "~/generated/dashboard/graphqlSchema";
import { ACH_SETTING } from "~/generated/dashboard/types/resources";

interface ACHSettingDeleteModalProps {
  id: string;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onConfirm: () => void;
}

export default function ACHSettingDeleteModal({
  id,
  isOpen,
  setIsOpen,
  onConfirm,
}: ACHSettingDeleteModalProps) {
  return (
    <ConfirmModal
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      title="Delete ACH Setting"
      subtitle="Are you sure you want to delete this ACH setting? Please note that all account ACH settings for internal accounts using the ACH setting must be deleted before the ACH setting can be deleted."
      onConfirm={onConfirm}
      confirmType="delete"
      bodyClassName="max-h-96 overflow-y-scroll"
    >
      <DetailsTable
        id={id}
        graphqlQuery={useAchSettingDetailsTableQuery}
        resource={ACH_SETTING}
      />
    </ConfirmModal>
  );
}
