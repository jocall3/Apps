import React from "react";
import { Button } from "../../common/ui-components";

function SessionExpiredOverlay() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center rounded bg-gray-200 bg-opacity-70">
      <div className="flex flex-col items-center justify-center gap-2 bg-white p-10">
        <span className="text-lg font-medium">Session Expired</span>
        <span className="mb-4">Use the button below to refresh the page.</span>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    </div>
  );
}

export default SessionExpiredOverlay;
