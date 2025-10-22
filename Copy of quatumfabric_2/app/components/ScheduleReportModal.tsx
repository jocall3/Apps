import { FormikProps } from "formik";
import React, { useRef } from "react";
import { ConfirmModal } from "../../common/ui-components";
import {
  ScheduleInput,
  useDeleteScheduleMutation,
  useReportScheduleDetailsQuery,
} from "../../generated/dashboard/graphqlSchema";
import { useDispatchContext } from "../MessageProvider";
import ScheduleForm, {
  ScheduleFormValues,
  scheduleFormValuesToInputType,
  scheduleInputTypeToFormValues,
  DEFAULT_VALUES,
} from "./forms/ScheduleForm";

const SUBTITLE =
  "An email with a link to download an export will be sent on the specified scheduled to all users with permissions to view this report.";

interface ScheduleModalProps {
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  reportId: string;
  reportName: string;
  saveReport: (newName: string, schedule?: ScheduleInput) => void;
}

function ScheduleReportModal({
  setIsOpen,
  reportId,
  reportName,
  saveReport,
}: ScheduleModalProps) {
  const formRef = useRef<FormikProps<ScheduleFormValues>>(null);

  const [deleteSchedule] = useDeleteScheduleMutation();
  const { dispatchError, dispatchSuccess } = useDispatchContext();

  const { data, loading } = useReportScheduleDetailsQuery({
    variables: { reportId },
  });
  const initialValues = data?.report?.schedule
    ? scheduleInputTypeToFormValues(data.report.schedule)
    : DEFAULT_VALUES;

  function handleModalClose() {
    setIsOpen(false);
  }

  function confirmDeleteSchedule() {
    if (!data?.report?.schedule) return;

    deleteSchedule({
      refetchQueries: [
        "ReportDetailsTable",
        "ReportScheduleDetails",
        "ReportHeader",
      ],
      variables: { input: { id: data.report.schedule.id } },
    })
      .then((response) => {
        const { errors = [] } = response.data?.deleteSchedule || {};
        if (errors.length) {
          dispatchError(errors.toString());
        } else {
          dispatchSuccess("Schedule deleted.");
        }
      })
      .catch(() => dispatchError("Sorry, we could not delete the schedule."));

    setIsOpen(false);
  }

  async function confirmScheduleReport() {
    if (!formRef.current) return;

    const errors = await formRef.current.validateForm();
    // validateForm() does not update/display error messages on "untouched" fields, so this code
    // is necessary to ensure all errors are displayed.
    void formRef.current.setTouched({
      ...formRef.current.touched,
      ...(errors as Record<string, string>),
    });

    if (!formRef.current.isValid) return;

    saveReport(
      reportName,
      scheduleFormValuesToInputType(formRef.current.values),
    );

    setIsOpen(false);
  }

  return !loading ? (
    <ConfirmModal
      title={`Schedule "${reportName}"`}
      subtitle={SUBTITLE}
      confirmText={data?.report?.schedule ? "Save Changes" : "Save"}
      onConfirm={() => {
        void confirmScheduleReport();
      }}
      setIsOpen={confirmDeleteSchedule}
      cancelText={data?.report?.schedule ? "Remove Schedule" : undefined}
      cancelButtonType="destructive"
      onRequestClose={handleModalClose}
      enableCloseIcon
      isOpen
    >
      <ScheduleForm initialValues={initialValues} formRef={formRef} />
    </ConfirmModal>
  ) : null;
}

export default ScheduleReportModal;
