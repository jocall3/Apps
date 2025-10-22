import React from "react";
import { useParams } from "react-router-dom";
import LedgerAccountSelect from "../../containers/LedgerAccountSelect";
import type { SelectValue } from "~/common/ui-components";
import type { LedgerTransactionQueryFilter } from "~/common/search_components/ledgerTransactionSearchComponents";

interface LedgerAccountSearchProps {
  field: string;
  label?: string;
  updateQuery: (input: Query) => void;
  query: LedgerTransactionQueryFilter;
}

interface LedgersRouteParams {
  ledgerId: string;
}

function LedgerAccountSearch({
  field,
  label = "",
  updateQuery,
  query,
}: LedgerAccountSearchProps) {
  const { ledgerId } = useParams<LedgersRouteParams>();

  const onLedgerAccountSelect = (selectedOption: SelectValue) => {
    if (!selectedOption) {
      updateQuery({ [field]: undefined });
    } else {
      const selectedLedgerAccountId = String(selectedOption.value);
      updateQuery({ [field]: selectedLedgerAccountId });
    }
  };

  return (
    <LedgerAccountSelect
      onAccountSelect={onLedgerAccountSelect}
      ledgerId={ledgerId}
      label={label}
      selectedLedgerAccountId={query.ledger_account_id}
    />
  );
}

export default LedgerAccountSearch;
