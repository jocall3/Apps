import React from "react";
import CasesHome from "./CasesHome";

interface CaseReportsViewProps {
  canWrite: boolean;
  onFiltersChanged: (filters: Record<string, unknown>) => void;
}

function CaseReportsView({ canWrite, onFiltersChanged }: CaseReportsViewProps) {
  return (
    <CasesHome
      onFiltersChanged={onFiltersChanged}
      canWrite={canWrite}
      hideApprovalSelectors
    />
  );
}

export default CaseReportsView;
