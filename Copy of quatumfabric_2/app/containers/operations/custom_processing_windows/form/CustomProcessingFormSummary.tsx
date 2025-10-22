import React from "react";
import { Button } from "../../../../../common/ui-components";
import ConnectionVendorConfigCutoffTable, {
  CutoffType,
} from "../ConnectionVendorConfigCutoffTable";
import { CustomProcessingWindowFormValues } from "./FormValues";

interface CustomProcessingWindowFormSummaryProps {
  submitDisabled: boolean;
  customProcessingWindowId?: string;
  connection: {
    id: string;
    name: string;
  };
  customProcessingWindowFormValues: CustomProcessingWindowFormValues;
}

function CustomProcessingWindowFormSummary({
  submitDisabled,
  customProcessingWindowId,
  connection,
  customProcessingWindowFormValues: { vendorConfigId, cutoffTime },
}: CustomProcessingWindowFormSummaryProps) {
  let summaryContent;

  if (vendorConfigId) {
    summaryContent = (
      <ConnectionVendorConfigCutoffTable
        connectionId={connection.id}
        vendorConfigId={vendorConfigId}
        customProcessingWindow={{
          id: customProcessingWindowId,
          cutoffTime,
          cutoffType: customProcessingWindowId
            ? CutoffType.PENDING_UPDATE
            : CutoffType.PENDING_CREATION,
        }}
      />
    );
  } else {
    summaryContent = "Please select a config ID.";
  }

  const summaryMsg = `Modifying schedule for connection "${connection.name}".`;

  return (
    <div>
      <div className="sticky top-4 mt-4 rounded border bg-background-default mint-lg:mt-0">
        <div className="grid gap-y-2 p-6">
          <div className="mb-2 text-xs text-text-muted">Cutoff Summary</div>
          <div className="mb-2 flex items-center">{summaryMsg}</div>
          {summaryContent}
        </div>
        <hr />
        <div className="flex justify-end px-6 py-4">
          <Button buttonType="primary" disabled={submitDisabled} isSubmit>
            {customProcessingWindowId
              ? "Save Changes"
              : "Create Custom Processing Window"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default CustomProcessingWindowFormSummary;
