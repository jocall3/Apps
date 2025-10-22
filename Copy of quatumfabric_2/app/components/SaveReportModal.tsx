import React, { useState } from "react";
import ReduxInputField from "../../common/deprecated_redux/ReduxInputField";
import { ConfirmModal } from "../../common/ui-components";

interface SaveReportModalProps {
  saveReport: (name: string) => void;
  openModal: boolean;
  title: string;
  closeModal: () => void;
  reportName: string;
}

function SaveReportModal({
  saveReport,
  title,
  openModal,
  closeModal,
  reportName,
}: SaveReportModalProps) {
  const [name, setName] = useState(reportName);

  const saveReportFunc = () => {
    saveReport(name);
  };

  return (
    <ConfirmModal
      title={title}
      isOpen={openModal}
      setIsOpen={closeModal}
      confirmText="Save"
      onConfirm={saveReportFunc}
    >
      <ReduxInputField
        required
        input={{
          onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
            setName(e.target.value),
          value: name,
          name: "name",
          id: "name",
        }}
        label="Report Name"
        type="text"
        placeholder="New Report"
      />
    </ConfirmModal>
  );
}

export default SaveReportModal;
